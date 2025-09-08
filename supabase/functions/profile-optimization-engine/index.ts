import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => console.log(`[profile-optimization] ${step}`, details || "");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(userError.message);
    
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    const { action, profile_data, optimization_type = "comprehensive" } = await req.json();
    log("Processing profile optimization", { action, user_id: user.id, type: optimization_type });

    switch (action) {
      case "analyze_profile": {
        // Get user's profile data
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (profileError && profileError.code !== 'PGRST116') throw profileError;

        const profileToAnalyze = profile_data || profile || {};
        
        // Calculate profile completion score
        const requiredFields = [
          'first_name', 'bio', 'age', 'city', 'occupation', 
          'education_level', 'interests', 'avatar_url'
        ];
        
        const completedFields = requiredFields.filter(field => {
          const value = profileToAnalyze[field];
          if (Array.isArray(value)) return value.length > 0;
          return value && value.toString().trim().length > 0;
        });
        
        const completionScore = Math.round((completedFields.length / requiredFields.length) * 100);
        
        // Analyze profile strength
        let strengthScore = 0;
        const strengths: string[] = [];
        const improvements: string[] = [];
        
        // Bio analysis
        if (profileToAnalyze.bio) {
          const bioLength = profileToAnalyze.bio.length;
          if (bioLength >= 100 && bioLength <= 300) {
            strengthScore += 20;
            strengths.push("Well-crafted bio with good length");
          } else if (bioLength < 100) {
            improvements.push("Add more details to your bio (aim for 100-300 characters)");
          } else {
            improvements.push("Consider shortening your bio for better readability");
          }
        } else {
          improvements.push("Add a compelling bio to attract matches");
        }
        
        // Photo analysis
        if (profileToAnalyze.avatar_url) {
          strengthScore += 15;
          strengths.push("Profile photo uploaded");
        } else {
          improvements.push("Add a high-quality profile photo");
        }
        
        // Interests analysis
        if (profileToAnalyze.interests && Array.isArray(profileToAnalyze.interests)) {
          const interestCount = profileToAnalyze.interests.length;
          if (interestCount >= 3 && interestCount <= 8) {
            strengthScore += 15;
            strengths.push(`Good variety of interests (${interestCount})`);
          } else if (interestCount < 3) {
            improvements.push("Add more interests to show your personality");
          } else {
            improvements.push("Consider focusing on your top interests");
          }
        } else {
          improvements.push("Add interests to help with matching");
        }
        
        // Profile completeness bonus
        if (completionScore >= 90) {
          strengthScore += 25;
          strengths.push("Comprehensive profile information");
        } else if (completionScore >= 70) {
          strengthScore += 15;
          strengths.push("Good profile completeness");
        } else {
          improvements.push("Complete all profile sections for better visibility");
        }
        
        // Age and location bonus
        if (profileToAnalyze.age && profileToAnalyze.city) {
          strengthScore += 10;
          strengths.push("Clear demographics for better matching");
        }
        
        // Generate AI insights based on profile
        const aiInsights = {
          personality_assessment: generatePersonalityAssessment(profileToAnalyze),
          photo_suggestions: generatePhotoSuggestions(profileToAnalyze),
          bio_improvement: generateBioSuggestions(profileToAnalyze),
          interest_optimization: generateInterestSuggestions(profileToAnalyze)
        };
        
        const analysis = {
          completion_score: completionScore,
          strength_score: Math.min(strengthScore, 100),
          overall_score: Math.round((completionScore + strengthScore) / 2),
          strengths,
          improvements,
          missing_fields: requiredFields.filter(field => !completedFields.includes(field)),
          ai_insights: aiInsights,
          optimization_priority: improvements.slice(0, 3),
          estimated_match_increase: Math.round(((100 - completionScore) / 100) * 40)
        };

        log("Profile analysis completed", { 
          completion: completionScore, 
          strength: strengthScore,
          improvements_count: improvements.length 
        });
        
        return new Response(JSON.stringify({ 
          success: true, 
          analysis,
          generated_at: new Date().toISOString()
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_optimization_tips": {
        const tips = {
          photo_tips: [
            "Use natural lighting for your main photo",
            "Show your genuine smile - it's 30% more attractive",
            "Include at least one full-body photo",
            "Avoid group photos as your main picture",
            "Update photos regularly to keep your profile fresh"
          ],
          bio_tips: [
            "Start with something unique about yourself",
            "Mention specific hobbies or interests",
            "Include what you're looking for",
            "Use humor appropriately",
            "End with a conversation starter"
          ],
          matching_tips: [
            "Be active daily for better algorithm visibility",
            "Respond to messages within 24 hours",
            "Like profiles thoughtfully, not randomly",
            "Update your preferences regularly",
            "Use super likes strategically"
          ]
        };
        
        return new Response(JSON.stringify({ tips }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "track_profile_views": {
        const { viewed_profile_id } = profile_data || {};
        
        if (!viewed_profile_id) throw new Error("Profile ID required");
        
        // Record profile view
        const { error: viewError } = await supabase
          .from('profile_views')
          .insert({
            viewer_id: user.id,
            viewed_profile_id,
            viewed_at: new Date().toISOString()
          });
        
        if (viewError) throw viewError;
        
        // Get view analytics for the viewer
        const { data: viewStats, error: statsError } = await supabase
          .from('profile_views')
          .select('viewed_profile_id, viewed_at')
          .eq('viewer_id', user.id)
          .gte('viewed_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
        
        if (statsError) throw statsError;
        
        return new Response(JSON.stringify({ 
          success: true,
          weekly_views: viewStats?.length || 0
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_profile_analytics": {
        // Get profile views received
        const { data: viewsReceived, error: viewsError } = await supabase
          .from('profile_views')
          .select('viewer_id, viewed_at')
          .eq('viewed_profile_id', user.id)
          .gte('viewed_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
        
        if (viewsError) throw viewsError;
        
        // Get match statistics
        const { data: matchStats, error: matchError } = await supabase
          .from('matches')
          .select('status, created_at')
          .eq('user_id', user.id)
          .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());
        
        if (matchError) throw matchError;
        
        const analytics = {
          profile_views: {
            total: viewsReceived?.length || 0,
            daily_average: Math.round((viewsReceived?.length || 0) / 30),
            trend: calculateTrend(viewsReceived || [])
          },
          match_performance: {
            total_matches: matchStats?.length || 0,
            likes_given: matchStats?.filter(m => m.status === 'liked').length || 0,
            matches_received: matchStats?.filter(m => m.status === 'mutual').length || 0,
            success_rate: matchStats?.length > 0 ? 
              Math.round((matchStats.filter(m => m.status === 'mutual').length / matchStats.length) * 100) : 0
          }
        };
        
        return new Response(JSON.stringify({ analytics }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log("Error", message);
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

// Helper functions
function generatePersonalityAssessment(profile: any): string {
  const interests = profile.interests || [];
  const bio = profile.bio || "";
  
  if (interests.includes("travel") || bio.includes("travel")) {
    return "Adventurous spirit who loves exploring new places and experiences";
  }
  if (interests.includes("reading") || interests.includes("books")) {
    return "Intellectual and thoughtful with a love for learning and deep conversations";
  }
  if (interests.includes("fitness") || interests.includes("gym")) {
    return "Health-conscious and active lifestyle enthusiast";
  }
  return "Well-rounded individual with diverse interests and passions";
}

function generatePhotoSuggestions(profile: any): string[] {
  const suggestions = [];
  
  if (!profile.avatar_url) {
    suggestions.push("Add a clear headshot as your main photo");
  }
  
  suggestions.push("Include a photo showing your interests or hobbies");
  suggestions.push("Add a candid photo that shows your personality");
  suggestions.push("Consider a group photo to show your social side");
  
  return suggestions;
}

function generateBioSuggestions(profile: any): string[] {
  const bio = profile.bio || "";
  const suggestions = [];
  
  if (bio.length < 50) {
    suggestions.push("Expand your bio to give matches more conversation starters");
  }
  
  if (!bio.includes("looking for")) {
    suggestions.push("Mention what kind of relationship you're seeking");
  }
  
  suggestions.push("Add a fun fact about yourself");
  suggestions.push("Include a question to encourage messages");
  
  return suggestions;
}

function generateInterestSuggestions(profile: any): string[] {
  const interests = profile.interests || [];
  const suggestions = [];
  
  if (interests.length < 3) {
    suggestions.push("Add more interests to improve matching accuracy");
  }
  
  suggestions.push("Include both active and passive interests");
  suggestions.push("Add interests that could be shared activities");
  
  return suggestions;
}

function calculateTrend(data: any[]): string {
  if (data.length < 7) return "insufficient_data";
  
  const recent = data.slice(-7).length;
  const previous = data.slice(-14, -7).length;
  
  if (recent > previous) return "increasing";
  if (recent < previous) return "decreasing";
  return "stable";
}