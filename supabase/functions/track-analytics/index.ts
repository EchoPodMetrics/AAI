import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AnalyticsEvent {
  eventName: string;
  eventData?: Record<string, any>;
  pagePath?: string;
  sessionId: string;
  userAgent?: string;
  deviceType?: string;
  browserName?: string;
  referrer?: string;
  utm?: {
    source?: string;
    medium?: string;
    campaign?: string;
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    let userId = null;

    // Try to get user ID if authenticated
    if (authHeader) {
      try {
        const token = authHeader.replace("Bearer ", "");
        const { data: userData } = await supabase.auth.getUser(token);
        userId = userData.user?.id || null;
      } catch (e) {
        // Continue without user ID for anonymous tracking
        console.log("Anonymous analytics tracking");
      }
    }

    const event: AnalyticsEvent = await req.json();
    
    // Get client IP (with privacy considerations)
    const forwardedFor = req.headers.get("x-forwarded-for");
    const clientIP = forwardedFor ? forwardedFor.split(',')[0] : 
                     req.headers.get("x-real-ip") || "0.0.0.0";

    // Track the analytics event
    const { error: analyticsError } = await supabase
      .from("analytics_events")
      .insert({
        user_id: userId,
        session_id: event.sessionId,
        event_name: event.eventName,
        event_data: event.eventData || {},
        page_path: event.pagePath,
        user_agent: event.userAgent,
        ip_address: clientIP,
        device_type: event.deviceType,
        browser_name: event.browserName,
        referrer: event.referrer,
        utm_source: event.utm?.source,
        utm_medium: event.utm?.medium,
        utm_campaign: event.utm?.campaign,
      });

    if (analyticsError) {
      console.error("Analytics tracking error:", analyticsError);
      throw analyticsError;
    }

    // Update session metrics if session exists
    if (event.sessionId) {
      const { error: sessionError } = await supabase
        .from("user_sessions")
        .upsert({
          user_id: userId,
          session_id: event.sessionId,
          page_views: 1,
          events_count: 1,
          device_type: event.deviceType,
          browser_name: event.browserName,
          referrer: event.referrer,
          utm_source: event.utm?.source,
          utm_medium: event.utm?.medium,
          utm_campaign: event.utm?.campaign,
        }, {
          onConflict: 'session_id',
          ignoreDuplicates: false
        });

      if (sessionError) {
        console.error("Session update error:", sessionError);
      }
    }

    // Track feature usage for specific events
    if (userId && event.eventName.startsWith('feature_')) {
      const featureName = event.eventName.replace('feature_', '');
      const timeSpent = event.eventData?.timeSpent || '0 seconds';
      const success = event.eventData?.success !== false;

      const { error: featureError } = await supabase.rpc('track_feature_usage', {
        p_user_id: userId,
        p_feature_name: featureName,
        p_time_spent: timeSpent,
        p_success: success
      });

      if (featureError) {
        console.error("Feature tracking error:", featureError);
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Analytics function error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});