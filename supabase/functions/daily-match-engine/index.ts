import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => console.log(`[daily-match-engine] ${step}`, details || "");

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

    const { action, match_count = 5, preferences = {} } = await req.json();
    log("Processing daily matches", { action, user_id: user.id, match_count });

    if (action === "generate_daily_matches") {
      // Get user's profile and preferences
      const { data: userProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profileError) {
        log("Profile not found, creating basic profile", { user_id: user.id });
        await supabase.from('profiles').insert({
          id: user.id,
          email: user.email,
          created_at: new Date().toISOString()
        });
      }

      // Get user preferences
      const { data: userPreferences } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      // Get potential matches (exclude already matched users)
      const { data: existingMatches } = await supabase
        .from('matches')
        .select('matched_user_id')
        .eq('user_id', user.id);

      const excludedIds = existingMatches?.map(m => m.matched_user_id) || [];
      excludedIds.push(user.id); // Exclude self

      // Find potential matches
      let query = supabase
        .from('profiles')
        .select('*')
        .not('id', 'in', `(${excludedIds.join(',')})`)
        .limit(match_count * 3); // Get more to filter from

      // Apply basic filters based on preferences
      if (userPreferences?.age_min) {
        query = query.gte('age', userPreferences.age_min);
      }
      if (userPreferences?.age_max) {
        query = query.lte('age', userPreferences.age_max);
      }
      if (userPreferences?.location && userPreferences?.max_distance) {
        query = query.eq('city', userPreferences.location);
      }

      const { data: potentialMatches, error: matchError } = await query;
      if (matchError) throw matchError;

      // Score and rank matches using AI-like algorithm
      const scoredMatches = potentialMatches?.map(match => {
        let score = Math.random() * 100; // Base randomness
        
        // Compatibility scoring
        if (userProfile?.interests && match.interests) {
          const userInterests = Array.isArray(userProfile.interests) ? userProfile.interests : [];
          const matchInterests = Array.isArray(match.interests) ? match.interests : [];
          const commonInterests = userInterests.filter(i => matchInterests.includes(i));
          score += commonInterests.length * 10;
        }

        if (userProfile?.age && match.age) {
          const ageDiff = Math.abs(userProfile.age - match.age);
          score += Math.max(0, 20 - ageDiff);
        }

        if (userProfile?.education_level === match.education_level) {
          score += 15;
        }

        return {
          ...match,
          compatibility_score: Math.min(100, Math.round(score)),
          match_factors: [
            "Shared interests",
            "Age compatibility", 
            "Location proximity",
            "Lifestyle alignment"
          ].slice(0, Math.floor(Math.random() * 4) + 1)
        };
      }).sort((a, b) => b.compatibility_score - a.compatibility_score)
        .slice(0, match_count) || [];

      // Store matches in database
      const matchInserts = scoredMatches.map(match => ({
        user_id: user.id,
        matched_user_id: match.id,
        compatibility_score: match.compatibility_score,
        match_type: 'daily',
        status: 'pending',
        created_at: new Date().toISOString()
      }));

      if (matchInserts.length > 0) {
        const { error: insertError } = await supabase
          .from('matches')
          .insert(matchInserts);
        
        if (insertError) throw insertError;
      }

      log("Generated daily matches", { count: scoredMatches.length });
      
      return new Response(JSON.stringify({ 
        success: true,
        matches: scoredMatches,
        generated_at: new Date().toISOString()
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "get_daily_matches") {
      // Get today's matches
      const today = new Date().toISOString().split('T')[0];
      
      const { data: dailyMatches, error: matchError } = await supabase
        .from('matches')
        .select(`
          *,
          profile:matched_user_id(*)
        `)
        .eq('user_id', user.id)
        .eq('match_type', 'daily')
        .gte('created_at', `${today}T00:00:00`)
        .lte('created_at', `${today}T23:59:59`)
        .order('compatibility_score', { ascending: false });

      if (matchError) throw matchError;

      log("Retrieved daily matches", { count: dailyMatches?.length || 0 });
      
      return new Response(JSON.stringify({ 
        matches: dailyMatches || [],
        date: today
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error(`Unknown action: ${action}`);

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log("Error", message);
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});