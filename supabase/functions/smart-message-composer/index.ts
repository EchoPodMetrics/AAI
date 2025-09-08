import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MessageComposerRequest {
  action: 'generate_suggestions' | 'analyze_message' | 'analyze_conversation';
  personality_id: string;
  context?: string;
  message?: string;
  conversation_history?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user } } = await supabaseClient.auth.getUser(token);

    if (!user) {
      throw new Error('Unauthorized');
    }

    const requestData: MessageComposerRequest = await req.json();
    const { action, personality_id, context, message, conversation_history } = requestData;

    // Get personality details
    const { data: personality, error: personalityError } = await supabaseClient
      .from('concierge_personalities')
      .select('*')
      .eq('id', personality_id)
      .single();

    if (personalityError || !personality) {
      throw new Error('Personality not found');
    }

    let result;

    switch (action) {
      case 'generate_suggestions':
        result = await generateMessageSuggestions(personality, context || 'general', conversation_history);
        break;
      
      case 'analyze_message':
        result = await analyzeMessage(personality, message || '', context || 'general', conversation_history);
        break;
      
      case 'analyze_conversation':
        result = await analyzeConversation(personality, conversation_history || '');
        break;
      
      default:
        throw new Error('Invalid action');
    }

    // Log the activity
    await supabaseClient
      .from('concierge_activity_log')
      .insert({
        user_id: user.id,
        action: `message_coaching_${action}`,
        details: {
          personality_id,
          context,
          action
        }
      });

    return new Response(
      JSON.stringify({
        success: true,
        ...result
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Message composer error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});

async function generateMessageSuggestions(personality: any, context: string, conversationHistory?: string) {
  const contextPrompts = {
    first_message: "opening conversation starter",
    follow_up: "follow-up message to continue the conversation",
    asking_out: "message asking someone out on a date",
    flirting: "playful and flirtatious message",
    getting_personal: "message to deepen the conversation",
    conflict_resolution: "message to address and resolve a conflict"
  };

  const prompt = `You are ${personality.name}, a ${personality.personality_type} dating coach with ${personality.communication_style} style.

Generate 5 diverse message suggestions for a ${contextPrompts[context] || 'general message'}.

${conversationHistory ? `Conversation context:\n${conversationHistory}\n\n` : ''}

Each suggestion should:
- Match different communication styles (casual, thoughtful, humorous, direct, romantic)
- Be authentic and engaging
- Avoid generic or cliché phrases
- Be appropriate for the context
- Show genuine interest

Return ONLY a JSON array with this format:
[
  {
    "id": "1",
    "text": "message text",
    "tone": "tone description",
    "effectiveness": score_0_to_100,
    "reasoning": "why this works"
  }
]`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
      temperature: 0.8,
    }),
  });

  const data = await response.json();
  const suggestions = JSON.parse(data.choices[0]?.message?.content || '[]');

  return { suggestions };
}

async function analyzeMessage(personality: any, message: string, context: string, conversationHistory?: string) {
  const prompt = `You are ${personality.name}, an expert dating coach analyzing a message.

Message to analyze: "${message}"
Context: ${context}
${conversationHistory ? `Conversation history:\n${conversationHistory}\n\n` : ''}

Analyze this message and provide:
1. Overall score (0-100)
2. Detailed feedback
3. Specific improvements
4. Tone analysis
5. Engagement potential (0-100)

Consider:
- Authenticity and genuineness
- Engagement and conversation potential
- Appropriateness for context
- Emotional intelligence
- Grammar and clarity
- Potential for positive response

Return ONLY a JSON object:
{
  "score": number,
  "feedback": "detailed feedback",
  "improvements": ["specific improvement suggestions"],
  "tone_analysis": "analysis of tone and style",
  "engagement_potential": number
}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 800,
      temperature: 0.3,
    }),
  });

  const data = await response.json();
  const coaching = JSON.parse(data.choices[0]?.message?.content || '{}');

  return { coaching };
}

async function analyzeConversation(personality: any, conversationHistory: string) {
  const prompt = `You are ${personality.name}, an expert dating coach analyzing a conversation.

Conversation to analyze:
${conversationHistory}

Provide comprehensive analysis including:
1. Overall sentiment (Positive, Neutral, Concerning)
2. Engagement level (1-10)
3. Conversation health (Healthy, Needs Attention, Concerning)
4. Actionable suggestions for improvement
5. Any red flags to watch for
6. Recommended next steps

Consider:
- Communication patterns
- Mutual interest and engagement
- Red flags or concerning behaviors
- Conversation flow and balance
- Emotional intelligence displayed
- Relationship progression potential

Return ONLY a JSON object:
{
  "sentiment": "sentiment assessment",
  "engagement_level": number_1_to_10,
  "conversation_health": "health status",
  "suggestions": ["actionable suggestions"],
  "red_flags": ["concerning patterns if any"],
  "next_steps": ["recommended actions"]
}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1000,
      temperature: 0.4,
    }),
  });

  const data = await response.json();
  const analysis = JSON.parse(data.choices[0]?.message?.content || '{}');

  return { analysis };
}