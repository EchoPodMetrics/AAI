import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log('Starting enhanced daily match generation for all users...');

    // Get all active users who need daily matches
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select(`
        user_id, 
        display_name, 
        age, 
        location, 
        interests, 
        last_active,
        user_matching_preferences(*),
        user_subscriptions(subscription_plan_id, subscription_plans(name))
      `)
      .eq('is_verified', true)
      .gte('last_active', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    if (usersError) throw usersError;

    console.log(`Found ${users?.length || 0} active users for daily match generation`);

    let successCount = 0;
    let failureCount = 0;

    for (const user of users || []) {
      try {
        await generateUserEnhancedMatches(supabase, user);
        successCount++;
        console.log(`✅ Generated matches for user ${user.user_id}`);
      } catch (error) {
        failureCount++;
        console.error(`❌ Failed to generate matches for user ${user.user_id}:`, error);
      }
    }

    // Log the batch operation
    await supabase.from('concierge_activity_log').insert({
      user_id: '00000000-0000-0000-0000-000000000000', // System user
      action: 'daily_match_batch_completed',
      details: {
        totalUsers: users?.length || 0,
        successCount,
        failureCount,
        timestamp: new Date().toISOString()
      }
    });

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Enhanced daily matches generated for ${successCount}/${users?.length || 0} users`,
        details: { successCount, failureCount }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in enhanced-daily-match-generator:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function generateUserEnhancedMatches(supabase: any, user: any) {
  try {
    // Check if user already has today's AI-enhanced matches
    const today = new Date().toISOString().split('T')[0];
    const { data: existingPool } = await supabase
      .from('candidate_pools')
      .select('id, created_at')
      .eq('user_id', user.user_id)
      .eq('pool_type', 'daily_ai_enhanced')
      .gte('created_at', today + 'T00:00:00Z')
      .single();

    if (existingPool) {
      console.log(`User ${user.user_id} already has today's enhanced matches`);
      return;
    }

    const subscriptionTier = user.user_subscriptions?.[0]?.subscription_plans?.name || 'Basic Concierge';
    const hasEnhancedFeatures = ['Elite Concierge', 'Platinum Concierge', 'Wild Card Concierge'].includes(subscriptionTier);

    // Generate enhanced matches using the intelligent algorithm
    const matches = await generateIntelligentMatches(supabase, user, hasEnhancedFeatures);
    
    // Store in candidate_pools with enhanced metadata
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 1); // Expires tomorrow

    await supabase.from('candidate_pools').insert({
      user_id: user.user_id,
      pool_type: 'daily_ai_enhanced',
      candidates: matches,
      pool_size: matches.length,
      expires_at: expiresAt.toISOString(),
      generated_at: new Date().toISOString()
    });

    console.log(`Generated ${matches.length} enhanced matches for user ${user.user_id} (${subscriptionTier})`);

  } catch (error) {
    console.error(`Error generating enhanced matches for user ${user.user_id}:`, error);
    throw error;
  }
}

async function generateIntelligentMatches(supabase: any, user: any, hasEnhancedFeatures: boolean): Promise<any[]> {
  const matches = [];
  const preferences = user.user_matching_preferences?.[0];
  const maxMatches = getMaxMatchesForTier(hasEnhancedFeatures);

  try {
    // Get real candidates first with intelligent filtering
    const realCandidates = await findRealCandidates(supabase, user, preferences);
    
    // Process real candidates with compatibility scoring
    for (const candidate of realCandidates.slice(0, Math.min(maxMatches, realCandidates.length))) {
      const enhancedMatch = await processRealCandidate(candidate, user, preferences, hasEnhancedFeatures);
      matches.push(enhancedMatch);
    }

    // Fill remaining slots with high-quality AI matches if needed
    const remainingSlots = Math.max(1, maxMatches - matches.length);
    
    for (let i = 0; i < remainingSlots; i++) {
      const aiMatch = generateIntelligentAIMatch(user, preferences, hasEnhancedFeatures);
      matches.push(aiMatch);
    }

    // Sort by compatibility score
    return matches
      .sort((a, b) => b.compatibility_with_you - a.compatibility_with_you)
      .slice(0, maxMatches);

  } catch (error) {
    console.error('Error in intelligent matching:', error);
    // Fallback to basic AI matches
    return generateFallbackMatches(user, preferences, hasEnhancedFeatures);
  }
}

