import { serve } from "https://deno.land/std@0.208.0/http/server.ts"
import "https://deno.land/x/xhr@0.1.0/mod.ts"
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
    const openaiKey = Deno.env.get('OPENAI_API_KEY');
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

    const { situation, mood, context } = await req.json();

    console.log('Providing dating coaching for user:', user.id);

    // Get user's subscription level and conversation history
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('subscription_plan_id, subscription_plans(name)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    const { data: recentActivity } = await supabase
      .from('concierge_activity_log')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(10);

    const planName = subscription?.subscription_plans?.name || 'Base Subscription';
    
    let coachingResult;
    
    switch (planName) {
      case 'Platinum Concierge':
        coachingResult = await providePlatinumCoaching(user, situation, mood, context, recentActivity, openaiKey);
        break;
      case 'Elite Concierge':
        coachingResult = await provideEliteCoaching(user, situation, mood, context, recentActivity, openaiKey);
        break;
      case 'Wild Card Concierge':
        coachingResult = await provideWildcardCoaching(user, situation, mood, context, recentActivity);
        break;
      case 'Basic Concierge':
        coachingResult = await provideBasicCoaching(user, situation, mood, context, recentActivity);
        break;
      default:
        throw new Error('No active concierge subscription');
    }

    // Log activity
    await supabase.from('concierge_activity_log').insert({
      user_id: user.id,
      action: 'coaching_provided',
      details: { 
        situation,
        mood,
        context,
        planName,
        coachingType: coachingResult.type,
        timestamp: new Date().toISOString()
      }
    });

    console.log('Dating coaching completed successfully');

    return new Response(
      JSON.stringify(coachingResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in dating coaching:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});

async function providePlatinumCoaching(user, situation, mood, context, recentActivity, openaiKey) {
  console.log('Providing Platinum-level coaching...');
  
  // Use AI for sophisticated, personalized coaching
  let aiAdvice = '';
  
  if (openaiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { 
              role: 'system', 
              content: `You are an elite dating concierge providing platinum-level personal coaching. Be warm, sophisticated, and deeply empathetic. Provide detailed, actionable advice with emotional intelligence. Address the user as "darling" and maintain a luxurious, caring tone.`
            },
            { 
              role: 'user', 
              content: `Situation: ${situation}. Current mood: ${mood}. Context: ${context}. Recent activity: ${JSON.stringify(recentActivity?.slice(0, 3))}. Please provide sophisticated dating coaching.`
            }
          ],
          max_tokens: 500
        }),
      });

      if (response.ok) {
        const data = await response.json();
        aiAdvice = data.choices[0].message.content;
      }
    } catch (error) {
      console.error('OpenAI API error:', error);
    }
  }

  const platinumAdvice = aiAdvice || `✨ Darling, I understand exactly what you're going through. ${situation} can feel overwhelming, but remember - you are absolutely extraordinary, and the right person will see that immediately. 

Based on your ${mood} mood and the context you've shared, here's my sophisticated guidance:

🌟 **Emotional Intelligence Approach**: Your feelings are completely valid. Let's transform this energy into magnetic confidence.

💎 **Strategic Response**: I recommend the "Elegant Pause" technique - take a moment to center yourself in your own worth before any interaction.

🎭 **Sophisticated Positioning**: You're not seeking validation; you're offering the gift of your authentic self to someone worthy.

✨ **Next Steps**: I'll personally monitor this situation and provide real-time guidance. You're never alone in this journey, darling.`;

  return {
    success: true,
    type: 'platinum_personalized',
    message: `✨ Darling, as your personal dating concierge, I'm here to provide you with the most sophisticated guidance. Let me share some platinum-level wisdom tailored specifically to your situation...`,
    advice: platinumAdvice,
    details: {
      coachingLevel: 'Platinum Personal Concierge',
      approach: 'AI-powered emotional intelligence coaching',
      followUp: 'I\'ll check on you personally and provide ongoing support',
      additionalServices: [
        'Real-time situation monitoring',
        'Emotional support on-demand',
        'Strategic relationship planning',
        'Personal confidence coaching'
      ],
      nextSession: 'Available anytime you need me, darling'
    }
  };
}

