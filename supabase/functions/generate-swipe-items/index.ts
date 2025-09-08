import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { user_id, exclude_items = [], batch_size = 20 } = await req.json();

    if (!user_id) {
      throw new Error("User ID is required");
    }

    console.log(`Generating swipe items for user: ${user_id}`);

    // Get user's profile and existing preferences to understand data gaps
    const [profileResult, prefsResult, socialResult] = await Promise.all([
      supabaseClient
        .from('profiles')
        .select('*')
        .eq('user_id', user_id)
        .single(),
      
      supabaseClient
        .from('swipe_preferences')
        .select('category, item_name, preference_type')
        .eq('user_id', user_id),
      
      supabaseClient
        .from('user_social_connections')
        .select('platform, status, connection_data')
        .eq('user_id', user_id)
    ]);

    const profile = profileResult.data;
    const existingPrefs = prefsResult.data || [];
    const socialConnections = socialResult.data || [];

    // Analyze data gaps and generate targeted items
    const dataGaps = analyzeDataGaps(profile, existingPrefs, socialConnections);
    const generatedItems = await generateItemsForGaps(dataGaps, exclude_items, batch_size);

    console.log(`Generated ${generatedItems.length} items for ${dataGaps.length} data gaps`);

    return new Response(
      JSON.stringify({ 
        items: generatedItems,
        data_gaps: dataGaps,
        total_generated: generatedItems.length
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in generate-swipe-items:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});

interface DataGap {
  category: string;
  priority: number;
  reason: string;
  missing_subcategories: string[];
}

function analyzeDataGaps(profile: any, existingPrefs: any[], socialConnections: any[]): DataGap[] {
  const gaps: DataGap[] = [];
  
  // Always generate items - the AI never stops learning
  // Analyze substance preferences (highest priority for dating compatibility)
  gaps.push({
    category: 'substances',
    priority: 10,
    reason: 'Critical lifestyle compatibility factors',
    missing_subcategories: ['smoking', 'vaping', 'alcohol', 'cannabis', 'party_drugs', 'prescription_meds']
  });
  
  // Analyze food preferences
  gaps.push({
    category: 'food',
    priority: 9,
    reason: 'Dietary compatibility and lifestyle preferences',
    missing_subcategories: ['meat', 'spicy', 'exotic', 'dietary_restrictions', 'cuisine_types', 'eating_habits']
  });
  
  // Communication and relationship scenarios (NEW)
  gaps.push({
    category: 'communication_scenarios',
    priority: 9,
    reason: 'Understanding communication and conflict resolution preferences',
    missing_subcategories: ['lateness', 'cancellation', 'conflict', 'affection', 'boundaries', 'expectations']
  });
  
  // Dating behavior scenarios (NEW)
  gaps.push({
    category: 'dating_scenarios',
    priority: 8,
    reason: 'Understanding dating expectations and behaviors',
    missing_subcategories: ['planning', 'payment', 'intimacy_pace', 'exclusivity', 'social_media', 'family_meeting']
  });
  
  // Analyze activity preferences
  gaps.push({
    category: 'activities',
    priority: 7,
    reason: 'Shared activity potential',
    missing_subcategories: ['sports', 'nightlife', 'outdoor', 'indoor', 'social', 'hobbies', 'fitness']
  });
  
  // Personality and values scenarios (NEW)
  gaps.push({
    category: 'personality_scenarios',
    priority: 7,
    reason: 'Deep personality and values understanding',
    missing_subcategories: ['humor', 'decision_making', 'stress_handling', 'social_situations', 'privacy', 'ambition']
  });
  
  // Analyze lifestyle preferences
  gaps.push({
    category: 'lifestyle',
    priority: 6,
    reason: 'Core lifestyle values and preferences',
    missing_subcategories: ['schedule', 'cleanliness', 'social_level', 'values', 'spending', 'living_situation']
  });
  
  // Money and career scenarios (NEW)
  gaps.push({
    category: 'financial_scenarios',
    priority: 6,
    reason: 'Financial compatibility and career values',
    missing_subcategories: ['spending_habits', 'career_priority', 'financial_goals', 'generosity', 'lifestyle_costs']
  });
  
  // Social and family scenarios (NEW)
  gaps.push({
    category: 'social_scenarios',
    priority: 5,
    reason: 'Social dynamics and family integration',
    missing_subcategories: ['friend_groups', 'family_time', 'social_events', 'introversion_extroversion', 'holidays']
  });
  
  // Entertainment and culture
  gaps.push({
    category: 'entertainment',
    priority: 5,
    reason: 'Cultural and entertainment preferences',
    missing_subcategories: ['movies', 'music', 'tv_shows', 'social_media', 'art', 'culture', 'travel']
  });
  
  // Future goals and life scenarios (NEW)
  gaps.push({
    category: 'future_scenarios',
    priority: 4,
    reason: 'Long-term compatibility and life goals',
    missing_subcategories: ['marriage', 'children', 'career_moves', 'living_location', 'retirement', 'health']
  });

  return gaps.sort((a, b) => b.priority - a.priority);
}

async function generateItemsForGaps(gaps: DataGap[], excludeItems: string[], batchSize: number): Promise<any[]> {
  const items: any[] = [];
  const itemsPerGap = Math.ceil(batchSize / gaps.length);
  
  for (const gap of gaps) {
    const gapItems = await generateItemsForCategory(gap, excludeItems, itemsPerGap);
    items.push(...gapItems);
    
    if (items.length >= batchSize) break;
  }
  
  // Fill remaining slots with general items if needed
  while (items.length < batchSize) {
    const generalItems = getGeneralItems(excludeItems, batchSize - items.length);
    items.push(...generalItems);
    break;
  }
  
  return items.slice(0, batchSize);
}

async function generateItemsForCategory(gap: DataGap, excludeItems: string[], count: number): Promise<any[]> {
  const items: any[] = [];
  
  const categoryItems = getCategoryItems(gap.category);
  const scenarioItems = getScenarioItems(gap.category);
  
  // Mix regular items with scenarios for infinite variety
  const allItems = [...categoryItems, ...scenarioItems];
  
  for (const item of allItems) {
    if (items.length >= count) break;
    
    const itemKey = `${gap.category}_${item.item_name}`;
    if (!excludeItems.includes(itemKey)) {
      // Add variation tracking for repeated questions
      const variation = Math.floor(Math.random() * 3) + 1; // 1-3 variations
      
      items.push({
        id: `${gap.category}_${item.item_name}_${Date.now()}_${Math.random()}`,
        category: gap.category,
        item_name: item.item_name,
        display_name: item.display_name,
        description: item.description,
        scenario: item.scenario,
        is_scenario: !!item.scenario,
        question_variation: variation,
        image_url: item.image_url || `https://images.unsplash.com/400x400/?${encodeURIComponent(item.item_name)}`,
      });
    }
  }
  
  return items;
}

function getCategoryItems(category: string): any[] {
  const itemsByCategory: { [key: string]: any[] } = {
    substances: [
      { item_name: 'smoking', display_name: 'Daily Cigarette Smoking', description: 'Regular cigarette smoking habit', image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop' },
      { item_name: 'vaping', display_name: 'Vaping/E-cigarettes', description: 'Electronic cigarette use', image_url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop' },
      { item_name: 'wine', display_name: 'Wine Drinking', description: 'Regular wine consumption', image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop' },
      { item_name: 'beer', display_name: 'Beer Drinking', description: 'Regular beer consumption', image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&h=400&fit=crop' },
      { item_name: 'cocktails', display_name: 'Cocktail Drinking', description: 'Mixed drinks and cocktails', image_url: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&h=400&fit=crop' },
      { item_name: 'cannabis', display_name: 'Cannabis Use', description: 'Recreational marijuana use', image_url: 'https://images.unsplash.com/photo-1566040595550-2c9c14d40974?w=400&h=400&fit=crop' },
      { item_name: 'heavy_drinking', display_name: 'Heavy Drinking', description: 'Drinking alcohol daily or in large quantities', image_url: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=400&fit=crop' },
      { item_name: 'party_drugs', display_name: 'Party Drug Use', description: 'Recreational drugs at parties/events', image_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop' },
    ],
    
    food: [
      { item_name: 'steak', display_name: 'Red Meat/Steak', description: 'Eating beef and red meat', image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=400&fit=crop' },
      { item_name: 'sushi', display_name: 'Raw Fish/Sushi', description: 'Japanese sushi and sashimi', image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=400&fit=crop' },
      { item_name: 'spicy_food', display_name: 'Very Spicy Food', description: 'Hot and spicy cuisine', image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop' },
      { item_name: 'vegan', display_name: 'Vegan Diet', description: 'Plant-based eating only', image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop' },
      { item_name: 'seafood', display_name: 'Seafood', description: 'Fish and shellfish dishes', image_url: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?w=400&h=400&fit=crop' },
      { item_name: 'cheese', display_name: 'Strong Cheese', description: 'Aged and pungent cheeses', image_url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=400&fit=crop' },
      { item_name: 'fast_food', display_name: 'Fast Food', description: 'Regular fast food consumption', image_url: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=400&fit=crop' },
      { item_name: 'exotic_cuisine', display_name: 'Exotic/Unusual Cuisine', description: 'Trying unusual or exotic foods', image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop' },
    ],
    
    activities: [
      { item_name: 'clubbing', display_name: 'Nightclub Scene', description: 'Late night dancing and clubs', image_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop' },
      { item_name: 'hiking', display_name: 'Hiking/Outdoors', description: 'Nature hiking and outdoor activities', image_url: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=400&fit=crop' },
      { item_name: 'gaming', display_name: 'Video Gaming', description: 'Playing video games regularly', image_url: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&h=400&fit=crop' },
      { item_name: 'gym', display_name: 'Gym Workouts', description: 'Regular gym and fitness', image_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop' },
      { item_name: 'concerts', display_name: 'Live Music/Concerts', description: 'Live music events and concerts', image_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop' },
      { item_name: 'extreme_sports', display_name: 'Extreme Sports', description: 'High-risk adventure activities', image_url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400&h=400&fit=crop' },
    ],
    
    lifestyle: [
      { item_name: 'tattoos', display_name: 'Tattoos/Body Art', description: 'Body tattoos and piercings', image_url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop' },
      { item_name: 'early_riser', display_name: 'Early Rising', description: 'Waking up very early (5-6 AM)', image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop' },
      { item_name: 'night_owl', display_name: 'Night Owl Lifestyle', description: 'Staying up very late regularly', image_url: 'https://images.unsplash.com/photo-1494253109108-2e30c049369b?w=400&h=400&fit=crop' },
      { item_name: 'minimalism', display_name: 'Minimalist Living', description: 'Minimal possessions lifestyle', image_url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop' },
      { item_name: 'luxury', display_name: 'Luxury Lifestyle', description: 'High-end brands and luxury items', image_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop' },
    ],
    
    entertainment: [
      { item_name: 'horror_movies', display_name: 'Horror Movies', description: 'Scary and horror films', image_url: 'https://images.unsplash.com/photo-1489599904221-c5db5656868c?w=400&h=400&fit=crop' },
      { item_name: 'reality_tv', display_name: 'Reality TV Shows', description: 'Reality television programs', image_url: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=400&h=400&fit=crop' },
      { item_name: 'anime', display_name: 'Anime/Manga', description: 'Japanese animation and comics', image_url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop' },
      { item_name: 'podcasts', display_name: 'Podcast Listening', description: 'Regular podcast consumption', image_url: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&h=400&fit=crop' },
      { item_name: 'standup_comedy', display_name: 'Stand-up Comedy', description: 'Live comedy shows and humor', image_url: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=400&h=400&fit=crop' },
    ]
  };
  
  return itemsByCategory[category] || [];
}

// NEW: Scenario-based questions for infinite variety and deeper learning
function getScenarioItems(category: string): any[] {
  const scenariosByCategory: { [key: string]: any[] } = {
    communication_scenarios: [
      { 
        item_name: 'lateness_5_hours', 
        display_name: 'Date Lateness - 5 Hour Notice', 
        scenario: 'Your match is going to be late and tells you 5 hours before your date. Would you be pissed?',
        description: 'Testing tolerance for advance notice of delays',
        image_url: 'https://images.unsplash.com/photo-1501139083538-0139583c060f?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'lateness_10_minutes', 
        display_name: 'Date Lateness - 10 Minute Notice', 
        scenario: 'Your match tells you they\'re running late just 10 minutes before your meeting time. Would you be pissed?',
        description: 'Testing tolerance for last-minute delays',
        image_url: 'https://images.unsplash.com/photo-1501139083538-0139583c060f?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'cancellation_5_minutes', 
        display_name: 'Last Minute Cancellation', 
        scenario: 'Your match cancels your dinner date 5 minutes before you were supposed to meet. Would you be pissed?',
        description: 'Testing tolerance for last-minute cancellations',
        image_url: 'https://images.unsplash.com/photo-1501139083538-0139583c060f?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'work_cancellation', 
        display_name: 'Work Emergency Cancellation', 
        scenario: 'Your match has to cancel because they got called into work 5 minutes before your dinner date. Would you be pissed?',
        description: 'Testing understanding of work emergencies',
        image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop'
      }
    ],
    
    dating_scenarios: [
      { 
        item_name: 'payment_expectation', 
        display_name: 'Who Pays on First Date?', 
        scenario: 'You go on a first date and your match expects you to pay for everything. How do you feel about this?',
        description: 'Understanding payment expectations and traditions',
        image_url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'social_media_posting', 
        display_name: 'Social Media Dating Posts', 
        scenario: 'Your match posts photos of your dates on social media without asking first. How do you feel?',
        description: 'Privacy and social media boundaries in dating',
        image_url: 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'exclusivity_assumption', 
        display_name: 'Assumed Exclusivity', 
        scenario: 'After 3 dates, your match assumes you\'re exclusive without discussing it. How do you feel?',
        description: 'Communication about relationship status',
        image_url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=400&h=400&fit=crop'
      }
    ],
    
    personality_scenarios: [
      { 
        item_name: 'decision_making_style', 
        display_name: 'Spontaneous vs Planning', 
        scenario: 'Your match always wants to make spontaneous plans instead of planning ahead. How do you feel?',
        description: 'Different approaches to decision-making and planning',
        image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'conflict_avoidance', 
        display_name: 'Conflict Avoidance', 
        scenario: 'Your match never wants to discuss problems and avoids any conflict. How do you feel?',
        description: 'Communication styles during disagreements',
        image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'humor_style', 
        display_name: 'Sarcastic Humor', 
        scenario: 'Your match uses sarcastic or teasing humor regularly, even about sensitive topics. How do you feel?',
        description: 'Compatibility with different humor styles',
        image_url: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=400&h=400&fit=crop'
      }
    ],
    
    financial_scenarios: [
      { 
        item_name: 'expensive_taste', 
        display_name: 'Expensive Lifestyle', 
        scenario: 'Your match has very expensive tastes and always wants to go to high-end restaurants and events. How do you feel?',
        description: 'Compatibility with different spending levels',
        image_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'career_priority', 
        display_name: 'Work-Life Balance', 
        scenario: 'Your match works 70+ hours per week and prioritizes career over personal time. How do you feel?',
        description: 'Understanding work-life balance preferences',
        image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop'
      }
    ],
    
    social_scenarios: [
      { 
        item_name: 'friend_group_integration', 
        display_name: 'Separate Friend Groups', 
        scenario: 'Your match prefers to keep friend groups completely separate and rarely introduces you. How do you feel?',
        description: 'Social integration and boundaries',
        image_url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'family_time', 
        display_name: 'Family Time Priority', 
        scenario: 'Your match spends every weekend with their family and expects you to join every time. How do you feel?',
        description: 'Balance of family involvement in relationships',
        image_url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=400&h=400&fit=crop'
      }
    ],
    
    future_scenarios: [
      { 
        item_name: 'marriage_timeline', 
        display_name: 'Marriage Expectations', 
        scenario: 'Your match wants to get married within 1 year of dating. How do you feel about this timeline?',
        description: 'Long-term relationship pace and expectations',
        image_url: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=400&h=400&fit=crop'
      },
      { 
        item_name: 'children_timeline', 
        display_name: 'Having Children Soon', 
        scenario: 'Your match wants to have children within the next 2 years. How do you feel about this timeline?',
        description: 'Family planning and timeline compatibility',
        image_url: 'https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=400&h=400&fit=crop'
      }
    ]
  };
  
  return scenariosByCategory[category] || [];
}

function getGeneralItems(excludeItems: string[], count: number): any[] {
  const allItems = [
    ...getCategoryItems('substances'),
    ...getCategoryItems('food'),
    ...getCategoryItems('activities'),
    ...getCategoryItems('lifestyle'),
    ...getCategoryItems('entertainment'),
  ];
  
  return allItems
    .filter(item => !excludeItems.includes(`${item.category || 'general'}_${item.item_name}`))
    .slice(0, count)
    .map(item => ({
      id: `general_${item.item_name}_${Date.now()}_${Math.random()}`,
      category: item.category || 'general',
      item_name: item.item_name,
      display_name: item.display_name,
      description: item.description,
      image_url: item.image_url,
    }));
}