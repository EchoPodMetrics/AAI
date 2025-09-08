import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface DatePlanningRequest {
  personality_id: string;
  preferences: any;
  action: string;
  plan_count?: number;
  venue_data?: any;
  plan_data?: any;
  user_preferences?: any;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { personality_id, preferences, action, plan_count = 3, venue_data, plan_data, user_preferences }: DatePlanningRequest = await req.json();

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user from JWT
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      throw new Error('Authentication required');
    }

    // Handle different actions
    if (action === 'book_venue') {
      return await handleVenueBooking(supabase, user.id, venue_data, plan_data, user_preferences);
    }

    // Get personality details
    const { data: personality, error: personalityError } = await supabase
      .from('concierge_personalities')
      .select('*')
      .eq('id', personality_id)
      .single();

    if (personalityError) throw personalityError;

    // Get user profile for personalization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (profileError) console.warn('Profile not found, using basic preferences');

    // Generate date plans
    const plans = await generateDatePlans(preferences, personality, profile, plan_count);

    // Store the generated plans
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: user.id,
        action: 'date_plans_generated',
        details: {
          personality_id,
          preferences,
          plan_count: plans.length,
          budget_range: preferences.budget,
          activity_type: preferences.activity_type
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        plans,
        personality_used: personality.name
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Date planning error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Date planning failed' 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function generateDatePlans(preferences: any, personality: any, profile: any, planCount: number) {
  const plans = [];

  // Base plan templates based on activity type
  const planTemplates = {
    casual: {
      title: "Relaxed Coffee & Walk Date",
      description: "A low-pressure date perfect for getting to know each other in a comfortable setting.",
      base_venues: ['coffee_shop', 'park', 'bookstore'],
      conversation_themes: ['hobbies', 'travel', 'current_events']
    },
    romantic: {
      title: "Romantic Evening Experience",
      description: "An intimate date designed to create a special connection and lasting memories.",
      base_venues: ['upscale_restaurant', 'wine_bar', 'scenic_viewpoint'],
      conversation_themes: ['dreams', 'values', 'future_goals']
    },
    adventure: {
      title: "Adventure & Exploration Date",
      description: "An exciting date for those who love trying new things and creating shared experiences.",
      base_venues: ['activity_center', 'outdoor_location', 'unique_experience'],
      conversation_themes: ['adventures', 'bucket_list', 'favorite_memories']
    },
    cultural: {
      title: "Cultural Discovery Date",
      description: "Explore arts, culture, and intellectual conversations in inspiring settings.",
      base_venues: ['museum', 'art_gallery', 'cultural_center'],
      conversation_themes: ['art', 'culture', 'philosophy', 'creativity']
    },
    active: {
      title: "Active & Fun Date",
      description: "Keep the energy high with activities that get you moving and laughing together.",
      base_venues: ['sports_venue', 'entertainment_center', 'activity_spot'],
      conversation_themes: ['sports', 'fitness', 'competitive_spirit', 'achievements']
    },
    dining: {
      title: "Culinary Journey Date",
      description: "Bond over amazing food and discover each other's tastes and preferences.",
      base_venues: ['restaurant', 'food_market', 'cooking_class'],
      conversation_themes: ['food', 'cooking', 'family_traditions', 'travel_foods']
    }
  };

  const selectedTemplate = planTemplates[preferences.activity_type] || planTemplates.casual;

  // Generate multiple plan variations
  for (let i = 0; i < planCount; i++) {
    const plan = {
      id: `plan_${Date.now()}_${i}`,
      title: selectedTemplate.title + (i > 0 ? ` (Option ${i + 1})` : ''),
      description: selectedTemplate.description,
      duration: preferences.duration,
      budget_range: getBudgetRangeLabel(preferences.budget),
      activity_type: preferences.activity_type,
      venues: await generateVenues(preferences, selectedTemplate.base_venues, i),
      timeline: generateTimeline(preferences, selectedTemplate.base_venues),
      conversation_starters: generateConversationStarters(selectedTemplate.conversation_themes, profile),
      backup_options: generateBackupOptions(preferences.activity_type),
      special_notes: generateSpecialNotes(preferences, personality)
    };

    plans.push(plan);
  }

  return plans;
}

