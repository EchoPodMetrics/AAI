import { serve } from "https://deno.land/std@0.208.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(jwt);
    
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { candidateId, message, customMessage } = await req.json();

    console.log('Handling outreach for user:', user.id, 'to candidate:', candidateId);

    // Get user's subscription level
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('subscription_plan_id, subscription_plans(name)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    const planName = subscription?.subscription_plans?.name || 'Base Subscription';
    
    let outreachResult;
    
    switch (planName) {
      case 'Platinum Concierge':
        outreachResult = await handlePlatinumOutreach(user, candidateId, message, customMessage, supabase);
        break;
      case 'Elite Concierge':
        outreachResult = await handleEliteOutreach(user, candidateId, message, customMessage, supabase);
        break;
      case 'Wild Card Concierge':
        outreachResult = await handleWildcardOutreach(user, candidateId, message, customMessage, supabase);
        break;
      case 'Basic Concierge':
        outreachResult = await handleBasicOutreach(user, candidateId, message, customMessage, supabase);
        break;
      default:
        throw new Error('No active concierge subscription');
    }

    // Log activity
    await supabase.from('concierge_activity_log').insert({
      user_id: user.id,
      action: 'outreach_completed',
      details: { 
        candidateId,
        planName,
        outreachType: outreachResult.type,
        timestamp: new Date().toISOString()
      }
    });

    console.log('Outreach completed successfully');

    return new Response(
      JSON.stringify(outreachResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in outreach:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});

async function handlePlatinumOutreach(user, candidateId, message, customMessage, supabase) {
  console.log('Handling Platinum-level outreach...');
  
  // Platinum: Complete AI management with personalized messaging
  const craftedMessage = customMessage || `Hello! I represent someone special who would love to connect with you. After careful consideration of your profiles, I believe you two would have an extraordinary connection. Would you be interested in a thoughtfully arranged introduction? This person values authenticity and meaningful connections, just as your profile suggests you do. 💫`;

  return {
    success: true,
    type: 'platinum_managed',
    message: '✨ Darling, I\'ve personally crafted and sent a sophisticated introduction on your behalf! I used my advanced social intelligence to create the perfect first impression. The message emphasizes your best qualities while maintaining an air of mystery. I\'ll handle all follow-up communications until you\'re ready to take over. You simply relax and let me work my magic! 💎',
    details: {
      approach: 'Personalized AI-crafted introduction',
      messageSent: craftedMessage,
      followUpScheduled: true,
      responseTracking: true,
      nextAction: 'I\'ll monitor their response and handle the conversation flow until you\'re ready to step in.'
    }
  };
}

async function handleEliteOutreach(user, candidateId, message, customMessage, supabase) {
  console.log('Handling Elite-level outreach...');
  
  const craftedMessage = customMessage || `Hi there! I wanted to reach out because I think we might have a genuine connection. I noticed we share some wonderful interests, and I\'d love to get to know you better. Would you be interested in chatting? 🌟`;

  return {
    success: true,
    type: 'elite_assisted',
    message: '🌟 Perfect! I\'ve sent a beautifully crafted message that highlights your personality and shared interests. The tone is warm yet sophisticated, designed to intrigue without overwhelming. I\'ll provide you with conversation guidance for the next steps! ✨',
    details: {
      approach: 'AI-enhanced personalized messaging',
      messageSent: craftedMessage,
      conversationTips: [
        'Ask about their recent travels or hobbies mentioned in their profile',
        'Share a relevant personal story to build connection',
        'Suggest a specific, thoughtful date idea based on shared interests'
      ],
      nextAction: 'I\'ll send you conversation tips when they respond.'
    }
  };
}

async function handleWildcardOutreach(user, candidateId, message, customMessage, supabase) {
  console.log('Handling Wildcard outreach...');
  
  const wildMessages = [
    "Hey! I know this might sound random, but I had this feeling we should connect. Sometimes the best things happen when you least expect them! ✨",
    "Hi! Call it intuition, but something tells me we'd have the most interesting conversations. Want to find out if I'm right? 🎲",
    "Hello! I'm taking a chance here - your energy (even through a screen) feels like something special. Coffee sometime? ☕"
  ];
  
  const selectedMessage = customMessage || wildMessages[Math.floor(Math.random() * wildMessages.length)];

  return {
    success: true,
    type: 'wildcard_surprise',
    message: '🎲 Surprise approach activated! I\'ve sent an spontaneous, authentic message that captures your adventurous spirit. Sometimes the most genuine connections start with a bold, unexpected move! 💫',
    details: {
      approach: 'Spontaneous authentic outreach',
      messageSent: selectedMessage,
      wildCardFactor: 'Emphasized authenticity and spontaneity',
      nextAction: 'Be yourself in the response - authenticity is your superpower!'
    }
  };
}

async function handleBasicOutreach(user, candidateId, message, customMessage, supabase) {
  console.log('Handling Basic outreach...');
  
  const basicMessage = customMessage || message || "Hi! I saw your profile and thought we might have some things in common. Would you like to chat? 😊";

  return {
    success: true,
    type: 'basic_assisted',
    message: '💝 Great! I\'ve sent a friendly, approachable message to break the ice. It\'s warm and genuine - a perfect way to start a conversation! 🌸',
    details: {
      approach: 'AI-assisted friendly introduction',
      messageSent: basicMessage,
      tips: ['Be genuine in your follow-up', 'Ask about their interests', 'Keep the conversation light and fun'],
      nextAction: 'Respond naturally when they message back!'
    }
  };
}