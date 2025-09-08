import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface DeletionRequest {
  requestType: 'full_deletion' | 'partial_deletion' | 'anonymization';
  confirmationToken?: string;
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

    const { requestType, confirmationToken }: DeletionRequest = await req.json();

    if (confirmationToken) {
      // Process confirmed deletion request
      const { data: deletionRequest } = await supabase
        .from("data_deletion_requests")
        .select("*")
        .eq("user_id", user.id)
        .eq("deletion_confirmation_token", confirmationToken)
        .eq("status", "pending")
        .single();

      if (!deletionRequest) {
        throw new Error("Invalid or expired confirmation token");
      }

      // Update request status
      await supabase
        .from("data_deletion_requests")
        .update({
          status: 'processing',
          processed_at: new Date().toISOString(),
        })
        .eq("id", deletionRequest.id);

      // Perform the actual deletion based on request type
      try {
        switch (deletionRequest.request_type) {
          case 'full_deletion':
            // Delete all user data across tables
            await Promise.all([
              supabase.from("profiles").delete().eq("user_id", user.id),
              supabase.from("user_consents").delete().eq("user_id", user.id),
              supabase.from("privacy_settings").delete().eq("user_id", user.id),
              supabase.from("analytics_events").delete().eq("user_id", user.id),
              supabase.from("error_logs").delete().eq("user_id", user.id),
              supabase.from("user_sessions").delete().eq("user_id", user.id),
              supabase.from("feature_usage").delete().eq("user_id", user.id),
              supabase.from("data_exports").delete().eq("user_id", user.id),
            ]);

            // Delete the user account itself
            const { error: deleteUserError } = await supabase.auth.admin.deleteUser(user.id);
            if (deleteUserError) throw deleteUserError;
            break;

          case 'anonymization':
            // Anonymize instead of delete
            await Promise.all([
              supabase.from("profiles").update({
                display_name: "Anonymous User",
                bio: null,
                photos: [],
                location: null,
              }).eq("user_id", user.id),
              supabase.from("analytics_events").update({
                user_id: null
              }).eq("user_id", user.id),
              supabase.from("error_logs").update({
                user_id: null
              }).eq("user_id", user.id),
            ]);
            break;

          case 'partial_deletion':
            // Delete only non-essential data
            await Promise.all([
              supabase.from("analytics_events").delete().eq("user_id", user.id),
              supabase.from("error_logs").delete().eq("user_id", user.id),
              supabase.from("user_sessions").delete().eq("user_id", user.id),
            ]);
            break;
        }

        // Mark deletion as completed
        await supabase
          .from("data_deletion_requests")
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
          })
          .eq("id", deletionRequest.id);

        // Log audit trail (if user still exists)
        if (deletionRequest.request_type !== 'full_deletion') {
          await supabase.from("audit_logs").insert({
            user_id: user.id,
            action_type: 'data_deletion',
            table_name: 'data_deletion_requests',
            record_id: deletionRequest.id,
            new_values: { request_type: deletionRequest.request_type, status: 'completed' },
            ip_address: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip"),
            user_agent: req.headers.get("user-agent"),
          });
        }

        return new Response(JSON.stringify({
          success: true,
          message: "Data deletion completed successfully",
          requestType: deletionRequest.request_type,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });

      } catch (deletionError) {
        // Mark deletion as failed
        await supabase
          .from("data_deletion_requests")
          .update({
            status: 'failed',
            notes: deletionError.message,
          })
          .eq("id", deletionRequest.id);

        throw deletionError;
      }

    } else {
      // Create new deletion request
      const confirmationToken = `del_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const { data: deletionRequest, error: requestError } = await supabase
        .from("data_deletion_requests")
        .insert({
          user_id: user.id,
          request_type: requestType,
          deletion_confirmation_token: confirmationToken,
        })
        .select()
        .single();

      if (requestError) throw requestError;

      // Log audit trail
      await supabase.from("audit_logs").insert({
        user_id: user.id,
        action_type: 'data_deletion',
        table_name: 'data_deletion_requests',
        record_id: deletionRequest.id,
        new_values: { request_type: requestType, status: 'pending' },
        ip_address: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip"),
        user_agent: req.headers.get("user-agent"),
      });

      // In production, you would send an email with the confirmation token
      // For now, return it in the response for testing
      return new Response(JSON.stringify({
        success: true,
        message: "Deletion request created. Please confirm via email.",
        requestId: deletionRequest.id,
        confirmationToken, // Remove this in production
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

  } catch (error) {
    console.error("Data deletion error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});