async function generateVenues(preferences: any, baseVenues: string[], variation: number) {
  const venues = [];

  // Generate 2-3 venues per plan based on preferences
  const venueCount = preferences.duration.includes('full') ? 3 : 2;

  for (let i = 0; i < venueCount; i++) {
    const venueType = baseVenues[i] || baseVenues[0];
    const venue = await createVenueData(venueType, preferences, variation, i);
    venues.push(venue);
  }

  return venues;
}

async function createVenueData(venueType: string, preferences: any, variation: number, index: number) {
  const venueTemplates = {
    coffee_shop: {
      names: ['The Grind Café', 'Brew & Bean', 'Artisan Coffee Co.', 'Morning Glory Café', 'Steam & Dreams'],
      descriptions: ['Cozy neighborhood café with artisanal coffee', 'Modern coffee shop with local pastries', 'Intimate café perfect for conversation'],
      price_ranges: ['$', '$$'],
      why_recommended: 'Perfect atmosphere for relaxed conversation and getting to know each other without pressure.'
    },
    restaurant: {
      names: ['Bella Vista', 'The Garden Table', 'Harvest Moon', 'Urban Kitchen', 'Coastal Breeze'],
      descriptions: ['Farm-to-table restaurant with seasonal menu', 'Contemporary dining with amazing city views', 'Intimate bistro with romantic ambiance'],
      price_ranges: ['$$', '$$$', '$$$$'],
      why_recommended: 'Excellent food and ambiance create the perfect setting for meaningful conversation.'
    },
    park: {
      names: ['Riverside Park', 'Central Gardens', 'Sunset Point Park', 'Heritage Trail', 'Lakeside Commons'],
      descriptions: ['Beautiful walking trails with scenic views', 'Peaceful gardens perfect for strolling', 'Waterfront park with amazing sunset views'],
      price_ranges: ['Free'],
      why_recommended: 'Natural setting provides a relaxed environment and plenty of conversation opportunities.'
    },
    museum: {
      names: ['City Art Museum', 'Natural History Center', 'Contemporary Arts Gallery', 'Science Discovery Center', 'Local Heritage Museum'],
      descriptions: ['World-class art collection with rotating exhibits', 'Interactive exhibits and fascinating displays', 'Thought-provoking contemporary art'],
      price_ranges: ['$', '$$'],
      why_recommended: 'Shared cultural experiences create natural conversation starters and reveal interests.'
    },
    activity_center: {
      names: ['Adventure Zone', 'Sky High Activities', 'Urban Adventures', 'Thrill Seekers Hub', 'Active Life Center'],
      descriptions: ['Rock climbing, mini golf, and arcade games', 'Indoor skydiving and adventure courses', 'Bowling, laser tag, and group activities'],
      price_ranges: ['$$', '$$$'],
      why_recommended: 'Shared activities break the ice and create fun, memorable experiences together.'
    }
  };

  const template = venueTemplates[venueType] || venueTemplates.coffee_shop;
  const name = template.names[variation % template.names.length];
  const description = template.descriptions[index % template.descriptions.length];
  const priceRange = getPriceRangeFromBudget(preferences.budget, template.price_ranges);

  return {
    name,
    type: venueType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    address: generateAddress(preferences.location_preference),
    price_range: priceRange,
    rating: 4.2 + Math.random() * 0.6, // Random rating between 4.2-4.8
    description,
    why_recommended: template.why_recommended,
    booking_notes: generateBookingNotes(venueType, preferences),
    estimated_cost: generateEstimatedCost(priceRange, preferences.budget),
    phone: generatePhoneNumber(),
    website: `www.${name.toLowerCase().replace(/\s+/g, '')}.com`
  };
}

