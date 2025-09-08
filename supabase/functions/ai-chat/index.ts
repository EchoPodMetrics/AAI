import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import OpenAI from "https://esm.sh/openai@4.20.1";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[AI-CHAT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) throw new Error("OPENAI_API_KEY is not set");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get user from auth header
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await supabase.auth.getUser(token);
      logStep("User authenticated", { userId: userData.user?.id });
    }

    const { 
      message, 
      service_type = "concierge", 
      personality_id, 
      conversation_history = [] 
    } = await req.json();

    if (!message?.trim()) {
      throw new Error("Message is required");
    }

    logStep("Request parsed", { 
      messageLength: message.length, 
      serviceType: service_type,
      personalityId: personality_id
    });

    // Get personality details if provided
    let personalityContext = "";
    if (personality_id) {
      const { data: personality } = await supabase
        .from('concierge_personalities')
        .select('*')
        .eq('id', personality_id)
        .single();

      if (personality) {
        personalityContext = `You are ${personality.name}, ${personality.description}. 
        Your communication style is ${personality.communication_style}. 
        Your personality traits include: ${Array.isArray(personality.traits) ? personality.traits.join(', ') : personality.traits}.`;
        logStep("Personality context loaded", { name: personality.name });
      }
    }

    // Build system prompt based on service type
    let systemPrompt = "";
    switch (service_type) {
      case "concierge":
        systemPrompt = `${personalityContext}

You are an expert dating concierge and relationship advisor. Your role is to:
- Provide personalized dating advice and relationship guidance
- Help users improve their dating profiles and conversation skills  
- Offer thoughtful insights about compatibility and relationships
- Support users through their dating journey with empathy and expertise
- Give practical, actionable advice that users can implement immediately

Be warm, supportive, and encouraging while being honest and direct when needed.`;
        break;
      
      case "personal_assistant":
        systemPrompt = `${personalityContext}

You are an AI personal life assistant with ChatGPT-level intelligence. Your role is to:
- Help with daily life management and personal organization
- Provide advice on life decisions and personal development
- Assist with planning, scheduling, and goal-setting
- Offer thoughtful perspective on personal challenges
- Support users in achieving their life goals

Be helpful, insightful, and proactive in your assistance.`;
        break;
      
      default:
        systemPrompt = `${personalityContext}

You are a helpful AI assistant ready to help with various questions and tasks. 
Be friendly, informative, and supportive in all your interactions.`;
    }

    // Build conversation context
    const messages = [
      { role: "system", content: systemPrompt },
      ...conversation_history.slice(-10).map((msg: any) => [
        { role: "user", content: msg.content || msg.user || msg.message },
        { role: "assistant", content: msg.assistant || msg.response }
      ]).flat().filter(msg => msg.content),
      { role: "user", content: message }
    ];

    logStep("Calling OpenAI API", { messageCount: messages.length });

    const openai = new OpenAI({
      apiKey: openaiApiKey,
    });

    const completion = await openai.chat.completions.create({
      model: "gpt-5-2025-08-07",
      messages: messages as any,
      max_tokens: 1000,
      temperature: 0.7,
    });

    const response = completion.choices[0]?.message?.content || 
      "I apologize, but I couldn't generate a response at this time. Please try again.";

    logStep("Response generated", { responseLength: response.length });

    // Track usage for concierge service
    if (service_type === "concierge" && personality_id) {
      try {
        await supabase
          .from('concierge_activity_log')
          .insert({
            user_id: userData?.user?.id,
            activity_type: 'ai_chat_request',
            description: 'AI chat conversation',
            metadata: {
              service_type,
              personality_id,
              message_length: message.length,
              response_length: response.length,
              timestamp: new Date().toISOString()
            }
          });
        logStep("Usage tracked");
      } catch (error) {
        logStep("Usage tracking failed", { error: error.message });
      }
    }

    return new Response(JSON.stringify({
      response,
      service_type,
      personality_id,
      usage: {
        tokens_used: completion.usage?.total_tokens || 0,
        model: "gpt-5-2025-08-07"
      }
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    logStep("ERROR", { message: error.message, stack: error.stack });
    
    return new Response(JSON.stringify({ 
      error: error.message,
      response: "I apologize, but I'm having trouble responding right now. Please try again in a moment."
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});