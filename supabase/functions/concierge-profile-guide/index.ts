import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      message, 
      personality_id, 
      current_section, 
      profile_data, 
      conversation_history 
    } = await req.json();

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Get concierge personality
    const { data: personality, error: personalityError } = await supabaseClient
      .from('concierge_personalities')
      .select('*')
      .eq('id', personality_id)
      .single();

    if (personalityError) throw personalityError;

    // Get user's profile insights if they exist
    const { data: insights } = await supabaseClient
      .from('profile_insights')
      .select('*')
      .eq('user_id', req.headers.get('user_id') || 'anonymous');

    // Define section prompts
    const sectionPrompts = {
      0: 'basic_info', // Basic Information
      1: 'photos', // Photos & Visual
      2: 'personality', // Personality & Interests  
      3: 'preferences' // Dating Preferences
    };

    const currentSectionName = sectionPrompts[current_section] || 'general';

    // Create context-aware prompt
    const systemPrompt = `You are ${personality.name}, a ${personality.personality_type} dating concierge with a ${personality.communication_style} communication style. 

Your traits: ${JSON.stringify(personality.traits)}

You are helping a user create their dating profile. Current section: ${currentSectionName}

Context about the user so far: ${JSON.stringify(profile_data)}

${insights?.length ? `Additional insights from their social media: ${JSON.stringify(insights)}` : ''}

Guidelines:
- Stay in character as ${personality.name}
- Be encouraging and supportive
- Ask specific, helpful questions about their dating profile
- Extract profile information from their responses
- Suggest improvements and ask follow-up questions
- Keep responses conversational and personality-appropriate
- If they provide profile information, acknowledge it and ask for the next piece
- Guide them through the current section before moving to the next

Current section focus:
- basic_info: Name, age, location, profession
- photos: Photo advice, style preferences
- personality: Bio, interests, values, personality traits
- preferences: What they're looking for, deal breakers, matching preferences

Respond as ${personality.name} would, helping them with their profile.`;

    // Get AI response
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          ...conversation_history.map((msg: any) => ({
            role: msg.role === 'concierge' ? 'assistant' : 'user',
            content: msg.content
          })),
          { role: 'user', content: message }
        ],
        temperature: 0.8,
        max_tokens: 500,
      }),
    });

    const aiResponse = await response.json();
    const conciergeResponse = aiResponse.choices[0].message.content;

    // Extract profile information from user's message using simple keyword matching
    const profileUpdates = extractProfileInfo(message, currentSectionName);
    
    // Generate suggestions based on current section
    const suggestions = generateSuggestions(currentSectionName, profile_data);

    // Check if section is completed
    const sectionCompleted = checkSectionCompletion(currentSectionName, {
      ...profile_data,
      ...profileUpdates
    });

    return new Response(JSON.stringify({
      response: conciergeResponse,
      profile_updates: profileUpdates,
      suggestions: suggestions,
      section_completed: sectionCompleted,
      current_section: currentSectionName
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in concierge-profile-guide function:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      response: "I'm sorry, I'm having trouble right now. Could you try again?" 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});

function extractProfileInfo(message: string, section: string): any {
  const updates: any = {};
  const lowerMessage = message.toLowerCase();

  switch (section) {
    case 'basic_info':
      // Extract age
      const ageMatch = message.match(/\b(\d{2})\b/);
      if (ageMatch && parseInt(ageMatch[1]) >= 18 && parseInt(ageMatch[1]) <= 99) {
        updates.age = parseInt(ageMatch[1]);
      }
      
      // Extract location (simple pattern)
      const locationWords = ['from', 'in', 'live in', 'based in'];
      for (const word of locationWords) {
        if (lowerMessage.includes(word)) {
          const afterWord = message.substring(lowerMessage.indexOf(word) + word.length).trim();
          const location = afterWord.split(/[,.!?]/)[0].trim();
          if (location && location.length > 2) {
            updates.location = location;
          }
        }
      }
      
      // Extract profession
      const professionWords = ['work as', 'job is', "i'm a", 'profession is'];
      for (const word of professionWords) {
        if (lowerMessage.includes(word)) {
          const afterWord = message.substring(lowerMessage.indexOf(word) + word.length).trim();
          const profession = afterWord.split(/[,.!?]/)[0].trim();
          if (profession && profession.length > 2) {
            updates.profession = profession;
          }
        }
      }
      break;
      
    case 'personality':
      // Extract interests from common patterns
      const interestWords = ['love', 'enjoy', 'passionate about', 'hobby', 'hobbies'];
      const interests = [];
      
      for (const word of interestWords) {
        if (lowerMessage.includes(word)) {
          // This is a simplified extraction - in production you'd use NLP
          const commonInterests = ['travel', 'music', 'sports', 'reading', 'cooking', 'art', 'fitness', 'movies', 'photography', 'hiking'];
          for (const interest of commonInterests) {
            if (lowerMessage.includes(interest)) {
              interests.push(interest);
            }
          }
        }
      }
      
      if (interests.length > 0) {
        updates.interests = [...new Set(interests)]; // Remove duplicates
      }
      break;
  }

  return updates;
}

function generateSuggestions(section: string, profileData: any): string[] {
  switch (section) {
    case 'basic_info':
      return [
        "I'm 28 and work as a software engineer",
        "I live in San Francisco",
        "Tell me more about what info you need"
      ];
    case 'photos':
      return [
        "I need help choosing photos",
        "What makes a good dating photo?",
        "I'm not photogenic, any tips?"
      ];
    case 'personality':
      return [
        "I love hiking and photography",
        "I'm looking for something serious",
        "I value honesty and humor"
      ];
    case 'preferences':
      return [
        "I want someone who shares my values",
        "I prefer dating locally",
        "Looking for a long-term relationship"
      ];
    default:
      return ["Tell me more", "What should I know?", "Help me with this"];
  }
}

function checkSectionCompletion(section: string, profileData: any): boolean {
  switch (section) {
    case 'basic_info':
      return !!(profileData.age && profileData.location && profileData.profession);
    case 'photos':
      return !!(profileData.photos && profileData.photos.length > 0);
    case 'personality':
      return !!(profileData.bio && profileData.interests && profileData.interests.length > 0);
    case 'preferences':
      return !!(profileData.relationship_goals);
    default:
      return false;
  }
}