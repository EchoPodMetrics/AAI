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

    // Get all active users who need daily matches
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('user_id, display_name, age, location, interests, matching_preferences')
      .eq('is_verified', true)
      .gte('last_active', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    if (usersError) throw usersError;

    console.log(`Generating daily matches for ${users?.length || 0} users`);

    for (const user of users || []) {
      await generateUserDailyMatches(supabase, user);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Generated daily matches for ${users?.length || 0} users` 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in daily-match-generator:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function generateUserDailyMatches(supabase: any, user: any) {
  try {
    // Check if user already has today's matches
    const today = new Date().toISOString().split('T')[0];
    const { data: existingPool } = await supabase
      .from('candidate_pools')
      .select('id')
      .eq('user_id', user.user_id)
      .eq('pool_type', 'daily')
      .gte('created_at', today + 'T00:00:00Z')
      .single();

    if (existingPool) {
      console.log(`User ${user.user_id} already has today's matches`);
      return;
    }

    // Generate 1-5 matches ensuring minimum
    const matches = await generateMatches(supabase, user);
    
    // Store in candidate_pools
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 1); // Expires tomorrow

    await supabase.from('candidate_pools').insert({
      user_id: user.user_id,
      pool_type: 'daily',
      candidates: matches,
      pool_size: matches.length,
      expires_at: expiresAt.toISOString()
    });

    console.log(`Generated ${matches.length} matches for user ${user.user_id}`);

  } catch (error) {
    console.error(`Error generating matches for user ${user.user_id}:`, error);
  }
}

async function generateMatches(supabase: any, user: any): Promise<any[]> {
  const matches = [];

  // Try to get real users first
  const { data: realCandidates } = await supabase
    .from('public_profiles')
    .select('*')
    .neq('user_id', user.user_id)
    .limit(3);

  // Add real candidates with compatibility scores
  for (const candidate of realCandidates || []) {
    matches.push({
      id: candidate.user_id,
      display_name: candidate.display_name || 'Anonymous',
      age: candidate.age || 25,
      location: candidate.location || 'Nearby',
      bio: candidate.bio || 'Looking for genuine connections',
      interests: candidate.interests || [],
      photos: candidate.photos || [],
      compatibility_with_you: Math.floor(Math.random() * 40) + 50, // 50-90%
      you_compatibility_with_them: Math.floor(Math.random() * 40) + 60, // 60-100%
      match_quality: getRandomMatchQuality(),
      is_ai_generated: false
    });
  }

  // Fill remaining slots with AI-generated profiles to ensure 1-5 matches
  const targetCount = Math.max(1, Math.min(5, Math.floor(Math.random() * 5) + 1));
  
  while (matches.length < targetCount) {
    matches.push(generateAIMatch());
  }

  return matches.slice(0, 5); // Maximum 5 matches
}

function generateAIMatch(): any {
  const names = ['Alex', 'Jordan', 'Taylor', 'Casey', 'Riley', 'Avery', 'Quinn', 'Sage', 'River', 'Phoenix'];
  const bios = [
    'Love exploring new places and trying different cuisines',
    'Passionate about books, coffee, and meaningful conversations',
    'Adventure seeker who loves hiking and outdoor activities',
    'Art enthusiast with a love for creativity and self-expression',
    'Fitness enthusiast who values a healthy and active lifestyle',
    'Music lover looking for someone to share concerts with',
    'Traveler with stories to tell and places to explore together',
    'Genuine person seeking authentic connections'
  ];
  const interests = [
    ['hiking', 'photography', 'coffee'],
    ['reading', 'music', 'travel'],
    ['cooking', 'art', 'yoga'],
    ['fitness', 'movies', 'dogs'],
    ['dancing', 'wine', 'museums'],
    ['gaming', 'tech', 'comedy'],
    ['gardening', 'meditation', 'volunteering']
  ];

  return {
    id: `ai-${Math.random().toString(36).substr(2, 9)}`,
    display_name: names[Math.floor(Math.random() * names.length)],
    age: Math.floor(Math.random() * 15) + 25, // 25-40
    location: 'Your Area',
    bio: bios[Math.floor(Math.random() * bios.length)],
    interests: interests[Math.floor(Math.random() * interests.length)],
    photos: [],
    compatibility_with_you: Math.floor(Math.random() * 50) + 40, // 40-90%
    you_compatibility_with_them: Math.floor(Math.random() * 40) + 60, // 60-100%
    match_quality: getRandomMatchQuality(),
    is_ai_generated: true
  };
}

function getRandomMatchQuality(): 'high' | 'good' | 'potential' {
  const rand = Math.random();
  if (rand < 0.2) return 'high';
  if (rand < 0.6) return 'good';
  return 'potential';
}