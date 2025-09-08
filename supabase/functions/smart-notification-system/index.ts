import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => console.log(`[smart-notifications] ${step}`, details || "");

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

    const { action, notification_type, priority = "medium", data = {} } = await req.json();
    log("Processing notification", { action, user_id: user.id, type: notification_type });

    switch (action) {
      case "create_notification": {
        // Create notification based on type
        let title = "New Notification";
        let message = "";
        let category = "general";

        switch (notification_type) {
          case "new_match":
            title = "New Match! 💕";
            message = `You have a new match with ${data.match_name || 'someone special'}!`;
            category = "matches";
            priority = "high";
            break;
          
          case "new_message":
            title = "New Message 💌";
            message = `${data.sender_name || 'Your match'} sent you a message`;
            category = "messages";
            priority = "high";
            break;
          
          case "profile_view":
            title = "Profile View 👀";
            message = "Someone viewed your profile!";
            category = "profile";
            priority = "medium";
            break;
          
          case "daily_matches":
            title = "Daily Matches Ready! 🌟";
            message = `${data.match_count || 'New'} potential matches are waiting for you`;
            category = "matches";
            priority = "medium";
            break;
          
          case "subscription_expiring":
            title = "Subscription Expiring ⏰";
            message = "Your premium subscription expires in 3 days";
            category = "subscription";
            priority = "high";
            break;
          
          case "profile_incomplete":
            title = "Complete Your Profile ✨";
            message = "Add more photos and info to get better matches";
            category = "profile";
            priority = "low";
            break;
          
          default:
            title = data.title || "New Notification";
            message = data.message || "You have a new notification";
            category = data.category || "general";
        }

        // Store notification
        const { data: notification, error: notifError } = await supabase
          .from('notifications')
          .insert({
            user_id: user.id,
            title,
            message,
            category,
            priority,
            notification_type,
            data: data,
            is_read: false,
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (notifError) throw notifError;

        log("Notification created", { id: notification.id, type: notification_type });
        
        return new Response(JSON.stringify({ 
          success: true, 
          notification 
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_notifications": {
        const { limit = 20, unread_only = false, category } = data;
        
        let query = supabase
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(limit);

        if (unread_only) {
          query = query.eq('is_read', false);
        }
        
        if (category) {
          query = query.eq('category', category);
        }

        const { data: notifications, error: notifError } = await query;
        if (notifError) throw notifError;

        log("Retrieved notifications", { count: notifications?.length || 0 });
        
        return new Response(JSON.stringify({ 
          notifications: notifications || [] 
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "mark_as_read": {
        const { notification_ids = [] } = data;
        
        if (notification_ids.length === 0) {
          // Mark all as read
          const { error: updateError } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', user.id)
            .eq('is_read', false);
            
          if (updateError) throw updateError;
        } else {
          // Mark specific notifications as read
          const { error: updateError } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .in('id', notification_ids)
            .eq('user_id', user.id);
            
          if (updateError) throw updateError;
        }

        log("Marked notifications as read", { 
          count: notification_ids.length || 'all' 
        });
        
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_notification_stats": {
        // Get notification statistics
        const { data: stats, error: statsError } = await supabase
          .from('notifications')
          .select('category, is_read, priority, created_at')
          .eq('user_id', user.id)
          .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

        if (statsError) throw statsError;

        const totalCount = stats?.length || 0;
        const unreadCount = stats?.filter(n => !n.is_read).length || 0;
        const categoryStats = stats?.reduce((acc, notif) => {
          acc[notif.category] = (acc[notif.category] || 0) + 1;
          return acc;
        }, {} as Record<string, number>) || {};

        log("Retrieved notification stats", { total: totalCount, unread: unreadCount });
        
        return new Response(JSON.stringify({
          total_count: totalCount,
          unread_count: unreadCount,
          category_breakdown: categoryStats,
          weekly_total: totalCount
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "update_preferences": {
        const { preferences = {} } = data;
        
        // Update user notification preferences
        const { error: updateError } = await supabase
          .from('user_preferences')
          .upsert({
            user_id: user.id,
            notification_preferences: preferences,
            updated_at: new Date().toISOString()
          }, { onConflict: 'user_id' });

        if (updateError) throw updateError;

        log("Updated notification preferences", { user_id: user.id });
        
        return new Response(JSON.stringify({ success: true }), {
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