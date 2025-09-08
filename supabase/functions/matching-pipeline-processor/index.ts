import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Matching pipeline processor starting...');

    // Process matching queue items
    const { data: queueItems } = await supabase
      .from('matching_queue')
      .select('*')
      .eq('status', 'pending')
      .lte('scheduled_for', new Date().toISOString())
      .order('priority')
      .order('created_at')
      .limit(10);

    if (!queueItems || queueItems.length === 0) {
      console.log('No pending queue items found');
      return new Response(
        JSON.stringify({ 
          success: true, 
          processed: 0,
          message: 'No pending matching tasks'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Processing ${queueItems.length} queue items`);

    const results = [];

    for (const item of queueItems) {
      try {
        // Mark as processing
        await supabase
          .from('matching_queue')
          .update({ 
            status: 'processing', 
            last_attempt: new Date().toISOString(),
            attempts: (item.attempts || 0) + 1
          })
          .eq('id', item.id);

        let result;
        switch (item.queue_type) {
          case 'daily_refresh':
            result = await processDailyRefresh(item, supabase);
            break;
          case 'premium_search':
            result = await processPremiumSearch(item, supabase);
            break;
          case 'instant_match':
            result = await processInstantMatch(item, supabase);
            break;
          case 'background_analysis':
            result = await processBackgroundAnalysis(item, supabase);
            break;
          default:
            throw new Error(`Unknown queue type: ${item.queue_type}`);
        }

        // Mark as completed
        await supabase
          .from('matching_queue')
          .update({ 
            status: 'completed', 
            completed_at: new Date().toISOString()
          })
          .eq('id', item.id);

        results.push({ id: item.id, success: true, result });

      } catch (error) {
        console.error(`Error processing queue item ${item.id}:`, error);

        // Mark as failed or retry
        const shouldRetry = (item.attempts || 0) < 3;
        const nextScheduled = shouldRetry 
          ? new Date(Date.now() + Math.pow(2, item.attempts) * 60000) // Exponential backoff
          : null;

        await supabase
          .from('matching_queue')
          .update({ 
            status: shouldRetry ? 'pending' : 'failed',
            error_message: error.message,
            scheduled_for: nextScheduled?.toISOString() || null
          })
          .eq('id', item.id);

        results.push({ id: item.id, success: false, error: error.message });
      }
    }

    console.log(`Matching pipeline completed: ${results.length} items processed`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: results.length,
        results
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in matching pipeline processor:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    );
  }
});

async function processDailyRefresh(item: any, supabase: any) {
  console.log(`Processing daily refresh for user ${item.user_id}`);

  // Get user's allocation for today
  const { data: allocation } = await supabase
    .rpc('get_daily_match_allocation', { target_user_id: item.user_id });

  if (!allocation || allocation.length === 0) {
    throw new Error('Could not get user allocation');
  }

  const userAllocation = allocation[0];
  
  // Call AI matching engine to generate fresh candidates
  const { data: aiMatches, error } = await supabase.functions.invoke('ai-matching-engine', {
    body: { 
      maxCandidates: userAllocation.remaining_allocations,
      useAI: userAllocation.subscription_tier.includes('Platinum') || userAllocation.subscription_tier.includes('Elite')
    }
  });

  if (error) throw error;

  // Store the candidate pool
  const poolData = {
    user_id: item.user_id,
    pool_type: 'daily',
    candidates: JSON.stringify(aiMatches.matches || []),
    generated_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
    pool_size: aiMatches.matches?.length || 0
  };

  // Remove old daily pools for this user
  await supabase
    .from('candidate_pools')
    .delete()
    .eq('user_id', item.user_id)
    .eq('pool_type', 'daily');

  // Insert new pool
  await supabase
    .from('candidate_pools')
    .insert(poolData);

  return { 
    candidatesGenerated: aiMatches.matches?.length || 0,
    poolType: 'daily',
    subscriptionTier: userAllocation.subscription_tier
  };
}

async function processPremiumSearch(item: any, supabase: any) {
  console.log(`Processing premium search for user ${item.user_id}`);

  const parameters = item.parameters || {};
  
  // Call AI matching engine with premium settings
  const { data: aiMatches, error } = await supabase.functions.invoke('ai-matching-engine', {
    body: { 
      maxCandidates: parameters.maxCandidates || 20,
      useAI: true,
      premiumMode: true
    }
  });

  if (error) throw error;

  // Store premium candidate pool
  const poolData = {
    user_id: item.user_id,
    pool_type: 'premium',
    candidates: JSON.stringify(aiMatches.matches || []),
    generated_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    pool_size: aiMatches.matches?.length || 0
  };

  await supabase
    .from('candidate_pools')
    .insert(poolData);

  return { 
    candidatesGenerated: aiMatches.matches?.length || 0,
    poolType: 'premium'
  };
}

async function processInstantMatch(item: any, supabase: any) {
  console.log(`Processing instant match for user ${item.user_id}`);

  const parameters = item.parameters || {};
  const targetUserId = parameters.targetUserId;

  if (!targetUserId) {
    throw new Error('Target user ID required for instant match');
  }

  // Check if both users have liked each other
  const { data: userLike } = await supabase
    .from('user_interactions')
    .select('*')
    .eq('user_id', item.user_id)
    .eq('target_user_id', targetUserId)
    .eq('interaction_type', 'like')
    .single();

  const { data: targetLike } = await supabase
    .from('user_interactions')
    .select('*')
    .eq('user_id', targetUserId)
    .eq('target_user_id', item.user_id)
    .eq('interaction_type', 'like')
    .single();

  if (userLike && targetLike) {
    // Create a match!
    const user1Id = item.user_id < targetUserId ? item.user_id : targetUserId;
    const user2Id = item.user_id < targetUserId ? targetUserId : item.user_id;

    // Calculate compatibility score
    const { data: user1Profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user1Id)
      .single();

    const { data: user2Profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user2Id)
      .single();

    // Simple compatibility calculation (can be enhanced)
    const compatibilityScore = calculateSimpleCompatibility(user1Profile, user2Profile);

    // Generate conversation starter
    const conversationStarter = generateSimpleConversationStarter(user1Profile, user2Profile);

    const matchData = {
      user1_id: user1Id,
      user2_id: user2Id,
      compatibility_score: compatibilityScore,
      conversation_starter: conversationStarter,
      match_quality: 'standard',
      matching_factors: JSON.stringify({
        mutualLike: true,
        instantMatch: true,
        timestamp: new Date().toISOString()
      })
    };

    await supabase
      .from('matches')
      .insert(matchData);

    // Log the match creation
    await supabase
      .from('concierge_activity_log')
      .insert([
        {
          user_id: user1Id,
          action: 'match_created',
          details: { matched_with: user2Id, match_type: 'instant' }
        },
        {
          user_id: user2Id,
          action: 'match_created',
          details: { matched_with: user1Id, match_type: 'instant' }
        }
      ]);

    return { 
      matchCreated: true,
      user1Id,
      user2Id,
      compatibilityScore
    };
  }

  return { matchCreated: false, reason: 'No mutual like found' };
}

async function processBackgroundAnalysis(item: any, supabase: any) {
  console.log(`Processing background analysis for user ${item.user_id}`);

  const parameters = item.parameters || {};
  
  // Update user's last active timestamp
  await supabase
    .from('profiles')
    .update({ last_active: new Date().toISOString() })
    .eq('user_id', item.user_id);

  // Calculate and update profile completion score
  const { data: profileData } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', item.user_id)
    .single();

  if (profileData) {
    // Trigger the profile completion score calculation
    await supabase
      .from('profiles')
      .update({ updated_at: new Date().toISOString() })
      .eq('user_id', item.user_id);
  }

  // Schedule daily refresh if user is active
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0); // 9 AM next day

  await supabase
    .from('matching_queue')
    .insert({
      user_id: item.user_id,
      queue_type: 'daily_refresh',
      priority: 5,
      scheduled_for: tomorrow.toISOString(),
      parameters: JSON.stringify({ automated: true })
    });

  return { 
    profileUpdated: true,
    nextRefreshScheduled: tomorrow.toISOString()
  };
}

function calculateSimpleCompatibility(profile1: any, profile2: any): number {
  let score = 0.5; // Base score

  // Age compatibility
  if (profile1.age && profile2.age) {
    const ageDiff = Math.abs(profile1.age - profile2.age);
    score += ageDiff <= 5 ? 0.2 : ageDiff <= 10 ? 0.1 : 0;
  }

  // Interest overlap
  if (profile1.interests && profile2.interests) {
    const commonInterests = profile1.interests.filter((interest: string) => 
      profile2.interests.includes(interest)
    );
    score += Math.min(0.3, commonInterests.length * 0.1);
  }

  return Math.min(1.0, score);
}

function generateSimpleConversationStarter(profile1: any, profile2: any): string {
  const starters = [
    "I noticed we have some similar interests! What's been keeping you busy lately?",
    "Great match! What's the most interesting thing that's happened to you this week?",
    "I'd love to get to know you better. What's something you're passionate about?",
    "Nice to match with you! Do you have any fun plans for the weekend?"
  ];

  return starters[Math.floor(Math.random() * starters.length)];
}