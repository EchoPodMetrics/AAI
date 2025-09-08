import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface DataExportRequest {
  exportType: 'full_export' | 'profile_only' | 'messages_only' | 'analytics_only';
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
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(userError.message);
    const user = userData.user;
    if (!user?.id) throw new Error("User not authenticated");

    const { exportType }: DataExportRequest = await req.json();

    // Create data export request
    const { data: exportRequest, error: requestError } = await supabase
      .from("data_exports")
      .insert({
        user_id: user.id,
        export_type: exportType,
        status: 'generating',
      })
      .select()
      .single();

    if (requestError) throw requestError;

    // Generate the data export based on type
    let exportData: any = {};

    try {
      switch (exportType) {
        case 'full_export':
          // Get all user data
          const [profiles, consents, sessions, analytics, errors] = await Promise.all([
            supabase.from("profiles").select("*").eq("user_id", user.id),
            supabase.from("user_consents").select("*").eq("user_id", user.id),
            supabase.from("user_sessions").select("*").eq("user_id", user.id),
            supabase.from("analytics_events").select("*").eq("user_id", user.id),
            supabase.from("error_logs").select("*").eq("user_id", user.id),
          ]);

          exportData = {
            user_info: { id: user.id, email: user.email },
            profile: profiles.data?.[0] || null,
            consents: consents.data || [],
            sessions: sessions.data || [],
            analytics: analytics.data || [],
            errors: errors.data || [],
            export_metadata: {
              generated_at: new Date().toISOString(),
              export_type: exportType,
              data_retention_info: "Data is retained according to our privacy policy",
            }
          };
          break;

        case 'profile_only':
          const { data: profileData } = await supabase
            .from("profiles")
            .select("*")
            .eq("user_id", user.id)
            .single();

          exportData = {
            user_info: { id: user.id, email: user.email },
            profile: profileData,
            export_metadata: {
              generated_at: new Date().toISOString(),
              export_type: exportType,
            }
          };
          break;

        case 'analytics_only':
          const { data: analyticsData } = await supabase
            .from("analytics_events")
            .select("*")
            .eq("user_id", user.id);

          exportData = {
            user_info: { id: user.id, email: user.email },
            analytics: analyticsData || [],
            export_metadata: {
              generated_at: new Date().toISOString(),
              export_type: exportType,
            }
          };
          break;

        default:
          throw new Error("Invalid export type");
      }

      // Convert to JSON and calculate size
      const jsonData = JSON.stringify(exportData, null, 2);
      const fileSize = new TextEncoder().encode(jsonData).length;

      // In a real implementation, you would:
      // 1. Upload the JSON to Supabase Storage
      // 2. Generate a signed URL with expiration
      // 3. Store the URL in the database

      // For this demo, we'll create a data URL
      const dataUrl = `data:application/json;charset=utf-8,${encodeURIComponent(jsonData)}`;
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Expires in 7 days

      // Update export record
      const { error: updateError } = await supabase
        .from("data_exports")
        .update({
          status: 'ready',
          generated_at: new Date().toISOString(),
          download_url: dataUrl,
          expires_at: expiresAt.toISOString(),
          file_size_bytes: fileSize,
        })
        .eq("id", exportRequest.id);

      if (updateError) throw updateError;

      // Log audit trail
      await supabase.from("audit_logs").insert({
        user_id: user.id,
        action_type: 'data_export',
        table_name: 'data_exports',
        record_id: exportRequest.id,
        new_values: { export_type: exportType, status: 'ready' },
        ip_address: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip"),
        user_agent: req.headers.get("user-agent"),
      });

      return new Response(JSON.stringify({
        success: true,
        exportId: exportRequest.id,
        downloadUrl: dataUrl,
        expiresAt: expiresAt.toISOString(),
        fileSizeBytes: fileSize,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });

    } catch (exportError) {
      // Update export status to failed
      await supabase
        .from("data_exports")
        .update({ status: 'failed' })
        .eq("id", exportRequest.id);

      throw exportError;
    }

  } catch (error) {
    console.error("Data export error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});