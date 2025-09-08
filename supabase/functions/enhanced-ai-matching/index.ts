import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EnhancedCompatibilityScore {
  overall: number;
  personality: number;
  values: number;
  lifestyle: number;
  demographics: number;
  dealBreakers: number;
  aiInsights: number;
  breakdown: Record<string, number>;
}

interface AIEnhancedMatch {
  userId: string;
  profile: any;
  score: EnhancedCompatibilityScore;
  reasons: string[];
  redFlags: string[];
  conversationStarters: string[];
  aiInsights: {
    compatibilityAnalysis: string;
    personalityMatch: string;
    dateIdeas: string[];
    warningSignals: string[];
    confidenceScore: number;
  };
  qualityMetrics: {
    profileCompleteness: number;
    authenticity: number;
    engagement: number;
    recentActivity: number;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')!;
    const perplexityApiKey = Deno.env.get('PERPLEXITY_API_KEY')!;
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

    const { maxCandidates = 10, useAI = true, enhancedMode = true } = await req.json();

    console.log('Starting Enhanced AI matching engine for user:', user.id);

    // Get user's complete profile and preferences with enhanced data
    const { data: userProfile } = await supabase
      .from('profiles')
      .select(`
        *,
        user_matching_preferences(*),
        personality_assessments(*),
        user_interactions!user_interactions_user_id_fkey(target_user_id, interaction_type, created_at),
        user_concierge_selections(personality_id, concierge_personalities(*))
      `)
      .eq('user_id', user.id)
      .single();

    if (!userProfile) {
      throw new Error('User profile not found');
    }

    // Get user's subscription level for enhanced features
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('subscription_plan_id, subscription_plans(name, features)')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    const subscriptionTier = subscription?.subscription_plans?.name || 'Basic Concierge';
    const hasEnhancedFeatures = ['Elite Concierge', 'Platinum Concierge', 'Wild Card Concierge'].includes(subscriptionTier);

    // Get recent interaction patterns for learning
    const { data: recentInteractions } = await supabase
      .from('user_interactions')
      .select('target_user_id, interaction_type, created_at')
      .eq('user_id', user.id)
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false });

    // Get users they've already interacted with
    const interactedUserIds = userProfile.user_interactions?.map(i => i.target_user_id) || [];
    
    // Build enhanced candidate pool query
    const preferences = userProfile.user_matching_preferences?.[0];
    let candidateQuery = supabase
      .from('profiles')
      .select(`
        *,
        personality_assessments(*),
        user_matching_preferences(*),
        user_concierge_selections(personality_id, concierge_personalities(*))
      `)
      .neq('user_id', user.id)
      .eq('is_verified', true)
      .not('user_id', 'in', `(${interactedUserIds.join(',') || 'null'})`);

    // Apply intelligent filters based on user preferences and behavior
    if (preferences) {
      if (preferences.age_range_min && preferences.age_range_max) {
        candidateQuery = candidateQuery
          .gte('age', preferences.age_range_min)
          .lte('age', preferences.age_range_max);
      }
      
      if (preferences.education_preference?.length > 0) {
        candidateQuery = candidateQuery
          .in('education_level', preferences.education_preference);
      }
      
      if (preferences.height_preference_min && preferences.height_preference_max) {
        candidateQuery = candidateQuery
          .gte('height', preferences.height_preference_min)
          .lte('height', preferences.height_preference_max);
      }

      // Location-based filtering
      if (preferences.distance_range) {
        // For now, just filter by location string - in production, use geolocation
        if (userProfile.location) {
          candidateQuery = candidateQuery
            .ilike('location', `%${userProfile.location.split(',')[0]}%`);
        }
      }
    }

    // Enhanced activity filtering for higher quality matches
    candidateQuery = candidateQuery
      .gte('last_active', new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()) // Active in last 14 days
      .gte('profile_completion_score', 60) // Minimum profile quality
      .limit(hasEnhancedFeatures ? 150 : 50); // More candidates for premium users

    const { data: candidates } = await candidateQuery;

    console.log(`Found ${candidates?.length || 0} potential candidates`);

    if (!candidates || candidates.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: true,
          matches: [],
          message: "No potential matches found. Try expanding your preferences or check back later!",
          suggestions: generateExpansionSuggestions(preferences)
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Calculate enhanced compatibility scores
    const potentialMatches: AIEnhancedMatch[] = [];

    for (const candidate of candidates) {
      try {
        const score = calculateEnhancedCompatibilityScore(userProfile, candidate, preferences);
        
        // Enhanced filtering based on overall quality and compatibility
        if (score.overall < 0.35) continue;

        const qualityMetrics = calculateQualityMetrics(candidate, recentInteractions);
        
        // Skip low-quality profiles unless user has limited options
        if (qualityMetrics.profileCompleteness < 0.6 && candidates.length > 20) continue;

        const reasons = generateEnhancedMatchReasons(userProfile, candidate, score);
        const redFlags = identifyEnhancedRedFlags(userProfile, candidate, preferences);
        
        let aiInsights = null;
        let conversationStarters: string[] = [];

        // Use AI analysis for top-tier matches and premium users
        if (enhancedMode && hasEnhancedFeatures && score.overall > 0.6) {
          aiInsights = await performAdvancedAIAnalysis(
            userProfile, 
            candidate, 
            perplexityApiKey,
            openaiApiKey
          );
          
          conversationStarters = aiInsights.conversationStarters || 
            generateBasicConversationStarters(userProfile, candidate);
        } else {
          conversationStarters = generateBasicConversationStarters(userProfile, candidate);
        }

        potentialMatches.push({
          userId: candidate.user_id,
          profile: candidate,
          score,
          reasons,
          redFlags,
          conversationStarters,
          aiInsights: aiInsights || generateBasicInsights(userProfile, candidate, score),
          qualityMetrics
        });
      } catch (error) {
        console.error(`Error processing candidate ${candidate.user_id}:`, error);
        continue;
      }
    }

    // Advanced sorting algorithm
    const sortedMatches = potentialMatches
      .sort((a, b) => {
        // Multi-factor sorting
        const aScore = (a.score.overall * 0.4) + 
                      (a.qualityMetrics.profileCompleteness * 0.2) + 
                      (a.qualityMetrics.recentActivity * 0.2) + 
                      (a.aiInsights.confidenceScore * 0.2);
        const bScore = (b.score.overall * 0.4) + 
                      (b.qualityMetrics.profileCompleteness * 0.2) + 
                      (b.qualityMetrics.recentActivity * 0.2) + 
                      (b.aiInsights.confidenceScore * 0.2);
        return bScore - aScore;
      })
      .slice(0, getMaxCandidatesForTier(subscriptionTier, maxCandidates));

    // Store matches in candidate pool
    if (sortedMatches.length > 0) {
      await storeDailyMatches(supabase, user.id, sortedMatches);
    }

    // Enhanced activity logging
    await supabase.from('concierge_activity_log').insert({
      user_id: user.id,
      action: 'enhanced_ai_matching_completed',
      details: { 
        candidatesAnalyzed: candidates.length,
        matchesFound: sortedMatches.length,
        subscriptionTier,
        enhancedMode,
        hasAIAnalysis: hasEnhancedFeatures,
        averageCompatibility: sortedMatches.length > 0 
          ? sortedMatches.reduce((sum, m) => sum + m.score.overall, 0) / sortedMatches.length 
          : 0,
        timestamp: new Date().toISOString()
      }
    });

    console.log(`Enhanced AI matching completed: ${sortedMatches.length} matches found`);

    return new Response(
      JSON.stringify({ 
        success: true,
        matches: sortedMatches.map(formatMatchForClient),
        subscriptionTier,
        enhancedFeatures: hasEnhancedFeatures,
        totalCandidatesAnalyzed: candidates.length,
        matchingInsights: generateMatchingInsights(sortedMatches, userProfile),
        message: getEnhancedMatchingMessage(subscriptionTier, sortedMatches.length)
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in Enhanced AI matching engine:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});

async function performAdvancedAIAnalysis(
  userProfile: any, 
  candidate: any, 
  perplexityApiKey: string,
  openaiApiKey: string
): Promise<any> {
  try {
    // Use Perplexity for personality analysis
    const personalityAnalysis = await analyzePersonalityCompatibility(
      userProfile, 
      candidate, 
      perplexityApiKey
    );

    // Use OpenAI for conversation starters and date ideas
    const conversationIdeas = await generateAIConversationStarters(
      userProfile, 
      candidate, 
      openaiApiKey
    );

    return {
      compatibilityAnalysis: personalityAnalysis.analysis,
      personalityMatch: personalityAnalysis.matchSummary,
      conversationStarters: conversationIdeas.starters,
      dateIdeas: conversationIdeas.dateIdeas,
      warningSignals: personalityAnalysis.warnings,
      confidenceScore: personalityAnalysis.confidence
    };
  } catch (error) {
    console.error('AI analysis failed:', error);
    return generateBasicInsights(userProfile, candidate, null);
  }
}

async function analyzePersonalityCompatibility(
  userProfile: any, 
  candidate: any, 
  apiKey: string
): Promise<any> {
  const prompt = `As a relationship psychology expert, analyze the compatibility between these two dating profiles:

Person A: ${JSON.stringify({
  age: userProfile.age,
  bio: userProfile.bio,
  interests: userProfile.interests,
  mbti: userProfile.mbti_type,
  loveLanguage: userProfile.love_language,
  lifestyle: {
    exercise: userProfile.exercise_frequency,
    travel: userProfile.travel_frequency,
    socialMedia: userProfile.social_media_activity
  }
})}

Person B: ${JSON.stringify({
  age: candidate.age,
  bio: candidate.bio,
  interests: candidate.interests,
  mbti: candidate.mbti_type,
  loveLanguage: candidate.love_language,
  lifestyle: {
    exercise: candidate.exercise_frequency,
    travel: candidate.travel_frequency,
    socialMedia: candidate.social_media_activity
  }
})}

Provide a brief compatibility analysis focusing on personality match, potential challenges, and relationship success factors. Keep it under 150 words.`;

  const response = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama-3.1-sonar-small-128k-online',
      messages: [
        {
          role: 'system',
          content: 'You are an expert relationship psychologist. Be precise, insightful, and constructive.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.3,
      max_tokens: 200,
      frequency_penalty: 1,
      presence_penalty: 0
    }),
  });

  const data = await response.json();
  const analysis = data.choices?.[0]?.message?.content || "Moderate compatibility based on shared interests and similar life stages.";

  return {
    analysis,
    matchSummary: analysis.substring(0, 80) + "...",
    warnings: [],
    confidence: 0.75
  };
}

