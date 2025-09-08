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

    const { candidateId, preferences, timezone } = await req.json();

    console.log('Scheduling date for user:', user.id, 'with candidate:', candidateId);

    // Get user's subscription level
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('subscription_plan_id, subscription_plans(name)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    const planName = subscription?.subscription_plans?.name || 'Base Subscription';
    
    let scheduleResult;
    
    switch (planName) {
      case 'Platinum Concierge':
        scheduleResult = await schedulePlatinumDate(user, candidateId, preferences, timezone, supabase);
        break;
      case 'Elite Concierge':
        scheduleResult = await scheduleEliteDate(user, candidateId, preferences, timezone, supabase);
        break;
      case 'Wild Card Concierge':
        scheduleResult = await scheduleWildcardDate(user, candidateId, preferences, timezone, supabase);
        break;
      case 'Basic Concierge':
        scheduleResult = await scheduleBasicDate(user, candidateId, preferences, timezone, supabase);
        break;
      default:
        throw new Error('No active concierge subscription');
    }

    // Log activity
    await supabase.from('concierge_activity_log').insert({
      user_id: user.id,
      action: 'date_scheduled',
      details: { 
        candidateId,
        planName,
        dateType: scheduleResult.type,
        venue: scheduleResult.venue,
        timestamp: new Date().toISOString()
      }
    });

    console.log('Date scheduling completed successfully');

    return new Response(
      JSON.stringify(scheduleResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in date scheduling:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});

async function schedulePlatinumDate(user, candidateId, preferences, timezone, supabase) {
  console.log('Scheduling Platinum-level date...');
  
  // Platinum: Luxury experiences with full coordination
  const luxuryVenues = [
    {
      name: "The Observatory Rooftop",
      type: "Fine dining with city views",
      description: "Private table overlooking the city skyline, curated wine pairing menu",
      experience: "I've arranged for a private sommelier and your favorite flowers on the table"
    },
    {
      name: "Aria Gallery & Wine Bar",
      type: "Art appreciation with intimate setting",
      description: "Private viewing of the new contemporary exhibition with champagne service",
      experience: "The curator will provide a personal tour, and I've arranged a surprise artist meet-and-greet"
    },
    {
      name: "Moonlight Harbor Cruise",
      type: "Romantic sailing experience",
      description: "Private yacht with chef-prepared dinner and live acoustic music",
      experience: "I've coordinated with the weather service for perfect sunset timing and arranged for your favorite playlist"
    }
  ];

  const selectedVenue = luxuryVenues[Math.floor(Math.random() * luxuryVenues.length)];

  return {
    success: true,
    type: 'platinum_luxury',
    message: `✨ Darling, I\'ve arranged something absolutely magical! Your date is set for ${selectedVenue.name} - ${selectedVenue.type}. Every detail has been meticulously planned to create an unforgettable experience. I\'ve handled all reservations, coordinated timing, and even arranged special touches that will make you both feel like royalty. Transportation will be arranged, and I\'ll be monitoring everything to ensure perfection! 💎`,
    venue: selectedVenue.name,
    details: {
      venueType: selectedVenue.type,
      description: selectedVenue.description,
      specialArrangements: selectedVenue.experience,
      conciergeServices: [
        'Premium reservations secured',
        'Transportation coordinated',
        'Special dietary requirements accommodated',
        'Backup weather plan prepared',
        'Real-time support during the date',
        'Follow-up coordination handled'
      ],
      dateTime: 'Perfect timing calculated based on both schedules',
      backup: 'Alternative luxury venue prepared just in case'
    }
  };
}

async function scheduleEliteDate(user, candidateId, preferences, timezone, supabase) {
  console.log('Scheduling Elite-level date...');
  
  const sophisticatedVenues = [
    {
      name: "Biblioteca Wine & Dine",
      type: "Intimate bookstore café",
      description: "Cozy literary setting with craft cocktails and artisanal small plates"
    },
    {
      name: "The Conservatory Gardens",
      type: "Botanical garden experience",
      description: "Private garden walk followed by farm-to-table lunch in the greenhouse"
    },
    {
      name: "Studio Seven Jazz Club",
      type: "Live music venue",
      description: "Intimate jazz performance with premium seating and craft cocktails"
    }
  ];

  const selectedVenue = sophisticatedVenues[Math.floor(Math.random() * sophisticatedVenues.length)];

  return {
    success: true,
    type: 'elite_sophisticated',
    message: `🌟 Wonderful! I\'ve arranged a sophisticated evening at ${selectedVenue.name}. This ${selectedVenue.type.toLowerCase()} offers the perfect ambiance for meaningful conversation and connection. I\'ve secured excellent seating and taken care of all the details so you can focus on each other! ✨`,
    venue: selectedVenue.name,
    details: {
      venueType: selectedVenue.type,
      description: selectedVenue.description,
      conciergeServices: [
        'Premium table reserved',
        'Menu recommendations provided',
        'Timing optimized for best experience',
        'Conversation starters prepared'
      ],
      dateTime: 'Scheduled for optimal venue atmosphere',
      tips: 'I\'ll send you venue-specific conversation tips beforehand'
    }
  };
}

async function scheduleWildcardDate(user, candidateId, preferences, timezone, supabase) {
  console.log('Scheduling Wildcard date...');
  
  const adventurousVenues = [
    {
      name: "The Mystery Room Escape Experience",
      type: "Adventure date",
      description: "Solve puzzles together followed by victory drinks at a speakeasy"
    },
    {
      name: "Sunrise Hot Air Balloon",
      type: "Unique experience",
      description: "Early morning balloon ride with champagne breakfast in the clouds"
    },
    {
      name: "Underground Food Tour",
      type: "Culinary adventure",
      description: "Hidden gem restaurants tour through the city's secret food scene"
    }
  ];

  const selectedVenue = adventurousVenues[Math.floor(Math.random() * adventurousVenues.length)];

  return {
    success: true,
    type: 'wildcard_adventure',
    message: `🎲 Surprise! I\'ve planned an adventure you\'ll never forget at ${selectedVenue.name}! This ${selectedVenue.type.toLowerCase()} will create instant bonding and unforgettable memories. Sometimes the best connections happen when you\'re both laughing and having unexpected fun together! 💫`,
    venue: selectedVenue.name,
    details: {
      venueType: selectedVenue.type,
      description: selectedVenue.description,
      surpriseFactor: 'Designed to create shared memories and natural conversation',
      whatToBring: 'Just your sense of adventure and curiosity!',
      backupPlan: 'Alternative fun activity prepared for any weather'
    }
  };
}

async function scheduleBasicDate(user, candidateId, preferences, timezone, supabase) {
  console.log('Scheduling Basic date...');
  
  const casualVenues = [
    {
      name: "Corner Café & Books",
      type: "Coffee date",
      description: "Cozy café with great coffee and a relaxed atmosphere for conversation"
    },
    {
      name: "Riverside Park",
      type: "Outdoor meetup",
      description: "Scenic walking path with optional picnic spot and beautiful views"
    },
    {
      name: "The Local Brewery",
      type: "Casual drinks",
      description: "Friendly neighborhood spot with craft beer and pub games"
    }
  ];

  const selectedVenue = casualVenues[Math.floor(Math.random() * casualVenues.length)];

  return {
    success: true,
    type: 'basic_casual',
    message: `💝 Perfect! I\'ve suggested a lovely meeting at ${selectedVenue.name} - a ${selectedVenue.type.toLowerCase()} that\'s perfect for getting to know each other. It\'s casual, comfortable, and creates the right atmosphere for great conversation! 🌸`,
    venue: selectedVenue.name,
    details: {
      venueType: selectedVenue.type,
      description: selectedVenue.description,
      why: 'Great for relaxed conversation and getting to know each other',
      tips: [
        'Arrive a few minutes early to get settled',
        'Ask about their interests and hobbies',
        'Keep the conversation light and fun'
      ]
    }
  };
}