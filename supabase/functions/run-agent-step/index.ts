import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "../_shared/cors.ts";
import { consume } from "../_shared/allowance.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { taskId } = await req.json();
    const supa = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: task } = await supa
      .from("agent_tasks")
      .select("*")
      .eq("id", taskId)
      .maybeSingle();
    
    if (!task) {
      return new Response("No task", { status: 404 });
    }

    // Example: step = search → rank → write matches
    // 1) Load user profile embedding and filters parsed from task.input_text
    const { data: up } = await supa
      .from("agent_user_profiles")
      .select("*")
      .eq("user_id", task.user_id)
      .maybeSingle();
    
    if (!up?.embedding) {
      throw new Error("Profile not embedded");
    }

    // 2) Perform vector search via RPC or raw SQL (simplified)
    const { data: candidates } = await supa.rpc("search_candidates", {
      query_embedding: up.embedding,
      max_results: 20,
      location_filter: up.location
    });

    // 3) Enforce MATCH allowance (one "match" per deliverable set)
    await consume(supa, task.user_id, "match", 1);

    // 4) Write matches (top N)
    const top = (candidates ?? []).slice(0, 5).map((c: any) => ({
      user_id: task.user_id,
      task_id: task.id,
      candidate_user_id: c.user_id,
      score: c.similarity,
      reasons: c.reasons ?? ["compatibility", "shared interests"]
    }));
    
    if (top.length) {
      await supa.from("agent_matches").insert(top);
    }

    await supa
      .from("agent_tasks")
      .update({ 
        status: "succeeded", 
        result_summary: `Found ${top.length} matches` 
      })
      .eq("id", task.id);

    return new Response(JSON.stringify({ 
      ok: true, 
      matches: top.length 
    }), { 
      headers: { "Content-Type": "application/json" }
    });

  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});