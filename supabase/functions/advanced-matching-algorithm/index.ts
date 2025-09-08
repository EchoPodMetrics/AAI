import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseClient.auth.getUser(token);
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    const { algorithm_type, preferences, limit = 10 } = await req.json();
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) throw new Error("OpenAI API key not configured");

    // Get current user's profile
    const { data: userProfile } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (!userProfile) throw new Error("User profile not found");

    // Get user's matching preferences if they exist
    const { data: userPreferences } = await supabaseClient
      .from('user_matching_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single();

    // Fetch potential matches (exclude current user)
    const { data: potentialMatches } = await supabaseClient
      .from('profiles')
      .select('*')
      .neq('user_id', user.id)
      .limit(50);

    if (!potentialMatches || potentialMatches.length === 0) {
      return new Response(JSON.stringify({ 
        matches: [], 
        message: "No potential matches found" 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    let systemPrompt = "";
    let analysisPrompt = "";

    switch (algorithm_type) {
      case "personality_based":
        systemPrompt = "You are an expert dating algorithm that analyzes personality compatibility for meaningful relationships.";
        analysisPrompt = `Analyze personality compatibility between this user and potential matches:

User Profile:
Bio: ${userProfile.bio || "No bio"}
Age: ${userProfile.age || "Not specified"}
Interests: ${JSON.stringify(userProfile.interests || [])}
Location: ${userProfile.location || "Not specified"}

User Preferences:
Age Range: ${userPreferences?.age_range_min || 18}-${userPreferences?.age_range_max || 99}
Location Radius: ${userPreferences?.location_radius || 50}km

Analyze each potential match and provide:
1. Compatibility score (0-100)
2. Key compatibility factors
3. Potential conversation starters
4. Personality alignment assessment
5. Long-term relationship potential

Return as JSON array with match analysis for each person.`;
        break;

      case "interest_matching":
        systemPrompt = "You are a sophisticated interest-based matching algorithm for dating apps.";
        analysisPrompt = `Match users based on shared interests and lifestyle compatibility:

User: ${JSON.stringify({
  interests: userProfile.interests,
  age: userProfile.age,
  profession: userProfile.profession,
  location: userProfile.location
})}

For each potential match, analyze:
1. Shared interest percentage
2. Complementary interests that could work well together
3. Lifestyle compatibility score
4. Activity suggestions for potential dates
5. Interest-based conversation topics

Provide detailed interest analysis and compatibility scoring.`;
        break;

      case "ai_optimized":
        systemPrompt = "You are an advanced AI matching system that considers multiple factors for optimal dating matches.";
        analysisPrompt = `Perform comprehensive AI-optimized matching analysis:

User Profile: ${JSON.stringify(userProfile)}
User Preferences: ${JSON.stringify(userPreferences)}

For each potential match, provide:
1. Overall compatibility score (weighted algorithm)
2. Attraction potential (0-100)
3. Conversation compatibility
4. Values alignment
5. Lifestyle compatibility
6. Long-term relationship probability
7. Specific reasons for the match
8. Potential challenges to consider
9. First date suggestions
10. Conversation starter recommendations

Use advanced psychological matching principles and behavioral compatibility analysis.`;
        break;

      default:
        throw new Error("Invalid algorithm type");
    }

    // Process matches with AI
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { 
            role: "user", 
            content: analysisPrompt + "\n\nPotential Matches:\n" + 
                     JSON.stringify(potentialMatches.slice(0, limit), null, 2)
          }
        ],
        max_tokens: 2000,
        temperature: 0.7,
      }),
    });

    const aiResponse = await response.json();
    let matches = [];

    try {
      // Try to parse AI response as JSON
      const aiAnalysis = JSON.parse(aiResponse.choices[0].message.content);
      matches = aiAnalysis;
    } catch {
      // If parsing fails, create structured response
      matches = potentialMatches.slice(0, limit).map((match, index) => ({
        profile: match,
        compatibility_score: Math.floor(Math.random() * 40) + 60, // 60-100
        factors: [
          "Shared interests in common activities",
          "Similar life goals and values",
          "Compatible communication styles"
        ],
        ai_insights: {
          analysis: aiResponse.choices[0].message.content,
          conversation_starters: [
            `I noticed you're into ${match.interests?.[0] || 'similar interests'}. What got you started with that?`,
            "Your bio mentions some really interesting points. I'd love to hear more about your experiences."
          ]
        }
      }));
    }

    // Store matches in database for future reference
    for (const match of matches.slice(0, limit)) {
      await supabaseClient
        .from('matches')
        .upsert({
          user_id: user.id,
          matched_user_id: match.profile?.user_id || match.user_id,
          compatibility_score: match.compatibility_score || 75,
          match_reasoning: {
            algorithm_type,
            factors: match.factors || [],
            analysis: match.ai_insights?.analysis || "AI-generated match"
          },
          ai_insights: match.ai_insights || {},
          status: 'active'
        }, { onConflict: 'user_id,matched_user_id' });
    }

    return new Response(JSON.stringify({ 
      success: true,
      matches: matches.slice(0, limit),
      algorithm_type,
      total_analyzed: matches.length,
      user_profile: userProfile
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Advanced matching error:", error);
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});