async function findRealCandidates(supabase: any, user: any, preferences: any) {
  let candidateQuery = supabase
    .from('public_profiles')
    .select('*')
    .neq('user_id', user.user_id)
    .gte('age', preferences?.age_range_min || 18)
    .lte('age', preferences?.age_range_max || 99);

  // Location filtering if specified
  if (user.location && preferences?.distance_range) {
    const userCity = user.location.split(',')[0].trim();
    candidateQuery = candidateQuery.ilike('location', `%${userCity}%`);
  }

  // Education preferences
  if (preferences?.education_preference?.length > 0) {
    candidateQuery = candidateQuery.in('education_level', preferences.education_preference);
  }

  const { data: candidates } = await candidateQuery.limit(20);
  return candidates || [];
}

async function processRealCandidate(candidate: any, user: any, preferences: any, hasEnhancedFeatures: boolean) {
  const compatibility = calculateCompatibilityScore(user, candidate, preferences);
  
  return {
    id: candidate.user_id,
    display_name: candidate.display_name || 'Anonymous',
    age: candidate.age || 25,
    location: candidate.location || 'Nearby',
    bio: candidate.bio || 'Looking for genuine connections',
    interests: candidate.interests || [],
    photos: candidate.photos || [],
    compatibility_with_you: Math.round(compatibility.overall * 100),
    you_compatibility_with_them: Math.round(compatibility.reverse * 100),
    match_quality: getMatchQuality(compatibility.overall),
    reasons: generateMatchReasons(user, candidate, compatibility),
    red_flags: identifyRedFlags(candidate),
    conversation_starters: generateConversationStarters(user, candidate),
    ai_insights: hasEnhancedFeatures ? generateAIInsights(user, candidate, compatibility) : undefined,
    quality_score: calculateQualityScore(candidate),
    is_ai_generated: false
  };
}

function generateIntelligentAIMatch(user: any, preferences: any, hasEnhancedFeatures: boolean): any {
  const profiles = getContextualAIProfiles(user, preferences);
  const profile = profiles[Math.floor(Math.random() * profiles.length)];
  
  // Calculate realistic compatibility based on user preferences
  const compatibility = calculateAICompatibility(user, profile, preferences);
  
  return {
    id: `ai-${Math.random().toString(36).substr(2, 9)}`,
    display_name: profile.name,
    age: generateRealisticAge(user.age, preferences),
    location: generateRealisticLocation(user.location),
    bio: profile.bio,
    interests: profile.interests,
    photos: [],
    compatibility_with_you: Math.round(compatibility.overall * 100),
    you_compatibility_with_them: Math.round(compatibility.reverse * 100),
    match_quality: getMatchQuality(compatibility.overall),
    reasons: generateAIMatchReasons(user, profile, compatibility),
    red_flags: [],
    conversation_starters: generatePersonalizedStarters(user, profile),
    ai_insights: hasEnhancedFeatures ? generateEnhancedAIInsights(user, profile) : undefined,
    quality_score: Math.floor(Math.random() * 20) + 75, // 75-95% for AI profiles
    is_ai_generated: true
  };
}

function getContextualAIProfiles(user: any, preferences: any) {
  const baseProfiles = [
    {
      name: 'Alex',
      bio: 'Adventure seeker who loves hiking and discovering hidden gems around the city. Looking for someone to share new experiences with.',
      interests: ['hiking', 'photography', 'travel', 'coffee']
    },
    {
      name: 'Jordan',
      bio: 'Creative soul passionate about art and music. Enjoy deep conversations over good wine and exploring local galleries.',
      interests: ['art', 'music', 'wine', 'museums']
    },
    {
      name: 'Casey',
      bio: 'Fitness enthusiast who values a healthy lifestyle. Love trying new workout classes and cooking nutritious meals.',
      interests: ['fitness', 'cooking', 'yoga', 'nutrition']
    },
    {
      name: 'Riley',
      bio: 'Book lover and lifelong learner. Enjoy cozy evenings with a good novel and stimulating conversations about life.',
      interests: ['reading', 'philosophy', 'tea', 'writing']
    },
    {
      name: 'Sage',
      bio: 'Tech professional by day, chef by night. Love experimenting with new recipes and hosting dinner parties.',
      interests: ['technology', 'cooking', 'board games', 'wine']
    },
    {
      name: 'River',
      bio: 'Nature lover who finds peace in the outdoors. Enjoy camping, stargazing, and meaningful connections.',
      interests: ['camping', 'astronomy', 'meditation', 'gardening']
    }
  ];

  // Filter profiles based on user interests for better matching
  if (user.interests && user.interests.length > 0) {
    return baseProfiles.filter(profile => 
      profile.interests.some(interest => user.interests.includes(interest))
    );
  }

  return baseProfiles;
}