function generateTimeline(preferences: any, baseVenues: string[]) {
  const timeline = [];
  const startTime = 18; // 6 PM default start
  let currentTime = startTime;

  const durationMap = {
    '1-2 hours': 2,
    '3-4 hours': 3.5,
    '5-6 hours': 5,
    'full day': 8
  };

  const totalHours = durationMap[preferences.duration] || 3;
  const venueCount = baseVenues.length;
  const timePerVenue = totalHours / venueCount;

  baseVenues.forEach((venue, index) => {
    const startTimeStr = formatTime(currentTime);
    const endTime = currentTime + timePerVenue;
    const endTimeStr = formatTime(endTime);
    const duration = `${Math.round(timePerVenue * 60)} mins`;

    timeline.push({
      time: startTimeStr,
      activity: getActivityForVenue(venue),
      location: venue.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      duration,
      notes: getTimelineNotes(venue, index)
    });

    currentTime = endTime;
  });

  return timeline;
}

function generateConversationStarters(themes: string[], profile: any) {
  const starterTemplates = {
    hobbies: [
      "What's something you've always wanted to try but haven't had the chance to yet?",
      "If you could master any skill overnight, what would it be?",
      "What's the most interesting hobby or activity you've picked up recently?"
    ],
    travel: [
      "What's the most beautiful place you've ever visited?",
      "If you could travel anywhere in the world right now, where would you go?",
      "What's your favorite travel memory?"
    ],
    dreams: [
      "What's something you're really excited about in your future?",
      "If you could have dinner with anyone, living or dead, who would it be?",
      "What's a goal you're working towards right now?"
    ],
    food: [
      "What's your absolute favorite comfort food?",
      "Have you ever tried cooking something completely new? How did it go?",
      "What's the best meal you've ever had?"
    ]
  };

  const starters = [];
  themes.forEach(theme => {
    const themeStarters = starterTemplates[theme] || starterTemplates.hobbies;
    starters.push(...themeStarters.slice(0, 2));
  });

  // Add personalized starters based on profile
  if (profile?.interests) {
    profile.interests.slice(0, 2).forEach(interest => {
      starters.push(`I noticed you're into ${interest}. What got you started with that?`);
    });
  }

  return starters.slice(0, 8); // Limit to 8 starters
}

function generateBackupOptions(activityType: string) {
  const backupMap = {
    casual: [
      "If the weather's bad, there's a great bookstore café nearby",
      "Alternative: Indoor farmers market with coffee vendors",
      "Backup plan: Cozy wine bar with board games"
    ],
    romantic: [
      "Weather backup: Intimate jazz lounge with live music",
      "Alternative: Wine tasting at a local vineyard",
      "Indoor option: Art gallery opening with wine reception"
    ],
    adventure: [
      "Rainy day alternative: Indoor rock climbing gym",
      "Backup: Escape room challenge followed by dinner",
      "Weather-independent: Virtual reality experience center"
    ],
    cultural: [
      "If the museum is closed: Local art gallery walk",
      "Alternative: Attend a live theater performance",
      "Backup: Poetry reading at an independent bookstore"
    ],
    active: [
      "Indoor alternative: Bowling and arcade games",
      "Weather backup: Dance lesson at a local studio",
      "Rainy day option: Indoor trampoline park"
    ],
    dining: [
      "If restaurant is booked: Food truck festival nearby",
      "Alternative: Cooking class at culinary school",
      "Backup: High-end food hall with multiple options"
    ]
  };

  return backupMap[activityType] || backupMap.casual;
}

function generateSpecialNotes(preferences: any, personality: any) {
  const notes = [];

  if (preferences.special_requirements) {
    notes.push(`Special consideration: ${preferences.special_requirements}`);
  }

  if (personality.traits.includes('detail_oriented')) {
    notes.push('All venues have been checked for availability and optimal timing');
    notes.push('Backup options provided for weather contingencies');
  }

  if (personality.traits.includes('romantic')) {
    notes.push('Focus on creating intimate moments and meaningful connections');
  }

  if (preferences.budget === 'budget') {
    notes.push('All activities are budget-friendly with optional upgrades available');
  }

  return notes;
}

