import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[AI-COMPATIBILITY-ANALYZER] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { user_1_id, user_2_id } = await req.json();

    if (!user_1_id || !user_2_id) {
      throw new Error("Both user IDs are required");
    }

    logStep("Analyzing compatibility between users", { user_1_id, user_2_id });

    // Get both users' data in parallel
    const [user1Data, user2Data] = await Promise.all([
      getUserComprehensiveData(supabaseClient, user_1_id),
      getUserComprehensiveData(supabaseClient, user_2_id)
    ]);

    logStep("Retrieved user data", { 
      user1_preferences: user1Data.swipePreferences?.length || 0,
      user2_preferences: user2Data.swipePreferences?.length || 0
    });

    // Analyze compatibility using AI
    const compatibilityAnalysis = await performAICompatibilityAnalysis(user1Data, user2Data);
    
    logStep("AI compatibility analysis completed", { 
      overall_score: compatibilityAnalysis.overallCompatibilityPercentage 
    });

    // Store compatibility score in database
    const { data: compatibilityScore, error: scoreError } = await supabaseClient
      .from('compatibility_scores')
      .upsert({
        user_1_id,
        user_2_id,
        overall_compatibility_percentage: compatibilityAnalysis.overallCompatibilityPercentage,
        compatibility_breakdown: compatibilityAnalysis.categoryBreakdown,
        ai_analysis_report: compatibilityAnalysis.analysisReport,
        updated_at: new Date().toISOString()
      }, { 
        onConflict: 'user_1_id,user_2_id' 
      })
      .select()
      .single();

    if (scoreError) {
      logStep("Error storing compatibility score", scoreError);
      throw scoreError;
    }

    // Create or update cloaked match if compatibility is high enough
    if (compatibilityAnalysis.overallCompatibilityPercentage >= 70) {
      await createCloakedMatch(supabaseClient, user_1_id, user_2_id, compatibilityScore.id);
    }

    // Record AI concierge communication
    await recordAICommunication(supabaseClient, user_1_id, user_2_id, compatibilityAnalysis);

    logStep("Compatibility analysis completed successfully");

    return new Response(
      JSON.stringify({
        compatibility_score: compatibilityAnalysis.overallCompatibilityPercentage,
        analysis_report: compatibilityAnalysis.analysisReport,
        category_breakdown: compatibilityAnalysis.categoryBreakdown,
        recommendation: compatibilityAnalysis.overallCompatibilityPercentage >= 70 ? 'highly_compatible' : 
                      compatibilityAnalysis.overallCompatibilityPercentage >= 50 ? 'moderately_compatible' : 'low_compatibility'
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    logStep("ERROR in ai-compatibility-analyzer", { message: error.message });
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});

async function getUserComprehensiveData(supabase: any, userId: string) {
  const [profileResult, prefsResult, swipePrefsResult, socialResult] = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', userId).single(),
    supabase.from('user_preferences').select('*').eq('user_id', userId),
    supabase.from('swipe_preferences').select('*').eq('user_id', userId),
    supabase.from('user_social_connections').select('*').eq('user_id', userId)
  ]);

  return {
    profile: profileResult.data,
    preferences: prefsResult.data || [],
    swipePreferences: swipePrefsResult.data || [],
    socialConnections: socialResult.data || []
  };
}

async function performAICompatibilityAnalysis(user1Data: any, user2Data: any): Promise<any> {
  // Analyze different compatibility categories
  const categories = [
    'lifestyle_substances',
    'food_preferences', 
    'activities_hobbies',
    'communication_style',
    'values_goals',
    'social_preferences',
    'entertainment_culture'
  ];

  const categoryBreakdown: any = {};
  let totalScore = 0;

  for (const category of categories) {
    const categoryScore = await analyzeCategoryCompatibility(category, user1Data, user2Data);
    categoryBreakdown[category] = categoryScore;
    totalScore += categoryScore.score;
  }

  const overallCompatibilityPercentage = Math.round(totalScore / categories.length);

  // Generate detailed AI analysis report
  const analysisReport = {
    executive_summary: generateExecutiveSummary(overallCompatibilityPercentage, categoryBreakdown),
    strengths: identifyCompatibilityStrengths(categoryBreakdown),
    challenges: identifyPotentialChallenges(categoryBreakdown),
    recommendations: generateCompatibilityRecommendations(categoryBreakdown),
    conversation_starters: generateConversationStarters(categoryBreakdown),
    date_suggestions: generateDateSuggestions(categoryBreakdown)
  };

  return {
    overallCompatibilityPercentage,
    categoryBreakdown,
    analysisReport
  };
}

