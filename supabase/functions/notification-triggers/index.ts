import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface NotificationTriggerRequest {
  userId: string;
  triggerType: 'new_match' | 'new_message' | 'profile_view' | 'like_received' | 'daily_summary' | 're_engagement';
  context?: {
    fromUserId?: string;
    matchId?: string;
    conversationId?: string;
    messagePreview?: string;
    likeCount?: number;
    viewCount?: number;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { userId, triggerType, context } = await req.json() as NotificationTriggerRequest;

    console.log(`Processing notification trigger: ${triggerType} for user ${userId}`);

    // Get user's notification preferences
    const { data: userPrefs } = await supabase
      .from('user_concierge_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    // Check if user has notifications enabled for this type
    const notificationSettings = userPrefs?.privacy_level || 'standard';
    if (notificationSettings === 'minimal' && !['new_match', 'new_message'].includes(triggerType)) {
      console.log('Notification skipped due to user preferences');
      return new Response(JSON.stringify({ success: true, skipped: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    let notification;

    switch (triggerType) {
      case 'new_match':
        notification = await createMatchNotification(userId, context, supabase);
        break;
      case 'new_message':
        notification = await createMessageNotification(userId, context, supabase);
        break;
      case 'profile_view':
        notification = await createProfileViewNotification(userId, context, supabase);
        break;
      case 'like_received':
        notification = await createLikeNotification(userId, context, supabase);
        break;
      case 'daily_summary':
        notification = await createDailySummaryNotification(userId, context, supabase);
        break;
      case 're_engagement':
        notification = await createReEngagementNotification(userId, context, supabase);
        break;
      default:
        throw new Error(`Unknown trigger type: ${triggerType}`);
    }

    // Insert the notification
    const { data: savedNotification, error } = await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single();

    if (error) throw error;

    // Log the notification trigger
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userId,
        action: `notification_triggered_${triggerType}`,
        details: {
          notification_id: savedNotification.id,
          trigger_type: triggerType,
          context,
          timestamp: new Date().toISOString()
        }
      });

    // If it's a high-priority notification, trigger immediate delivery
    const highPriorityTypes = ['new_match', 'new_message'];
    if (highPriorityTypes.includes(triggerType)) {
      // Here you would integrate with push notification services
      // For now, we'll just log it
      console.log(`High priority notification sent: ${savedNotification.title}`);
    }

    return new Response(
      JSON.stringify({
        success: true,
        notification: savedNotification,
        priority: highPriorityTypes.includes(triggerType) ? 'high' : 'normal'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in notification trigger:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

async function createMatchNotification(userId: string, context: any, supabase: any) {
  // Get match details
  const { data: match } = context?.matchId ? await supabase
    .from('matches')
    .select(`
      *,
      user1:profiles!matches_user1_id_fkey(display_name, photos),
      user2:profiles!matches_user2_id_fkey(display_name, photos)
    `)
    .eq('id', context.matchId)
    .single() : { data: null };

  const otherUser = match?.user1_id === userId ? match.user2 : match.user1;
  const matchName = otherUser?.display_name || 'Someone special';

  return {
    user_id: userId,
    type: 'new_match',
    title: '🎉 New Match!',
    message: `You matched with ${matchName}! Start a conversation now.`,
    action_text: 'Say Hello',
    action_url: `/messages/${context?.conversationId || ''}`,
    related_user_id: context?.fromUserId,
    related_match_id: context?.matchId
  };
}

async function createMessageNotification(userId: string, context: any, supabase: any) {
  // Get sender details
  const { data: sender } = context?.fromUserId ? await supabase
    .from('profiles')
    .select('display_name, photos')
    .eq('user_id', context.fromUserId)
    .single() : { data: null };

  const senderName = sender?.display_name || 'Someone';
  const messagePreview = context?.messagePreview || 'sent you a message';

  return {
    user_id: userId,
    type: 'new_message',
    title: `💌 Message from ${senderName}`,
    message: messagePreview.length > 100 ? messagePreview.substring(0, 100) + '...' : messagePreview,
    action_text: 'Reply',
    action_url: `/messages/${context?.conversationId || ''}`,
    related_user_id: context?.fromUserId,
    related_conversation_id: context?.conversationId
  };
}

async function createProfileViewNotification(userId: string, context: any, supabase: any) {
  const viewCount = context?.viewCount || 1;
  
  return {
    user_id: userId,
    type: 'profile_view',
    title: '👀 Profile Views',
    message: `${viewCount} ${viewCount === 1 ? 'person has' : 'people have'} viewed your profile recently`,
    action_text: 'View Insights',
    action_url: '/profile-assistance',
    related_user_id: context?.fromUserId
  };
}

async function createLikeNotification(userId: string, context: any, supabase: any) {
  // Get liker details
  const { data: liker } = context?.fromUserId ? await supabase
    .from('profiles')
    .select('display_name, photos')
    .eq('user_id', context.fromUserId)
    .single() : { data: null };

  const likerName = liker?.display_name || 'Someone';
  const likeCount = context?.likeCount || 1;

  return {
    user_id: userId,
    type: 'like_received',
    title: '❤️ New Like!',
    message: likeCount === 1 
      ? `${likerName} liked your profile` 
      : `${likerName} and ${likeCount - 1} others liked your profile`,
    action_text: 'See Likes',
    action_url: '/matches',
    related_user_id: context?.fromUserId
  };
}

async function createDailySummaryNotification(userId: string, context: any, supabase: any) {
  // Get daily stats
  const today = new Date().toISOString().split('T')[0];
  
  const { count: newViews } = await supabase
    .from('user_interactions')
    .select('*', { count: 'exact', head: true })
    .eq('target_user_id', userId)
    .eq('interaction_type', 'view')
    .gte('created_at', today);

  const { count: newLikes } = await supabase
    .from('user_interactions')
    .select('*', { count: 'exact', head: true })
    .eq('target_user_id', userId)
    .eq('interaction_type', 'like')
    .gte('created_at', today);

  let message = 'Here\'s your daily summary: ';
  if (newViews && newLikes) {
    message += `${newViews} profile views and ${newLikes} new likes!`;
  } else if (newViews) {
    message += `${newViews} profile views today!`;
  } else if (newLikes) {
    message += `${newLikes} new likes today!`;
  } else {
    message = 'Keep being amazing! Your perfect match is out there.';
  }

  return {
    user_id: userId,
    type: 'daily_summary',
    title: '📊 Daily Update',
    message,
    action_text: 'See Activity',
    action_url: '/matches'
  };
}

async function createReEngagementNotification(userId: string, context: any, supabase: any) {
  // Get user's last activity
  const { data: lastActivity } = await supabase
    .from('concierge_activity_log')
    .select('created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  const daysSinceActivity = lastActivity 
    ? Math.floor((Date.now() - new Date(lastActivity.created_at).getTime()) / (1000 * 60 * 60 * 24))
    : 7;

  let message = 'We miss you! ';
  if (daysSinceActivity > 7) {
    message += 'New matches are waiting for you.';
  } else {
    message += 'Someone special might be looking for you right now.';
  }

  return {
    user_id: userId,
    type: 're_engagement',
    title: '💕 Welcome Back!',
    message,
    action_text: 'Discover Matches',
    action_url: '/matches'
  };
}