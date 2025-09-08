import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface NotificationRequest {
  user_id?: string;
  period?: string;
  action?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { user_id, period = 'today', action }: NotificationRequest = await req.json();

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user from JWT if not provided
    let targetUserId = user_id;
    if (!targetUserId) {
      const authHeader = req.headers.get('Authorization')!;
      const token = authHeader.replace('Bearer ', '');
      const { data: { user }, error: authError } = await supabase.auth.getUser(token);

      if (authError || !user) {
        throw new Error('Authentication required');
      }
      targetUserId = user.id;
    }

    // Calculate date range
    const now = new Date();
    let startDate: Date;
    let endDate = now;

    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }

    // Get notification statistics
    const stats = await getNotificationStats(supabase, targetUserId, startDate, endDate);

    return new Response(
      JSON.stringify({ 
        success: true, 
        stats,
        period,
        date_range: {
          start: startDate.toISOString(),
          end: endDate.toISOString()
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Notification analytics error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Analytics processing failed' 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function getNotificationStats(supabase: any, userId: string, startDate: Date, endDate: Date) {
  try {
    // Get all notifications in the period
    const { data: notifications, error: notifError } = await supabase
      .from('notifications')
      .select('type, created_at')
      .eq('user_id', userId)
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    if (notifError) throw notifError;

    // Count by type
    const counts = {
      total_today: notifications.length,
      matches_today: 0,
      likes_today: 0,
      messages_today: 0,
      views_today: 0,
      engagement_score: 0,
      trending_up: false
    };

    notifications.forEach((notif: any) => {
      switch (notif.type) {
        case 'new_match':
          counts.matches_today++;
          break;
        case 'new_like':
        case 'like_received':
          counts.likes_today++;
          break;
        case 'new_message':
          counts.messages_today++;
          break;
        case 'profile_view':
          counts.views_today++;
          break;
      }
    });

    // Calculate engagement score (weighted by activity type)
    counts.engagement_score = (
      counts.matches_today * 10 +
      counts.likes_today * 3 +
      counts.messages_today * 5 +
      counts.views_today * 1
    );

    // Check if trending up (compare with previous period)
    const previousPeriodStart = new Date(startDate.getTime() - (endDate.getTime() - startDate.getTime()));
    const { data: previousNotifications, error: prevError } = await supabase
      .from('notifications')
      .select('type')
      .eq('user_id', userId)
      .gte('created_at', previousPeriodStart.toISOString())
      .lt('created_at', startDate.toISOString());

    if (!prevError && previousNotifications) {
      const previousTotal = previousNotifications.length;
      counts.trending_up = counts.total_today > previousTotal;
    }

    return counts;
  } catch (error) {
    console.error('Error calculating notification stats:', error);
    return {
      total_today: 0,
      matches_today: 0,
      likes_today: 0,
      messages_today: 0,
      views_today: 0,
      engagement_score: 0,
      trending_up: false
    };
  }
}