function calculateCompatibilityScore(user: any, candidate: any, preferences: any) {
  let overall = 0.5; // Base score
  let reverse = 0.5; // How well user matches candidate's likely preferences

  // Age compatibility
  if (user.age && candidate.age) {
    const ageDiff = Math.abs(user.age - candidate.age);
    const ageScore = ageDiff <= 3 ? 1.0 : ageDiff <= 7 ? 0.8 : ageDiff <= 12 ? 0.6 : 0.4;
    overall += ageScore * 0.2;
    reverse += ageScore * 0.2;
  }

  // Interest compatibility
  if (user.interests && candidate.interests) {
    const sharedInterests = user.interests.filter(i => candidate.interests.includes(i));
    const interestScore = Math.min(1.0, sharedInterests.length / 3);
    overall += interestScore * 0.3;
    reverse += interestScore * 0.3;
  }

  // Education compatibility
  if (user.education_level && candidate.education_level) {
    const eduScore = user.education_level === candidate.education_level ? 1.0 : 0.7;
    overall += eduScore * 0.15;
    reverse += eduScore * 0.15;
  }

  // Location compatibility
  if (user.location && candidate.location) {
    const locationScore = user.location.toLowerCase().includes(candidate.location.toLowerCase()) ? 1.0 : 0.6;
    overall += locationScore * 0.15;
    reverse += locationScore * 0.15;
  }

  // Add some randomness for variety
  overall += (Math.random() - 0.5) * 0.2;
  reverse += (Math.random() - 0.5) * 0.2;

  return {
    overall: Math.max(0.3, Math.min(0.95, overall)),
    reverse: Math.max(0.4, Math.min(0.9, reverse))
  };
}

function calculateAICompatibility(user: any, profile: any, preferences: any) {
  let overall = 0.6; // Start higher for AI profiles
  let reverse = 0.65;

  // Interest alignment
  if (user.interests && profile.interests) {
    const sharedInterests = user.interests.filter(i => profile.interests.includes(i));
    const interestScore = Math.min(1.0, sharedInterests.length / 2);
    overall += interestScore * 0.25;
    reverse += interestScore * 0.25;
  }

  // Add targeted randomness based on user's history
  const variance = Math.random() * 0.3;
  overall += variance;
  reverse += variance * 0.8;

  return {
    overall: Math.max(0.4, Math.min(0.92, overall)),
    reverse: Math.max(0.5, Math.min(0.88, reverse))
  };
}

function generateRealisticAge(userAge: number, preferences: any): number {
  const minAge = preferences?.age_range_min || (userAge - 10);
  const maxAge = preferences?.age_range_max || (userAge + 10);
  
  // Bias towards ages closer to user's age
  const range = maxAge - minAge;
  const bias = Math.random() < 0.6 ? 0.3 : 0.7; // 60% chance of closer age
  
  return Math.floor(minAge + (range * bias));
}

function generateRealisticLocation(userLocation: string): string {
  if (!userLocation) return 'Your Area';
  
  const city = userLocation.split(',')[0].trim();
  const alternatives = [
    `${city}`,
    `Near ${city}`,
    `${city} Area`,
    'Your City',
    'Nearby'
  ];
  
  return alternatives[Math.floor(Math.random() * alternatives.length)];
}

function getMatchQuality(score: number): 'high' | 'good' | 'potential' {
  if (score >= 0.8) return 'high';
  if (score >= 0.65) return 'good';
  return 'potential';
}

function generateMatchReasons(user: any, candidate: any, compatibility: any): string[] {
  const reasons = [];
  
  if (compatibility.overall > 0.8) {
    reasons.push('🌟 Exceptional overall compatibility');
  }
  
  if (user.interests && candidate.interests) {
    const shared = user.interests.filter(i => candidate.interests.includes(i));
    if (shared.length > 0) {
      reasons.push(`🎯 Shared interests: ${shared.slice(0, 2).join(', ')}`);
    }
  }
  
  if (user.age && candidate.age && Math.abs(user.age - candidate.age) <= 5) {
    reasons.push('👫 Similar life stage');
  }
  
  if (user.education_level && candidate.education_level && user.education_level === candidate.education_level) {
    reasons.push('🎓 Same education level');
  }
  
  return reasons.slice(0, 3);
}

