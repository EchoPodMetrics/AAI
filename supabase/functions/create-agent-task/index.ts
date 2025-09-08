import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "../_shared/cors.ts";
import { consume } from "../_shared/allowance.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization") ?? "";
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!, 
      { global: { headers: { Authorization: authHeader } } }
    );

    const { personaSlug, text, voiceSeconds } = await req.json();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    // Enforce usage limits using the new allowance system
    await consume(supabase, user.id, "request", 1);
    if (voiceSeconds && voiceSeconds > 0) {
      await consume(supabase, user.id, "voice_sec", Number(voiceSeconds));
    }

    // Resolve persona
    const { data: persona } = await supabase
      .from("personas")
      .select("*")
      .eq("slug", personaSlug)
      .eq("is_active", true)
      .maybeSingle();
    
    if (!persona) {
      return new Response("Unknown persona", { status: 400 });
    }

    // Create task
    const { data: task, error } = await supabase
      .from("agent_tasks")
      .insert({ 
        user_id: user.id, 
        persona_id: persona.id, 
        input_text: text, 
        input_audio_seconds: voiceSeconds || 0,
        status: "queued" 
      })
      .select("*")
      .single();
    
    if (error) throw error;

    // Initial step = plan
    await supabase.from("agent_task_steps").insert({
      task_id: task.id, 
      step_no: 1, 
      label: "plan", 
      status: "queued",
      payload: { personaSlug, text }
    });

    // Here you can schedule a worker (cron/queue) to process run-agent-step
    return new Response(JSON.stringify({ taskId: task.id }), { 
      headers: { "Content-Type": "application/json" }
    });

  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});