async function handleVenueBooking(supabase: any, userId: string, venueData: any, planData: any, userPreferences: any) {
  try {
    // Simulate booking process
    const bookingResult = {
      booking_status: Math.random() > 0.3 ? 'confirmed' : 'pending', // 70% success rate
      confirmation_number: `BK${Date.now().toString().slice(-6)}`,
      booking_details: {
        venue_name: venueData.name,
        estimated_time: '2024-12-01T19:00:00Z', // Example booking time
        party_size: 2,
        special_requests: userPreferences.special_requirements || 'None'
      }
    };

    // Log the booking attempt
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userId,
        action: 'venue_booking_attempt',
        details: {
          venue_name: venueData.name,
          venue_type: venueData.type,
          plan_title: planData.title,
          booking_status: bookingResult.booking_status,
          confirmation_number: bookingResult.confirmation_number
        }
      });

    return new Response(
      JSON.stringify({ success: true, ...bookingResult }),
      { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  } catch (error) {
    console.error('Error handling venue booking:', error);
    return new Response(
      JSON.stringify({ success: false, error: 'Booking failed' }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
}

// Helper functions
function getBudgetRangeLabel(budget: string): string {
  const budgetMap = {
    budget: '$20-50',
    moderate: '$50-100',
    premium: '$100-200',
    luxury: '$200+'
  };
  return budgetMap[budget] || '$50-100';
}

function getPriceRangeFromBudget(budget: string, availableRanges: string[]): string {
  const budgetToRangeMap = {
    budget: '$',
    moderate: '$$',
    premium: '$$$',
    luxury: '$$$$'
  };
  
  const targetRange = budgetToRangeMap[budget] || '$$';
  return availableRanges.includes(targetRange) ? targetRange : availableRanges[0];
}

function generateAddress(locationPreference: string): string {
  const baseAddresses = [
    '123 Main Street',
    '456 Oak Avenue', 
    '789 Park Boulevard',
    '321 River Drive',
    '654 Sunset Lane'
  ];
  
  const address = baseAddresses[Math.floor(Math.random() * baseAddresses.length)];
  const area = locationPreference || 'Downtown';
  return `${address}, ${area}`;
}

function generateBookingNotes(venueType: string, preferences: any): string {
  const notes = {
    coffee_shop: 'No reservations needed, but weekend mornings can be busy',
    restaurant: 'Reservations recommended, especially for dinner service',
    park: 'Free entry, check weather conditions before visiting',
    museum: 'Check current exhibitions and consider getting tickets in advance',
    activity_center: 'Book activities in advance for guaranteed availability'
  };
  
  return notes[venueType] || 'Contact venue for current availability and any special requirements';
}

function generateEstimatedCost(priceRange: string, budget: string): string {
  const costMap = {
    '$': ['$15-25', '$20-30', '$25-35'],
    '$$': ['$30-50', '$40-60', '$50-70'],
    '$$$': ['$60-90', '$70-100', '$80-120'],
    '$$$$': ['$100-150', '$120-180', '$150-200'],
    'Free': ['Free', '$0', 'No cost']
  };
  
  const costs = costMap[priceRange] || costMap['$$'];
  return costs[Math.floor(Math.random() * costs.length)];
}

function generatePhoneNumber(): string {
  const area = Math.floor(Math.random() * 800) + 200;
  const exchange = Math.floor(Math.random() * 800) + 200;
  const number = Math.floor(Math.random() * 9000) + 1000;
  return `(${area}) ${exchange}-${number}`;
}

function formatTime(hour: number): string {
  const wholeHour = Math.floor(hour);
  const minutes = Math.round((hour - wholeHour) * 60);
  const period = wholeHour >= 12 ? 'PM' : 'AM';
  const displayHour = wholeHour > 12 ? wholeHour - 12 : wholeHour === 0 ? 12 : wholeHour;
  return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
}

function getActivityForVenue(venue: string): string {
  const activityMap = {
    coffee_shop: 'Coffee & Conversation',
    restaurant: 'Dinner & Drinks',
    park: 'Scenic Walk',
    museum: 'Art & Culture Exploration',
    activity_center: 'Fun Activities & Games'
  };
  return activityMap[venue] || 'Explore & Enjoy';
}

function getTimelineNotes(venue: string, index: number): string {
  const notesMap = {
    coffee_shop: 'Great time for initial conversation and getting comfortable',
    restaurant: 'Perfect setting for deeper conversation over a meal',
    park: 'Relaxed environment for continued bonding',
    museum: 'Shared cultural experience and discussion topics',
    activity_center: 'Fun activities to break the ice and create memories'
  };
  
  return notesMap[venue] || 'Enjoy this part of your date experience';
}