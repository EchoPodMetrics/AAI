import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ConversationAnalysisRequest {
  conversationId: string;
  messageHistory: Array<{
    sender_id: string;
    content: string;
    created_at: string;
  }>;
  analysisType: 'reply_suggestions' | 'conversation_insights' | 'ice_breakers' | 'conversation_starters';
  userId?: string;
  matchData?: any;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const { conversationId, messageHistory, analysisType, userId, matchData } = await req.json() as ConversationAnalysisRequest;

    console.log(`Processing ${analysisType} for conversation:`, conversationId);

    let aiResponse;

    switch (analysisType) {
      case 'reply_suggestions':
        aiResponse = await generateReplySuggestions(messageHistory, openaiApiKey);
        break;
      case 'conversation_insights':
        aiResponse = await analyzeConversation(messageHistory, openaiApiKey);
        break;
      case 'ice_breakers':
        aiResponse = await generateIceBreakers(matchData, openaiApiKey);
        break;
      case 'conversation_starters':
        aiResponse = await generateConversationStarters(matchData, openaiApiKey);
        break;
      default:
        throw new Error('Invalid analysis type');
    }

    // Log the AI interaction
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userId || '00000000-0000-0000-0000-000000000000',
        action: `ai_conversation_${analysisType}`,
        details: {
          conversation_id: conversationId,
          analysis_type: analysisType,
          response_generated: true,
          timestamp: new Date().toISOString()
        }
      });

    return new Response(
      JSON.stringify({
        success: true,
        analysis_type: analysisType,
        data: aiResponse
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in AI conversation helper:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

async function generateReplySuggestions(messageHistory: any[], openaiApiKey: string) {
  const lastMessages = messageHistory.slice(-6); // Get last 6 messages for context
  
  const conversationContext = lastMessages
    .map(msg => `${msg.sender_id === messageHistory[0]?.sender_id ? 'You' : 'Them'}: ${msg.content}`)
    .join('\n');

  const prompt = `Based on this dating conversation, suggest 3 thoughtful, engaging, and authentic reply options that would keep the conversation flowing naturally. Consider the tone, interests mentioned, and conversation flow.

Conversation:
${conversationContext}

Generate 3 different reply suggestions:
1. A thoughtful question that shows genuine interest
2. A playful or flirty response that matches the conversation tone
3. A response that builds on what they shared

Format as JSON with suggestions array containing objects with "text" and "tone" fields.`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a dating conversation expert who helps people have better, more engaging conversations. Always be authentic, respectful, and encouraging.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 600,
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  
  try {
    return JSON.parse(data.choices[0].message.content);
  } catch {
    // Fallback if JSON parsing fails
    return {
      suggestions: [
        { text: "That's really interesting! Tell me more about that.", tone: "curious" },
        { text: "I can relate to that! What got you into it?", tone: "engaging" },
        { text: "Sounds like you have great taste! What's your favorite part?", tone: "appreciative" }
      ]
    };
  }
}

async function analyzeConversation(messageHistory: any[], openaiApiKey: string) {
  const prompt = `Analyze this dating conversation and provide insights to help improve communication and connection. Consider conversation flow, shared interests, conversation balance, and potential compatibility indicators.

Conversation (${messageHistory.length} messages):
${messageHistory.map(msg => `${msg.sender_id === messageHistory[0]?.sender_id ? 'User' : 'Match'}: ${msg.content}`).join('\n')}

Provide insights in JSON format with:
- conversation_health: score 1-10 with explanation
- shared_interests: array of detected common interests
- conversation_balance: analysis of who's driving the conversation
- compatibility_signals: positive indicators observed
- suggestions: array of specific advice for improving the conversation
- next_steps: recommended actions to deepen the connection`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a relationship and communication expert who analyzes dating conversations to provide helpful insights for building better connections.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 800,
      temperature: 0.7,
    }),
  });

  const data = await response.json();
  
  try {
    return JSON.parse(data.choices[0].message.content);
  } catch {
    return {
      conversation_health: { score: 7, explanation: "Conversation is developing well" },
      shared_interests: ["getting to know each other"],
      conversation_balance: "Both participants are engaged",
      compatibility_signals: ["Mutual interest in conversation"],
      suggestions: ["Continue asking thoughtful questions", "Share more about yourself"],
      next_steps: ["Suggest meeting in person", "Exchange contact information"]
    };
  }
}

async function generateIceBreakers(matchData: any, openaiApiKey: string) {
  const userProfile = matchData?.user_profile || {};
  const matchProfile = matchData?.match_profile || {};

  const prompt = `Generate 5 creative, personalized ice breaker messages for starting a conversation with a dating match. 

Your profile highlights: ${JSON.stringify(userProfile)}
Their profile highlights: ${JSON.stringify(matchProfile)}

Create ice breakers that:
1. Reference something from their profile naturally
2. Ask an engaging question
3. Show genuine interest
4. Are authentic and not overly clever
5. Invite a response

Format as JSON with array of ice_breakers, each having "message" and "focus" (what aspect it highlights).`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a dating expert who creates personalized, authentic ice breaker messages that lead to great conversations.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 600,
      temperature: 0.8,
    }),
  });

  const data = await response.json();
  
  try {
    return JSON.parse(data.choices[0].message.content);
  } catch {
    return {
      ice_breakers: [
        { message: "Hi! I noticed we both love [shared interest]. What got you into it?", focus: "shared_interests" },
        { message: "Your photos look like you love adventure! What's the best trip you've taken recently?", focus: "lifestyle" },
        { message: "I had to say hi - your bio made me smile! What's something you're excited about lately?", focus: "personality" },
        { message: "We seem to have similar taste in [interest]. Any recommendations for a newbie?", focus: "expertise" },
        { message: "Hope you're having a great day! What's been the highlight of your week so far?", focus: "current_life" }
      ]
    };
  }
}

async function generateConversationStarters(matchData: any, openaiApiKey: string) {
  const prompt = `Based on this match profile data, generate 8 conversation starter topics that would lead to engaging discussions and help both people get to know each other better.

Match data: ${JSON.stringify(matchData)}

Create starters in JSON format with topics array, each having:
- topic: the conversation starter/question
- category: the type (interests, values, lifestyle, fun, deep, current, goals, experiences)
- why: brief explanation of why this starter works well

Focus on questions that:
1. Reveal personality and values
2. Are fun and engaging to answer
3. Allow both people to share
4. Create opportunities for follow-up questions
5. Help assess compatibility naturally`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a dating expert who creates conversation starters that help people connect authentically and discover compatibility.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 800,
      temperature: 0.8,
    }),
  });

  const data = await response.json();
  
  try {
    return JSON.parse(data.choices[0].message.content);
  } catch {
    return {
      topics: [
        { topic: "What's something you've learned about yourself recently?", category: "deep", why: "Encourages self-reflection and sharing" },
        { topic: "If you could have dinner with anyone, who would it be and why?", category: "fun", why: "Reveals values and interests" },
        { topic: "What's your idea of a perfect weekend?", category: "lifestyle", why: "Shows how they like to spend time" },
        { topic: "What's something you're passionate about that might surprise people?", category: "interests", why: "Uncovers hidden depths" },
        { topic: "What's the best advice you've ever received?", category: "values", why: "Shows what wisdom they value" },
        { topic: "What's on your bucket list right now?", category: "goals", why: "Discusses future aspirations" },
        { topic: "Tell me about your favorite childhood memory", category: "experiences", why: "Creates emotional connection" },
        { topic: "What's something exciting happening in your life lately?", category: "current", why: "Shares current positive experiences" }
      ]
    };
  }
}