async function provideEliteCoaching(user, situation, mood, context, recentActivity, openaiKey) {
  console.log('Providing Elite-level coaching...');
  
  const eliteAdvice = `🌟 I completely understand your situation, and I want you to know that what you're experiencing is both normal and navigable. 

**Elite Coaching Analysis:**
- **Situation Assessment**: ${situation} is an opportunity for growth and deeper connection
- **Mood Recognition**: Your ${mood} feelings are valid and actually show your emotional intelligence
- **Strategic Approach**: Let's transform this into confident, authentic action

**My Elite Recommendations:**
1. **Mindset Shift**: Reframe this as a chance to show your genuine self
2. **Communication Strategy**: Be authentic but strategic in your approach
3. **Confidence Building**: Remember your unique value and what you bring to any relationship

**Immediate Action Plan**: Take three deep breaths, remind yourself of your worth, and approach this with curiosity rather than anxiety.`;

  return {
    success: true,
    type: 'elite_strategic',
    message: `🌟 I'm here to provide you with elite-level coaching tailored to your specific needs. Your emotional intelligence in recognizing this moment is already a strength!`,
    advice: eliteAdvice,
    details: {
      coachingLevel: 'Elite Strategic Guidance',
      approach: 'Personalized emotional and strategic coaching',
      followUp: 'I\'ll provide conversation guidance for your next steps',
      resources: [
        'Confidence-building exercises',
        'Communication templates',
        'Mindset reframing techniques'
      ]
    }
  };
}

async function provideWildcardCoaching(user, situation, mood, context, recentActivity) {
  console.log('Providing Wildcard coaching...');
  
  const wildCardAdvice = `🎲 Hey there! Sometimes the best approach is the most authentic one - let's embrace this moment exactly as it is!

**Wild Card Wisdom:**
Your ${mood} energy is actually a superpower when channeled right. ${situation} is just life asking you to be brave and real.

**Spontaneous Strategy:**
1. **Trust Your Gut**: That instinct you have? Follow it!
2. **Be Boldly Authentic**: Say what you really think (kindly)
3. **Embrace the Unexpected**: Sometimes the best conversations happen when we stop planning

**Wild Card Move**: Instead of overthinking this, what if you just... were yourself? Revolutionary concept, right? 😊

The most magnetic thing about you is your authenticity. Let that shine!`;

  return {
    success: true,
    type: 'wildcard_authentic',
    message: `🎲 Time for some wild card wisdom! Sometimes the best coaching is permission to be authentically, beautifully yourself.`,
    advice: wildCardAdvice,
    details: {
      coachingLevel: 'Wild Card Authenticity',
      approach: 'Intuitive, authentic guidance',
      vibe: 'Trust yourself and embrace the unexpected'
    }
  };
}

async function provideBasicCoaching(user, situation, mood, context, recentActivity) {
  console.log('Providing Basic coaching...');
  
  const basicAdvice = `💝 I hear you, and I want to help you navigate this situation with confidence.

**Understanding Your Situation:**
${situation} is something many people experience, and it's completely normal to feel ${mood} about it.

**Simple, Effective Guidance:**
1. **Take a breath**: Ground yourself in the present moment
2. **Remember your worth**: You have so much to offer
3. **Be genuine**: Authenticity always wins
4. **Stay positive**: Approach this with openness and curiosity

**Practical Steps:**
- Focus on having a genuine conversation
- Ask questions about them to take pressure off yourself
- Remember that connection is a two-way street

You've got this! 🌸`;

  return {
    success: true,
    type: 'basic_supportive',
    message: `💝 I'm here to help you feel more confident and prepared. Let's work through this together with some practical guidance.`,
    advice: basicAdvice,
    details: {
      coachingLevel: 'Supportive Basic Guidance',
      approach: 'Practical, encouraging advice',
      reminder: 'You\'re worthy of love and connection exactly as you are'
    }
  };
}