async function analyzeCategoryCompatibility(category: string, user1Data: any, user2Data: any): Promise<any> {
  const user1Prefs = user1Data.swipePreferences.filter((p: any) => getCategoryMapping(p.category) === category);
  const user2Prefs = user2Data.swipePreferences.filter((p: any) => getCategoryMapping(p.category) === category);

  let compatibilityScore = 50; // Base neutral score
  let matches = 0;
  let conflicts = 0;
  let details = [];

  // Compare preferences
  for (const pref1 of user1Prefs) {
    const matchingPref2 = user2Prefs.find((p2: any) => p2.item_name === pref1.item_name);
    
    if (matchingPref2) {
      if (pref1.preference_type === matchingPref2.preference_type) {
        matches++;
        compatibilityScore += 15;
        details.push({
          type: 'match',
          item: pref1.item_name,
          both_feel: pref1.preference_type
        });
      } else if (
        (pref1.preference_type === 'love' && matchingPref2.preference_type === 'hate') ||
        (pref1.preference_type === 'hate' && matchingPref2.preference_type === 'love')
      ) {
        conflicts++;
        compatibilityScore -= 20;
        details.push({
          type: 'conflict',
          item: pref1.item_name,
          user1_feels: pref1.preference_type,
          user2_feels: matchingPref2.preference_type
        });
      }
    }
  }

  return {
    score: Math.max(0, Math.min(100, compatibilityScore)),
    matches,
    conflicts,
    details,
    category_summary: generateCategorySummary(category, compatibilityScore, matches, conflicts)
  };
}

function getCategoryMapping(swipeCategory: string): string {
  const mapping: { [key: string]: string } = {
    'substances': 'lifestyle_substances',
    'food': 'food_preferences',
    'activities': 'activities_hobbies',
    'communication_scenarios': 'communication_style',
    'dating_scenarios': 'communication_style',
    'lifestyle': 'values_goals',
    'social_scenarios': 'social_preferences',
    'entertainment': 'entertainment_culture'
  };
  
  return mapping[swipeCategory] || 'general';
}

function generateExecutiveSummary(score: number, breakdown: any): string {
  if (score >= 80) {
    return `Exceptional compatibility match! You share ${score}% overall compatibility with strong alignment across multiple lifestyle areas. This suggests a high potential for a meaningful connection.`;
  } else if (score >= 65) {
    return `Strong compatibility potential with ${score}% overall alignment. You have solid common ground with some interesting differences that could complement each other well.`;
  } else if (score >= 45) {
    return `Moderate compatibility at ${score}%. You have some shared interests and values, though there are areas where you differ that could lead to interesting discussions.`;
  } else {
    return `Different perspectives with ${score}% compatibility. While you may have contrasting preferences, this could lead to growth and learning from each other.`;
  }
}

function identifyCompatibilityStrengths(breakdown: any): string[] {
  const strengths = [];
  
  for (const [category, data] of Object.entries(breakdown as any)) {
    if (data.score >= 70) {
      strengths.push(`Strong alignment in ${category.replace('_', ' ')}: ${data.category_summary}`);
    }
  }
  
  return strengths.length > 0 ? strengths : ['Open to discovering new compatibilities together'];
}

function identifyPotentialChallenges(breakdown: any): string[] {
  const challenges = [];
  
  for (const [category, data] of Object.entries(breakdown as any)) {
    if (data.score < 40 && data.conflicts > 0) {
      challenges.push(`Different preferences in ${category.replace('_', ' ')}: May need open communication`);
    }
  }
  
  return challenges.length > 0 ? challenges : ['No major compatibility concerns identified'];
}

