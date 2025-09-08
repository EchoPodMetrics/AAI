import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => console.log(`[video-call-manager] ${step}`, details || "");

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

    const { action, receiver_id, call_id, call_type = "video" } = await req.json();
    log("Processing video call action", { action, user_id: user.id, receiver_id, call_id });

    switch (action) {
      case "initiate_call": {
        if (!receiver_id) throw new Error("Receiver ID required");

        // Check if users have matched (basic validation)
        const { data: match, error: matchError } = await supabase
          .from('matches')
          .select('*')
          .or(`and(user_id.eq.${user.id},matched_user_id.eq.${receiver_id}),and(user_id.eq.${receiver_id},matched_user_id.eq.${user.id})`)
          .eq('status', 'mutual')
          .single();

        if (matchError || !match) {
          throw new Error("You can only call users you've matched with");
        }

        // Generate room ID
        const roomId = `call-${user.id}-${receiver_id}-${Date.now()}`;

        // Create call record
        const { data: callRecord, error: callError } = await supabase
          .from('video_calls')
          .insert({
            caller_id: user.id,
            receiver_id,
            call_status: 'pending',
            call_type,
            room_id: roomId,
            created_at: new Date().toISOString()
          })
          .select()
          .single();

        if (callError) throw callError;

        // Send notification to receiver
        await supabase.functions.invoke('smart-notification-system', {
          body: {
            action: 'create_notification',
            notification_type: 'incoming_call',
            data: {
              caller_id: user.id,
              call_id: callRecord.id,
              call_type,
              room_id: roomId
            }
          },
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        log("Call initiated", { callId: callRecord.id, roomId });

        return new Response(JSON.stringify({
          success: true,
          call_id: callRecord.id,
          room_id: roomId,
          status: 'pending'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "answer_call": {
        if (!call_id) throw new Error("Call ID required");

        // Verify user is the receiver
        const { data: call, error: callError } = await supabase
          .from('video_calls')
          .select('*')
          .eq('id', call_id)
          .eq('receiver_id', user.id)
          .single();

        if (callError || !call) {
          throw new Error("Call not found or not authorized");
        }

        if (call.call_status !== 'pending') {
          throw new Error("Call is no longer available");
        }

        // Update call status
        const { error: updateError } = await supabase
          .from('video_calls')
          .update({
            call_status: 'active',
            started_at: new Date().toISOString()
          })
          .eq('id', call_id);

        if (updateError) throw updateError;

        log("Call answered", { callId: call_id });

        return new Response(JSON.stringify({
          success: true,
          room_id: call.room_id,
          status: 'active'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "reject_call": {
        if (!call_id) throw new Error("Call ID required");

        // Verify user is the receiver
        const { data: call, error: callError } = await supabase
          .from('video_calls')
          .select('*')
          .eq('id', call_id)
          .eq('receiver_id', user.id)
          .single();

        if (callError || !call) {
          throw new Error("Call not found or not authorized");
        }

        // Update call status
        const { error: updateError } = await supabase
          .from('video_calls')
          .update({
            call_status: 'rejected',
            ended_at: new Date().toISOString()
          })
          .eq('id', call_id);

        if (updateError) throw updateError;

        log("Call rejected", { callId: call_id });

        return new Response(JSON.stringify({
          success: true,
          status: 'rejected'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "end_call": {
        if (!call_id) throw new Error("Call ID required");

        // Verify user is part of the call
        const { data: call, error: callError } = await supabase
          .from('video_calls')
          .select('*')
          .eq('id', call_id)
          .or(`caller_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .single();

        if (callError || !call) {
          throw new Error("Call not found or not authorized");
        }

        // Calculate duration
        const startTime = call.started_at ? new Date(call.started_at) : new Date(call.created_at);
        const endTime = new Date();
        const durationSeconds = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

        // Update call record
        const { error: updateError } = await supabase
          .from('video_calls')
          .update({
            call_status: 'ended',
            ended_at: endTime.toISOString(),
            duration_seconds: durationSeconds
          })
          .eq('id', call_id);

        if (updateError) throw updateError;

        log("Call ended", { callId: call_id, duration: durationSeconds });

        return new Response(JSON.stringify({
          success: true,
          status: 'ended',
          duration_seconds: durationSeconds
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_call_history": {
        const { data: callHistory, error: historyError } = await supabase
          .from('video_calls')
          .select(`
            *,
            caller:caller_id(id, first_name, avatar_url),
            receiver:receiver_id(id, first_name, avatar_url)
          `)
          .or(`caller_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .order('created_at', { ascending: false })
          .limit(50);

        if (historyError) throw historyError;

        return new Response(JSON.stringify({
          call_history: callHistory || []
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_call_stats": {
        const { data: stats, error: statsError } = await supabase
          .from('video_calls')
          .select('call_status, duration_seconds, created_at')
          .or(`caller_id.eq.${user.id},receiver_id.eq.${user.id}`)
          .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

        if (statsError) throw statsError;

        const totalCalls = stats?.length || 0;
        const completedCalls = stats?.filter(s => s.call_status === 'ended').length || 0;
        const totalDuration = stats?.reduce((acc, s) => acc + (s.duration_seconds || 0), 0) || 0;
        const averageDuration = completedCalls > 0 ? Math.round(totalDuration / completedCalls) : 0;

        return new Response(JSON.stringify({
          stats: {
            total_calls: totalCalls,
            completed_calls: completedCalls,
            total_duration_minutes: Math.round(totalDuration / 60),
            average_duration_minutes: Math.round(averageDuration / 60),
            success_rate: totalCalls > 0 ? Math.round((completedCalls / totalCalls) * 100) : 0
          }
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