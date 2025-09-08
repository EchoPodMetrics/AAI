import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => console.log(`[safety-reporting] ${step}`, details || "");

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

    const { 
      action, 
      reported_user_id, 
      report_type, 
      description, 
      evidence_urls = [],
      blocked_user_id,
      reason
    } = await req.json();

    log("Processing safety action", { action, user_id: user.id, reported_user_id });

    switch (action) {
      case "submit_report": {
        if (!reported_user_id || !report_type) {
          throw new Error("Reported user ID and report type are required");
        }

        // Validate report type
        const validReportTypes = [
          'harassment', 'inappropriate_content', 'fake_profile', 
          'spam', 'violence_threat', 'hate_speech', 'minor_safety', 
          'sexual_content', 'scam', 'other'
        ];

        if (!validReportTypes.includes(report_type)) {
          throw new Error("Invalid report type");
        }

        // Determine severity based on report type
        let severity = 'medium';
        if (['violence_threat', 'minor_safety', 'sexual_content'].includes(report_type)) {
          severity = 'high';
        } else if (['harassment', 'hate_speech'].includes(report_type)) {
          severity = 'high';
        } else if (['spam', 'fake_profile'].includes(report_type)) {
          severity = 'low';
        }

        // Create safety report
        const { data: report, error: reportError } = await supabase
          .from('safety_reports')
          .insert({
            reporter_id: user.id,
            reported_user_id,
            report_type,
            description: description || '',
            evidence_urls,
            severity,
            status: 'pending',
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (reportError) throw reportError;

        // Auto-block for high severity reports
        if (severity === 'high') {
          await supabase
            .from('blocked_users')
            .insert({
              blocker_id: user.id,
              blocked_user_id: reported_user_id,
              reason: `Auto-blocked due to ${report_type} report`,
              created_at: new Date().toISOString()
            });

          log("User auto-blocked due to high severity report", { reportId: report.id });
        }

        // Send notification to moderation team (in real app, this would trigger alerts)
        log("Safety report submitted", { 
          reportId: report.id, 
          severity, 
          reportType: report_type 
        });

        return new Response(JSON.stringify({
          success: true,
          report_id: report.id,
          status: 'submitted',
          severity,
          message: 'Report submitted successfully. We take safety seriously and will review this promptly.'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "block_user": {
        if (!blocked_user_id) throw new Error("Blocked user ID required");

        // Check if already blocked
        const { data: existing } = await supabase
          .from('blocked_users')
          .select('id')
          .eq('blocker_id', user.id)
          .eq('blocked_user_id', blocked_user_id)
          .single();

        if (existing) {
          return new Response(JSON.stringify({
            success: true,
            message: 'User is already blocked'
          }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        // Block the user
        const { error: blockError } = await supabase
          .from('blocked_users')
          .insert({
            blocker_id: user.id,
            blocked_user_id,
            reason: reason || 'Blocked by user',
            created_at: new Date().toISOString()
          });

        if (blockError) throw blockError;

        log("User blocked", { blockedUserId: blocked_user_id });

        return new Response(JSON.stringify({
          success: true,
          message: 'User has been blocked successfully'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "unblock_user": {
        if (!blocked_user_id) throw new Error("Blocked user ID required");

        const { error: unblockError } = await supabase
          .from('blocked_users')
          .delete()
          .eq('blocker_id', user.id)
          .eq('blocked_user_id', blocked_user_id);

        if (unblockError) throw unblockError;

        log("User unblocked", { unblockedUserId: blocked_user_id });

        return new Response(JSON.stringify({
          success: true,
          message: 'User has been unblocked successfully'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_blocked_users": {
        const { data: blockedUsers, error: blockedError } = await supabase
          .from('blocked_users')
          .select(`
            id,
            blocked_user_id,
            reason,
            created_at,
            profile:blocked_user_id(first_name, avatar_url)
          `)
          .eq('blocker_id', user.id)
          .order('created_at', { ascending: false });

        if (blockedError) throw blockedError;

        return new Response(JSON.stringify({
          blocked_users: blockedUsers || []
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_my_reports": {
        const { data: myReports, error: reportsError } = await supabase
          .from('safety_reports')
          .select(`
            id,
            report_type,
            description,
            status,
            severity,
            created_at,
            reported_user:reported_user_id(first_name)
          `)
          .eq('reporter_id', user.id)
          .order('created_at', { ascending: false });

        if (reportsError) throw reportsError;

        return new Response(JSON.stringify({
          reports: myReports || []
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_safety_stats": {
        // Get user's safety-related statistics
        const { data: reportStats } = await supabase
          .from('safety_reports')
          .select('status, severity')
          .eq('reporter_id', user.id);

        const { data: blockStats } = await supabase
          .from('blocked_users')
          .select('created_at')
          .eq('blocker_id', user.id);

        const totalReports = reportStats?.length || 0;
        const pendingReports = reportStats?.filter(r => r.status === 'pending').length || 0;
        const resolvedReports = reportStats?.filter(r => r.status === 'resolved').length || 0;
        const totalBlocked = blockStats?.length || 0;

        return new Response(JSON.stringify({
          safety_stats: {
            total_reports: totalReports,
            pending_reports: pendingReports,
            resolved_reports: resolvedReports,
            total_blocked_users: totalBlocked,
            account_standing: totalReports < 5 ? 'good' : totalReports < 10 ? 'fair' : 'review_needed'
          }
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_safety_tips": {
        const safetyTips = {
          general: [
            "Never share personal information like your address or financial details",
            "Meet in public places for first dates",
            "Let a friend know where you're going and who you're meeting",
            "Trust your instincts - if something feels wrong, it probably is",
            "Report any suspicious or inappropriate behavior immediately"
          ],
          online: [
            "Be cautious of users with limited photos or information",
            "Video call before meeting in person to verify identity",
            "Don't send money or gifts to people you haven't met",
            "Be wary of users who push for personal contact too quickly",
            "Use the app's messaging system until you feel comfortable"
          ],
          meeting: [
            "Choose busy, public locations for first meetings",
            "Drive yourself or arrange your own transportation",
            "Inform friends/family of your plans and check in with them",
            "Keep your phone charged and accessible",
            "Don't feel obligated to continue if you're uncomfortable"
          ]
        };

        return new Response(JSON.stringify({
          safety_tips: safetyTips
        }), {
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