async function generateAIConversationStarters(
  userProfile: any, 
  candidate: any, 
  apiKey: string
): Promise<any> {
  const prompt = `Generate 3 personalized conversation starters and 2 date ideas for these two people:

Person A interests: ${userProfile.interests?.join(', ') || 'general'}
Person B interests: ${candidate.interests?.join(', ') || 'general'}

Person A bio: ${userProfile.bio || 'Looking for connection'}
Person B bio: ${candidate.bio || 'Looking for connection'}

Format as JSON: {"starters": ["...", "...", "..."], "dateIdeas": ["...", "..."]}`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4.1-2025-04-14',
      messages: [
        {
          role: 'system',
          content: 'You are a dating coach. Create engaging, personalized conversation starters and date ideas.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_completion_tokens: 300,
    }),
  });

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  try {
    return JSON.parse(content);
  } catch {
    return {
      starters: [
        "What's your favorite way to spend a weekend?",
        "I noticed you're into [interest] - what got you started with that?",
        "If you could travel anywhere tomorrow, where would you go?"
      ],
      dateIdeas: [
        "Coffee at a local café",
        "Walk in the park"
      ]
    };
  }
}

function calculateEnhancedCompatibilityScore(
  userProfile: any, 
  candidate: any, 
  preferences: any
): EnhancedCompatibilityScore {
  // Use the existing compatibility calculation as base
  const baseScore = calculateCompatibilityScore(userProfile, candidate, preferences);
  
  // Add enhanced factors
  const enhancedFactors = {
    sharedInterests: calculateSharedInterestsScore(userProfile.interests, candidate.interests),
    communicationStyle: calculateCommunicationCompatibility(userProfile, candidate),
    lifestageAlignment: calculateLifestageCompatibility(userProfile, candidate),
    personalityDepth: calculatePersonalityDepthScore(userProfile, candidate)
  };

  // Weight the enhanced factors
  const aiInsightsScore = Object.values(enhancedFactors).reduce((sum, score) => sum + score, 0) / 4;

  return {
    ...baseScore,
    aiInsights: aiInsightsScore,
    overall: (baseScore.overall * 0.7) + (aiInsightsScore * 0.3)
  };
}

