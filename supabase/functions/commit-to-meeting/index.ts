import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CommitmentRequest {
  matchId: string;
  meetingDate: string;
  stdWaiver: boolean;
}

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

    const { matchId, meetingDate, stdWaiver }: CommitmentRequest = await req.json();

    // Get the match to determine which user is committing
    const { data: match, error: matchError } = await supabaseClient
      .from('matches')
      .select('*')
      .eq('id', matchId)
      .single();

    if (matchError || !match) {
      throw new Error('Match not found');
    }

    const isUser1 = match.user1_id === user.id;
    const isUser2 = match.user2_id === user.id;

    if (!isUser1 && !isUser2) {
      throw new Error('Not authorized for this match');
    }

    // Get or create meeting commitment
    let { data: commitment, error: commitmentError } = await supabaseClient
      .from('meeting_commitments')
      .select('*')
      .eq('match_id', matchId)
      .single();

    if (commitmentError && commitmentError.code !== 'PGRST116') {
      throw commitmentError;
    }

    if (!commitment) {
      // Create new commitment
      const { data: newCommitment, error: createError } = await supabaseClient
        .from('meeting_commitments')
        .insert({
          match_id: matchId,
          user1_committed: isUser1,
          user2_committed: isUser2,
          meeting_scheduled_for: meetingDate,
          std_waiver_user1: isUser1 ? stdWaiver : false,
          std_waiver_user2: isUser2 ? stdWaiver : false,
        })
        .select()
        .single();

      if (createError) throw createError;
      commitment = newCommitment;
    } else {
      // Update existing commitment
      const updateData: any = {
        meeting_scheduled_for: meetingDate,
      };

      if (isUser1) {
        updateData.user1_committed = true;
        updateData.std_waiver_user1 = stdWaiver;
      } else {
        updateData.user2_committed = true;
        updateData.std_waiver_user2 = stdWaiver;
      }

      const { data: updatedCommitment, error: updateError } = await supabaseClient
        .from('meeting_commitments')
        .update(updateData)
        .eq('match_id', matchId)
        .select()
        .single();

      if (updateError) throw updateError;
      commitment = updatedCommitment;
    }

    // Check if both users are now committed
    const bothCommitted = commitment.user1_committed && commitment.user2_committed;

    if (bothCommitted && !commitment.both_committed_at) {
      // Mark as both committed
      await supabaseClient
        .from('meeting_commitments')
        .update({ both_committed_at: new Date().toISOString() })
        .eq('match_id', matchId);

      // Send notifications to both users
      await supabaseClient.functions.invoke('notification-triggers', {
        body: {
          userId: match.user1_id,
          triggerType: 'meeting_commitment',
          context: { 
            matchId: matchId,
            meetingDate: meetingDate,
            partnerUserId: match.user2_id
          }
        }
      });

      await supabaseClient.functions.invoke('notification-triggers', {
        body: {
          userId: match.user2_id,
          triggerType: 'meeting_commitment',
          context: { 
            matchId: matchId,
            meetingDate: meetingDate,
            partnerUserId: match.user1_id
          }
        }
      });
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        bothCommitted,
        commitment
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in commit-to-meeting:', error);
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