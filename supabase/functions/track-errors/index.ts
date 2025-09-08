import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ErrorReport {
  errorType: string;
  errorMessage: string;
  errorStack?: string;
  pagePath?: string;
  componentName?: string;
  functionName?: string;
  lineNumber?: number;
  severity: 'critical' | 'error' | 'warning' | 'info';
  sessionId?: string;
  userAgent?: string;
  additionalData?: Record<string, any>;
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
        // Continue without user ID for anonymous error tracking
        console.log("Anonymous error tracking");
      }
    }

    const errorReport: ErrorReport = await req.json();
    
    // Log error to Supabase
    const { error: logError } = await supabase
      .from("error_logs")
      .insert({
        user_id: userId,
        session_id: errorReport.sessionId,
        error_type: errorReport.errorType,
        error_message: errorReport.errorMessage,
        error_stack: errorReport.errorStack,
        page_path: errorReport.pagePath,
        user_agent: errorReport.userAgent,
        component_name: errorReport.componentName,
        function_name: errorReport.functionName,
        line_number: errorReport.lineNumber,
        severity: errorReport.severity,
      });

    if (logError) {
      console.error("Error logging failed:", logError);
      throw logError;
    }

    // For critical errors, potentially trigger alerts
    if (errorReport.severity === 'critical') {
      console.error("🚨 CRITICAL ERROR DETECTED:", {
        user: userId,
        error: errorReport.errorMessage,
        page: errorReport.pagePath,
        component: errorReport.componentName
      });
      
      // In production, you could trigger alerts here
      // e.g., send to Slack, email, or monitoring service
    }

    // Log to server console for immediate visibility
    console.log(`[${errorReport.severity.toUpperCase()}] ${errorReport.errorType}: ${errorReport.errorMessage}`, {
      user: userId,
      page: errorReport.pagePath,
      component: errorReport.componentName,
      stack: errorReport.errorStack?.split('\n')[0] // First line of stack trace
    });

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Error reporting function failed:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});