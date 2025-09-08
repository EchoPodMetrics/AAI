import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;

    if (!user?.id) {
      throw new Error('User not authenticated');
    }

    // Get anonymous profiles using our secure function
    const { data: profiles, error } = await supabaseClient
      .rpc('get_candidate_profiles', { 
        _limit: 10, 
        _offset: 0 
      });

    if (error) {
      throw error;
    }

    // Calculate verification scores and prepare anonymous data
    const anonymousProfiles = await Promise.all(
      profiles.map(async (profile: any) => {
        // Get verification score
        const { data: verificationScore } = await supabaseClient
          .rpc('calculate_verification_score', { 
            target_user_id: profile.user_id 
          });

        // Check if can reveal verification details
        const { data: meetingCommitment } = await supabaseClient
          .from('meeting_commitments')
          .select('*')
          .eq('match_id', profile.user_id) // This would need proper match lookup
          .single();

        // Check if already revealed
        const { data: reveal } = await supabaseClient
          .from('verification_reveals')
          .select('*')
          .eq('requester_id', user.id)
          .eq('target_user_id', profile.user_id)
          .eq('payment_status', 'completed')
          .single();

        return {
          user_id: profile.user_id,
          age: profile.age,
          location: profile.location,
          bio: profile.bio,
          interests: profile.interests || [],
          mbti_type: profile.mbti_type,
          love_language: profile.love_language,
          education_level: profile.education_level,
          profession: profile.profession,
          height: profile.height,
          body_type: profile.body_type,
          verification_score: verificationScore || 0,
          can_reveal_verification: meetingCommitment?.both_committed_at != null,
          has_revealed_verification: reveal != null,
          is_committed_to_meet: meetingCommitment?.both_committed_at != null,
          // Hide personal info until commitment
          display_name: null,
          photos: null
        };
      })
    );

    return new Response(
      JSON.stringify({ 
        success: true, 
        profiles: anonymousProfiles 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in anonymous-matching:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});