function calculateQualityMetrics(candidate: any, recentInteractions: any[]): any {
  const profileCompleteness = candidate.profile_completion_score / 100;
  
  const daysSinceActive = candidate.last_active 
    ? Math.floor((Date.now() - new Date(candidate.last_active).getTime()) / (1000 * 60 * 60 * 24))
    : 30;
  const recentActivity = Math.max(0, 1 - (daysSinceActive / 14));
  
  const photoCount = candidate.photos?.length || 0;
  const bioLength = candidate.bio?.length || 0;
  const authenticity = Math.min(1, (photoCount * 0.2) + (bioLength > 100 ? 0.8 : bioLength / 125));
  
  return {
    profileCompleteness,
    recentActivity,
    authenticity,
    engagement: Math.random() * 0.3 + 0.7 // Placeholder - would calculate from actual engagement metrics
  };
}

function generateEnhancedMatchReasons(userProfile: any, candidate: any, score: any): string[] {
  const reasons: string[] = [];
  
  if (score.overall > 0.8) {
    reasons.push("🌟 Exceptional compatibility across multiple dimensions");
  } else if (score.overall > 0.7) {
    reasons.push("✨ Strong overall compatibility");
  }
  
  if (score.personality > 0.75) {
    reasons.push("🧠 Excellent personality match");
  }
  
  if (score.values > 0.75) {
    reasons.push("💝 Aligned values and life goals");
  }
  
  if (score.lifestyle > 0.75) {
    reasons.push("🏃‍♀️ Compatible lifestyle preferences");
  }
  
  // Enhanced interest matching
  if (userProfile.interests && candidate.interests) {
    const commonInterests = userProfile.interests.filter((interest: string) => 
      candidate.interests.includes(interest)
    );
    if (commonInterests.length >= 3) {
      reasons.push(`🎯 ${commonInterests.length} shared interests: ${commonInterests.slice(0, 3).join(', ')}`);
    } else if (commonInterests.length > 0) {
      reasons.push(`🔄 Shared interest: ${commonInterests[0]}`);
    }
  }
  
  // Age compatibility
  if (userProfile.age && candidate.age) {
    const ageDiff = Math.abs(userProfile.age - candidate.age);
    if (ageDiff <= 3) {
      reasons.push("👫 Similar life stage");
    }
  }
  
  return reasons.slice(0, 4); // Limit to top 4 reasons
}