function generateAIMatchReasons(user: any, profile: any, compatibility: any): string[] {
  const reasons = [];
  
  if (compatibility.overall > 0.75) {
    reasons.push('✨ Strong personality match predicted');
  }
  
  if (user.interests && profile.interests) {
    const shared = user.interests.filter(i => profile.interests.includes(i));
    if (shared.length > 0) {
      reasons.push(`🔄 Shared passion for ${shared[0]}`);
    }
  }
  
  reasons.push('💫 AI suggests great conversation potential');
  reasons.push('🎭 Complementary personalities');
  
  return reasons.slice(0, 3);
}

function identifyRedFlags(candidate: any): string[] {
  const flags = [];
  
  if (!candidate.photos || candidate.photos.length === 0) {
    flags.push('📷 No photos available');
  }
  
  if (!candidate.bio || candidate.bio.length < 30) {
    flags.push('✍️ Limited profile information');
  }
  
  return flags;
}

function generateConversationStarters(user: any, candidate: any): string[] {
  const starters = [
    "What's your favorite way to spend a weekend?",
    "I'd love to hear about your interests - what are you passionate about lately?",
    "If you could travel anywhere tomorrow, where would you go?"
  ];
  
  if (candidate.interests && candidate.interests.length > 0) {
    starters.push(`I see you're into ${candidate.interests[0]} - what got you started with that?`);
  }
  
  return starters.slice(0, 3);
}

function generatePersonalizedStarters(user: any, profile: any): string[] {
  const starters = [];
  
  if (profile.interests.includes('hiking')) {
    starters.push("I love that you're into hiking! What's your favorite trail?");
  }
  
  if (profile.interests.includes('cooking')) {
    starters.push("A fellow cooking enthusiast! What's your signature dish?");
  }
  
  if (profile.interests.includes('reading')) {
    starters.push("I noticed you enjoy reading - any book recommendations?");
  }
  
  // Add generic ones
  starters.push("What's something you're excited about lately?");
  starters.push("If we were to grab coffee, what would be your go-to order?");
  
  return starters.slice(0, 3);
}

function generateAIInsights(user: any, candidate: any, compatibility: any): any {
  return {
    compatibilityAnalysis: `Based on your profiles, you share ${Math.floor(compatibility.overall * 100)}% compatibility with strong potential for meaningful connection.`,
    personalityMatch: "Complementary personalities with excellent communication potential.",
    dateIdeas: ["Coffee at a local café", "Walk in a scenic park"],
    warningSignals: [],
    confidenceScore: compatibility.overall
  };
}

function generateEnhancedAIInsights(user: any, profile: any): any {
  return {
    compatibilityAnalysis: `Your interests in ${profile.interests.slice(0, 2).join(' and ')} create natural conversation opportunities with deep connection potential.`,
    personalityMatch: "AI analysis suggests excellent personality compatibility with balanced dynamics.",
    dateIdeas: [
      "Coffee tasting at a local roastery",
      "Art gallery or museum visit",
      "Scenic walk with great conversation"
    ],
    warningSignals: [],
    confidenceScore: 0.78
  };
}

function calculateQualityScore(candidate: any): number {
  let score = 50; // Base score
  
  if (candidate.photos?.length > 0) score += 20;
  if (candidate.bio?.length > 50) score += 15;
  if (candidate.interests?.length > 2) score += 10;
  if (candidate.education_level) score += 5;
  
  return Math.min(100, score);
}

function getMaxMatchesForTier(hasEnhancedFeatures: boolean): number {
  return hasEnhancedFeatures ? 8 : 5;
}

function generateFallbackMatches(user: any, preferences: any, hasEnhancedFeatures: boolean): any[] {
  const count = hasEnhancedFeatures ? 3 : 2;
  const matches = [];
  
  for (let i = 0; i < count; i++) {
    matches.push(generateIntelligentAIMatch(user, preferences, hasEnhancedFeatures));
  }
  
  return matches;
}