function generateCompatibilityRecommendations(breakdown: any): string[] {
  const recommendations = [
    "Start with your shared interests to build connection",
    "Be open about your different preferences - they can spark interesting conversations",
    "Focus on understanding rather than changing each other",
    "Use your differences as opportunities to try new experiences together"
  ];
  
  // Add specific recommendations based on analysis
  for (const [category, data] of Object.entries(breakdown as any)) {
    if (data.score >= 80) {
      recommendations.push(`Explore your shared passion for ${category.replace('_', ' ')} together`);
    }
  }
  
  return recommendations;
}

function generateConversationStarters(breakdown: any): string[] {
  return [
    "What's something you've always wanted to try but haven't yet?",
    "Tell me about a perfect weekend for you",
    "What's a belief or value that's really important to you?",
    "What kind of adventures excite you most?",
    "How do you like to unwind after a busy day?"
  ];
}

function generateDateSuggestions(breakdown: any): string[] {
  const suggestions = [];
  
  // Add suggestions based on compatibility areas
  for (const [category, data] of Object.entries(breakdown as any)) {
    if (data.score >= 70) {
      switch (category) {
        case 'food_preferences':
          suggestions.push('Try a cooking class together or explore a new cuisine');
          break;
        case 'activities_hobbies':
          suggestions.push('Plan an active date like hiking, mini golf, or a fitness class');
          break;
        case 'entertainment_culture':
          suggestions.push('Attend a concert, art exhibit, or cultural event');
          break;
      }
    }
  }
  
  // Default suggestions
  if (suggestions.length === 0) {
    suggestions.push('Coffee and a walk to get to know each other better');
    suggestions.push('Visit a local market or festival together');
    suggestions.push('Try a fun activity neither of you has done before');
  }
  
  return suggestions;
}

function generateCategorySummary(category: string, score: number, matches: number, conflicts: number): string {
  if (score >= 70) {
    return `High compatibility with ${matches} shared preferences`;
  } else if (score >= 40) {
    return `Moderate alignment with some differences to explore`;
  } else {
    return `Different perspectives that could lead to interesting discussions`;
  }
}

async function createCloakedMatch(supabase: any, user1Id: string, user2Id: string, compatibilityScoreId: string) {
  // Generate cloaked names
  const cloakedNames = generateCloakedNames();
  
  try {
    await supabase
      .from('cloaked_matches')
      .upsert({
        user_1_id: user1Id,
        user_2_id: user2Id,
        compatibility_score_id: compatibilityScoreId,
        user_1_cloaked_name: cloakedNames.user1,
        user_2_cloaked_name: cloakedNames.user2,
        status: 'active',
        interaction_level: 'anonymous'
      }, {
        onConflict: 'user_1_id,user_2_id'
      });
  } catch (error) {
    console.error('Error creating cloaked match:', error);
  }
}

function generateCloakedNames(): { user1: string, user2: string } {
  const adjectives = ['Mysterious', 'Charming', 'Witty', 'Adventurous', 'Creative', 'Thoughtful', 'Bright', 'Curious'];
  const nouns = ['Explorer', 'Dreamer', 'Thinker', 'Artist', 'Wanderer', 'Seeker', 'Spirit', 'Soul'];
  
  const getRandomName = () => {
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(Math.random() * 999);
    return `${adj}${noun}${num}`;
  };
  
  return {
    user1: getRandomName(),
    user2: getRandomName()
  };
}

async function recordAICommunication(supabase: any, user1Id: string, user2Id: string, analysis: any) {
  try {
    await supabase
      .from('ai_concierge_communications')
      .insert({
        from_user_id: user1Id,
        to_user_id: user2Id,
        communication_type: 'compatibility_analysis',
        shared_data: {
          compatibility_score: analysis.overallCompatibilityPercentage,
          categories_analyzed: Object.keys(analysis.categoryBreakdown)
        },
        analysis_results: analysis.analysisReport,
        processed_at: new Date().toISOString()
      });
  } catch (error) {
    console.error('Error recording AI communication:', error);
  }
}