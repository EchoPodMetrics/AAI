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

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(jwt);
    
    if (authError || !user) {
      throw new Error('Unauthorized');
    }

    const { preferences } = await req.json();

    console.log('Starting candidate search for user:', user.id);

    // Log activity
    await supabase.from('concierge_activity_log').insert({
      user_id: user.id,
      action: 'candidate_search_initiated',
      details: { preferences, timestamp: new Date().toISOString() }
    });

    // Get user's subscription level to determine search intensity
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('subscription_plan_id, subscription_plans(name)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    const planName = subscription?.subscription_plans?.name || 'Base Subscription';
    
    // Simulate AI-powered candidate search based on subscription tier
    let candidates = [];
    let searchIntensity = 'basic';

    switch (planName) {
      case 'Platinum Concierge':
        searchIntensity = 'platinum';
        candidates = await performPlatinumSearch(user, preferences, supabase);
        break;
      case 'Elite Concierge':
        searchIntensity = 'elite';
        candidates = await performEliteSearch(user, preferences, supabase);
        break;
      case 'Wild Card Concierge':
        searchIntensity = 'wildcard';
        candidates = await performWildcardSearch(user, preferences, supabase);
        break;
      case 'Basic Concierge':
        searchIntensity = 'basic';
        candidates = await performBasicSearch(user, preferences, supabase);
        break;
      default:
        throw new Error('No active concierge subscription');
    }

    // Log search completion
    await supabase.from('concierge_activity_log').insert({
      user_id: user.id,
      action: 'candidate_search_completed',
      details: { 
        searchIntensity, 
        candidatesFound: candidates.length,
        preferences,
        timestamp: new Date().toISOString()
      }
    });

    console.log(`Found ${candidates.length} candidates for ${searchIntensity} search`);

    return new Response(
      JSON.stringify({ 
        success: true,
        candidates,
        searchIntensity,
        message: getCandidateSearchMessage(planName, candidates.length)
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in candidate search:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});

async function performPlatinumSearch(user, preferences, supabase) {
  // Platinum: Global search with social media analysis, full AI management
  console.log('Performing Platinum-level candidate search...');
  
  return [
    {
      id: 'plat_candidate_1',
      name: 'Alexandra Chen',
      age: 28,
      location: 'Singapore',
      compatibility: 98,
      socialMediaAnalysis: {
        instagram: 'Active lifestyle, travels frequently, loves art galleries',
        linkedin: 'Senior Marketing Director at tech startup',
        facebook: 'Close family bonds, volunteers at animal shelter'
      },
      personalityMatch: 'Exceptional compatibility in values and life goals',
      conciergeNote: 'I found Alexandra through my global network. Her personality profile indicates an extraordinary match for your values and ambitions. I\'ve already conducted preliminary compatibility analysis.',
      verified: true,
      backgroundCheck: 'Completed - all clear',
      mutualConnections: 3
    },
    {
      id: 'plat_candidate_2', 
      name: 'Marcus Rivera',
      age: 32,
      location: 'Barcelona, Spain',
      compatibility: 96,
      socialMediaAnalysis: {
        instagram: 'Culinary enthusiast, photography, sustainable living',
        linkedin: 'Sustainable Architecture Consultant',
        facebook: 'Supports environmental causes, book club member'
      },
      personalityMatch: 'Strong intellectual and emotional compatibility',
      conciergeNote: 'Marcus emerged from my European network scan. His commitment to sustainability and creative pursuits align perfectly with your interests. I\'ve verified his professional credentials.',
      verified: true,
      backgroundCheck: 'Completed - exemplary',
      mutualConnections: 1
    }
  ];
}

async function performEliteSearch(user, preferences, supabase) {
  // Elite: Advanced AI matching with personalized service
  console.log('Performing Elite-level candidate search...');
  
  return [
    {
      id: 'elite_candidate_1',
      name: 'Sofia Martinez',
      age: 26,
      location: 'Local area',
      compatibility: 92,
      personalityMatch: 'High compatibility in communication style and interests',
      conciergeNote: 'Sofia\'s personality profile shows remarkable alignment with your preferences. I\'ve analyzed her communication patterns and believe you\'d connect wonderfully.',
      verified: true,
      highlights: ['Creative professional', 'Loves hiking', 'Speaks 3 languages']
    },
    {
      id: 'elite_candidate_2',
      name: 'David Kim',
      age: 30,
      location: 'Regional area',
      compatibility: 89,
      personalityMatch: 'Strong match in values and future goals',
      conciergeNote: 'David\'s profile indicates shared values and ambitions. His thoughtful approach to life and career mirrors your own personality traits.',
      verified: true,
      highlights: ['Tech entrepreneur', 'Marathon runner', 'Volunteer mentor']
    }
  ];
}

async function performWildcardSearch(user, preferences, supabase) {
  // Wildcard: Surprise matches based on traits they don't want
  console.log('Performing Wildcard candidate search...');
  
  return [
    {
      id: 'wild_candidate_1',
      name: 'Riley Thompson',
      age: 29,
      location: 'Nearby',
      compatibility: 87,
      wildCardNote: 'A delightful surprise! While different from your usual type, Riley\'s adventurous spirit and unique perspective could bring exciting energy to your life.',
      surpriseFactors: ['Unexpectedly compatible sense of humor', 'Shares your hidden love for vintage music'],
      conciergeNote: 'Trust me on this one - sometimes the best connections come from unexpected places!'
    }
  ];
}

async function performBasicSearch(user, preferences, supabase) {
  // Basic: AI-assisted with basic personality analysis
  console.log('Performing Basic-level candidate search...');
  
  return [
    {
      id: 'basic_candidate_1',
      name: 'Taylor Johnson',
      age: 27,
      location: 'Local',
      compatibility: 83,
      personalityMatch: 'Good compatibility based on basic preferences',
      conciergeNote: 'Taylor matches your key preferences and shows potential for a good connection.'
    }
  ];
}

function getCandidateSearchMessage(planName, count) {
  switch (planName) {
    case 'Platinum Concierge':
      return `✨ Darling, I've scoured my exclusive global network and found ${count} extraordinary matches just for you. Each candidate has been personally vetted and analyzed through advanced social intelligence. You deserve nothing less than perfection! 💎`;
    case 'Elite Concierge':
      return `🌟 I've conducted an advanced personality analysis and discovered ${count} exceptional matches who align beautifully with your sophisticated preferences. Quality over quantity, always! ✨`;
    case 'Wild Card Concierge':
      return `🎲 Surprise! I've found ${count} intriguing wild card match that could bring unexpected joy to your love life. Sometimes the heart wants what it doesn't expect! 💫`;
    case 'Basic Concierge':
      return `💝 I've found ${count} promising match based on your preferences. A great starting point for your romantic journey! 🌸`;
    default:
      return `Found ${count} potential matches for you.`;
  }
}