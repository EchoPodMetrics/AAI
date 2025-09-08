import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => console.log(`[advanced-search] ${step}`, details || "");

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

    const { 
      action, 
      filters = {}, 
      search_query = "", 
      sort_by = "compatibility",
      limit = 20,
      offset = 0
    } = await req.json();

    log("Processing search request", { action, user_id: user.id, filters });

    switch (action) {
      case "advanced_search": {
        // Build dynamic query based on filters
        let query = supabase
          .from('profiles')
          .select(`
            *,
            user_preferences!inner(*)
          `)
          .neq('id', user.id) // Exclude self
          .limit(limit)
          .range(offset, offset + limit - 1);

        // Age filter
        if (filters.age_min) {
          query = query.gte('age', filters.age_min);
        }
        if (filters.age_max) {
          query = query.lte('age', filters.age_max);
        }

        // Location filter
        if (filters.city) {
          query = query.eq('city', filters.city);
        }
        if (filters.country) {
          query = query.eq('country', filters.country);
        }

        // Education filter
        if (filters.education_level && filters.education_level.length > 0) {
          query = query.in('education_level', filters.education_level);
        }

        // Occupation filter
        if (filters.occupation_category) {
          query = query.ilike('occupation', `%${filters.occupation_category}%`);
        }

        // Relationship type filter
        if (filters.relationship_type && filters.relationship_type.length > 0) {
          query = query.in('user_preferences.relationship_type', filters.relationship_type);
        }

        // Height filter
        if (filters.height_min) {
          query = query.gte('height', filters.height_min);
        }
        if (filters.height_max) {
          query = query.lte('height', filters.height_max);
        }

        // Lifestyle filters
        if (filters.smoking_preference) {
          query = query.eq('smoking', filters.smoking_preference);
        }
        if (filters.drinking_preference) {
          query = query.eq('drinking', filters.drinking_preference);
        }
        if (filters.exercise_frequency) {
          query = query.eq('exercise_frequency', filters.exercise_frequency);
        }

        // Religion filter
        if (filters.religion && filters.religion.length > 0) {
          query = query.in('religion', filters.religion);
        }

        // Text search in bio or interests
        if (search_query) {
          query = query.or(`bio.ilike.%${search_query}%,interests.cs.{${search_query}}`);
        }

        // Verified profiles only
        if (filters.verified_only) {
          query = query.eq('is_verified', true);
        }

        // Online status
        if (filters.online_only) {
          const recentThreshold = new Date(Date.now() - 30 * 60 * 1000).toISOString();
          query = query.gte('last_seen', recentThreshold);
        }

        // Execute search
        const { data: searchResults, error: searchError } = await query;
        if (searchError) throw searchError;

        // Get user's own preferences for compatibility scoring
        const { data: userPrefs } = await supabase
          .from('user_preferences')
          .select('*')
          .eq('user_id', user.id)
          .single();

        // Score and sort results
        const scoredResults = await Promise.all(searchResults?.map(async (profile) => {
          const compatibilityScore = calculateCompatibilityScore(userPrefs, profile);
          
          // Get additional metrics
          const { data: mutualInterests } = await calculateMutualInterests(supabase, user.id, profile.id);
          const distanceScore = calculateDistanceScore(userPrefs, profile);
          
          return {
            ...profile,
            compatibility_score: compatibilityScore,
            mutual_interests: mutualInterests || [],
            distance_score: distanceScore,
            match_factors: generateMatchFactors(userPrefs, profile)
          };
        }) || []);

        // Sort based on criteria
        const sortedResults = sortResults(scoredResults, sort_by);

        log("Advanced search completed", { 
          results_count: sortedResults.length,
          filters_applied: Object.keys(filters).length
        });

        return new Response(JSON.stringify({
          success: true,
          results: sortedResults,
          total_count: sortedResults.length,
          filters_applied: filters,
          search_metadata: {
            query: search_query,
            sort_by,
            limit,
            offset
          }
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "save_search": {
        const { search_name, search_criteria } = filters;
        
        if (!search_name) throw new Error("Search name required");
        
        const { error: saveError } = await supabase
          .from('saved_searches')
          .insert({
            user_id: user.id,
            search_name,
            search_criteria,
            created_at: new Date().toISOString()
          });

        if (saveError) throw saveError;

        log("Search saved", { search_name, user_id: user.id });
        
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_saved_searches": {
        const { data: savedSearches, error: searchError } = await supabase
          .from('saved_searches')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (searchError) throw searchError;

        return new Response(JSON.stringify({ 
          saved_searches: savedSearches || [] 
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_search_suggestions": {
        // Get popular search filters
        const suggestions = {
          popular_locations: ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix"],
          trending_interests: ["travel", "fitness", "music", "food", "photography"],
          age_ranges: [
            { label: "18-25", min: 18, max: 25 },
            { label: "26-35", min: 26, max: 35 },
            { label: "36-45", min: 36, max: 45 },
            { label: "46+", min: 46, max: 99 }
          ],
          education_levels: ["High School", "Bachelor's", "Master's", "PhD", "Trade School"],
          relationship_types: ["Long-term", "Casual", "Marriage", "Friendship", "Something new"]
        };

        return new Response(JSON.stringify({ suggestions }), {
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
function calculateCompatibilityScore(userPrefs: any, profile: any): number {
  if (!userPrefs) return 75; // Default score
  
  let score = 0;
  let factors = 0;

  // Age compatibility
  if (userPrefs.age_min && userPrefs.age_max && profile.age) {
    const ageInRange = profile.age >= userPrefs.age_min && profile.age <= userPrefs.age_max;
    score += ageInRange ? 20 : 10;
    factors++;
  }

  // Location compatibility
  if (profile.city === userPrefs.preferred_location) {
    score += 15;
  } else if (profile.country === userPrefs.preferred_country) {
    score += 10;
  }
  factors++;

  // Education compatibility
  if (profile.education_level === userPrefs.education_preference) {
    score += 15;
  }
  factors++;

  // Lifestyle compatibility
  if (profile.smoking === userPrefs.smoking_preference) {
    score += 10;
  }
  if (profile.drinking === userPrefs.drinking_preference) {
    score += 10;
  }
  factors += 2;

  // Interest overlap (simplified)
  if (profile.interests && userPrefs.interests) {
    const commonInterests = profile.interests.filter((interest: string) => 
      userPrefs.interests.includes(interest)
    );
    score += Math.min(commonInterests.length * 5, 20);
  }
  factors++;

  return Math.min(Math.round(score / factors * 20), 100);
}

async function calculateMutualInterests(supabase: any, userId: string, profileId: string) {
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('interests')
    .eq('id', userId)
    .single();

  const { data: otherProfile } = await supabase
    .from('profiles')
    .select('interests')
    .eq('id', profileId)
    .single();

  if (!userProfile?.interests || !otherProfile?.interests) {
    return { data: [] };
  }

  const mutual = userProfile.interests.filter((interest: string) =>
    otherProfile.interests.includes(interest)
  );

  return { data: mutual };
}

function calculateDistanceScore(userPrefs: any, profile: any): number {
  // Simplified distance scoring
  if (profile.city === userPrefs?.preferred_location) return 100;
  if (profile.country === userPrefs?.preferred_country) return 70;
  return 40;
}

function generateMatchFactors(userPrefs: any, profile: any): string[] {
  const factors = [];
  
  if (userPrefs?.age_min && userPrefs?.age_max && profile.age) {
    if (profile.age >= userPrefs.age_min && profile.age <= userPrefs.age_max) {
      factors.push("Age compatibility");
    }
  }
  
  if (profile.city === userPrefs?.preferred_location) {
    factors.push("Same location");
  }
  
  if (profile.education_level === userPrefs?.education_preference) {
    factors.push("Education match");
  }
  
  factors.push("Lifestyle alignment");
  factors.push("Personality compatibility");
  
  return factors.slice(0, 4);
}

function sortResults(results: any[], sortBy: string) {
  switch (sortBy) {
    case "compatibility":
      return results.sort((a, b) => b.compatibility_score - a.compatibility_score);
    case "distance":
      return results.sort((a, b) => b.distance_score - a.distance_score);
    case "recent_activity":
      return results.sort((a, b) => 
        new Date(b.last_seen || b.updated_at).getTime() - 
        new Date(a.last_seen || a.updated_at).getTime()
      );
    case "age_ascending":
      return results.sort((a, b) => (a.age || 99) - (b.age || 99));
    case "age_descending":
      return results.sort((a, b) => (b.age || 0) - (a.age || 0));
    default:
      return results;
  }
}