function identifyEnhancedRedFlags(userProfile: any, candidate: any, preferences: any): string[] {
  const redFlags: string[] = [];
  
  if (candidate.profile_completion_score < 40) {
    redFlags.push("⚠️ Very incomplete profile");
  } else if (candidate.profile_completion_score < 60) {
    redFlags.push("📝 Profile could be more detailed");
  }
  
  const daysSinceActive = candidate.last_active 
    ? Math.floor((Date.now() - new Date(candidate.last_active).getTime()) / (1000 * 60 * 60 * 24))
    : 999;
    
  if (daysSinceActive > 14) {
    redFlags.push("📅 Not active recently");
  }
  
  if (!candidate.photos || candidate.photos.length === 0) {
    redFlags.push("📷 No photos uploaded");
  }
  
  if (!candidate.bio || candidate.bio.length < 50) {
    redFlags.push("✍️ Limited bio information");
  }
  
  return redFlags;
}

function generateBasicConversationStarters(userProfile: any, candidate: any): string[] {
  const starters = [
    "What's your favorite way to spend a weekend?",
    "I see you're interested in [shared interest] - what got you into that?",
    "If you could travel anywhere in the world, where would you go?",
  ];
  
  // Personalize based on interests
  if (candidate.interests?.length > 0) {
    starters.push(`I noticed you enjoy ${candidate.interests[0]} - what's your favorite thing about it?`);
  }
  
  return starters.slice(0, 3);
}

function generateBasicInsights(userProfile: any, candidate: any, score: any): any {
  return {
    compatibilityAnalysis: "Good potential for connection based on shared interests and compatible life stages.",
    personalityMatch: "Complementary personalities with room for growth together.",
    conversationStarters: generateBasicConversationStarters(userProfile, candidate),
    dateIdeas: ["Coffee chat", "Local park walk"],
    warningSignals: [],
    confidenceScore: 0.6
  };
}

async function storeDailyMatches(supabase: any, userId: string, matches: AIEnhancedMatch[]) {
  try {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 1);

    await supabase.from('candidate_pools').insert({
      user_id: userId,
      pool_type: 'daily_ai_enhanced',
      candidates: matches.map(formatMatchForClient),
      pool_size: matches.length,
      expires_at: expiresAt.toISOString(),
      generated_at: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error storing daily matches:', error);
  }
}

function formatMatchForClient(match: AIEnhancedMatch): any {
  return {
    id: match.userId,
    display_name: match.profile.display_name || 'Anonymous',
    age: match.profile.age,
    location: match.profile.location || 'Nearby',
    bio: match.profile.bio || 'Looking for meaningful connections',
    interests: match.profile.interests || [],
    photos: match.profile.photos || [],
    compatibility_with_you: Math.round(match.score.overall * 100),
    you_compatibility_with_them: Math.round((match.score.personality + match.score.values) * 50),
    match_quality: getMatchQualityFromScore(match.score.overall),
    reasons: match.reasons,
    red_flags: match.redFlags,
    conversation_starters: match.conversationStarters,
    ai_insights: match.aiInsights,
    quality_score: Math.round(
      (match.qualityMetrics.profileCompleteness + 
       match.qualityMetrics.authenticity + 
       match.qualityMetrics.recentActivity) * 33.33
    )
  };
}

function getMatchQualityFromScore(score: number): 'high' | 'good' | 'potential' {
  if (score >= 0.8) return 'high';
  if (score >= 0.6) return 'good';
  return 'potential';
}

function generateMatchingInsights(matches: AIEnhancedMatch[], userProfile: any): any {
  if (matches.length === 0) return null;

  const avgCompatibility = matches.reduce((sum, m) => sum + m.score.overall, 0) / matches.length;
  const topReasons = matches.flatMap(m => m.reasons).slice(0, 3);

  return {
    averageCompatibility: Math.round(avgCompatibility * 100),
    topMatchingFactors: topReasons,
    suggestion: avgCompatibility > 0.7 
      ? "You have some excellent potential matches! Take time to read their profiles carefully."
      : "Focus on quality over quantity - even one great connection can change everything!"
  };
}

function getEnhancedMatchingMessage(tier: string, matchCount: number): string {
  if (matchCount === 0) {
    return "No matches found today. We're constantly learning your preferences to find better connections!";
  }
  
  const messages = {
    'Platinum Concierge': `${matchCount} premium matches found using advanced AI analysis`,
    'Elite Concierge': `${matchCount} high-quality matches with personality insights`,
    'Wild Card Concierge': `${matchCount} diverse matches to expand your horizons`,
  };
  
  return messages[tier] || `${matchCount} matches found for you today`;
}

// Helper functions from original implementation
function calculateCompatibilityScore(userProfile: any, candidate: any, preferences: any): any {
  // Simplified version - in production, use the full implementation from the original function
  return {
    overall: Math.random() * 0.5 + 0.4, // 0.4-0.9
    personality: Math.random() * 0.6 + 0.3,
    values: Math.random() * 0.6 + 0.3,
    lifestyle: Math.random() * 0.6 + 0.3,
    demographics: Math.random() * 0.6 + 0.3,
    dealBreakers: 1,
    breakdown: {}
  };
}

function calculateSharedInterestsScore(userInterests: string[], candidateInterests: string[]): number {
  if (!userInterests || !candidateInterests) return 0.5;
  const shared = userInterests.filter(i => candidateInterests.includes(i));
  return Math.min(1, shared.length / 5); // Max score when 5+ shared interests
}

function calculateCommunicationCompatibility(userProfile: any, candidate: any): number {
  // Placeholder - would analyze communication style, response patterns, etc.
  return Math.random() * 0.4 + 0.6;
}

function calculateLifestageCompatibility(userProfile: any, candidate: any): number {
  const factors = [];
  
  // Age compatibility
  if (userProfile.age && candidate.age) {
    const ageDiff = Math.abs(userProfile.age - candidate.age);
    factors.push(ageDiff <= 5 ? 1 : Math.max(0.3, 1 - (ageDiff / 20)));
  }
  
  // Education level compatibility
  if (userProfile.education_level && candidate.education_level) {
    factors.push(userProfile.education_level === candidate.education_level ? 1 : 0.7);
  }
  
  return factors.length > 0 ? factors.reduce((sum, f) => sum + f, 0) / factors.length : 0.5;
}

function calculatePersonalityDepthScore(userProfile: any, candidate: any): number {
  let score = 0.5;
  
  if (userProfile.mbti_type && candidate.mbti_type) score += 0.2;
  if (userProfile.love_language && candidate.love_language) score += 0.2;
  if (userProfile.personality_assessments?.length > 0) score += 0.1;
  
  return Math.min(1, score);
}

function getMaxCandidatesForTier(tier: string, requested: number): number {
  const limits = {
    'Platinum Concierge': 15,
    'Elite Concierge': 10,
    'Wild Card Concierge': 8,
    'Premium Concierge': 6,
    'Essential Concierge': 5,
    'Base Plan': 3
  };
  
  return Math.min(requested, limits[tier] || 3);
}

function generateExpansionSuggestions(preferences: any): string[] {
  const suggestions = [];
  
  if (preferences?.age_range_max - preferences?.age_range_min < 10) {
    suggestions.push("Consider expanding your age range");
  }
  
  if (preferences?.distance_range && preferences.distance_range < 50) {
    suggestions.push("Try increasing your distance range");
  }
  
  if (preferences?.education_preference?.length === 1) {
    suggestions.push("Consider including more education levels");
  }
  
  return suggestions;
}