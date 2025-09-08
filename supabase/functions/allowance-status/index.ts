import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "../_shared/cors.ts";
import { getUserPlan, getAllowance, periodStart } from "../_shared/allowance.ts";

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

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response("Unauthorized", { status: 401 });

    const plan = await getUserPlan(supabase, user.id);
    const { weekly, monthly } = await getAllowance(supabase, plan);

    const now = new Date();
    const weekStart = periodStart("weekly", now);
    const monthStart = periodStart("monthly", now);

    // helper to sum existing usage
    async function used(period: "weekly" | "monthly" | "daily", pStart: string, kind: string) {
      const { data } = await supabase
        .from("usage_counters")
        .select("amount")
        .eq("user_id", user.id)
        .eq("period", period)
        .eq("period_start", pStart)
        .eq("kind", kind);
      
      return (data ?? []).reduce((a: number, r: any) => a + r.amount, 0);
    }

    const status: any = { plan };
    const kinds = ["match", "request", "voice_sec"];

    for (const kind of kinds) {
      const wCap = weekly?.[kind] ?? null;
      const mCap = monthly?.[kind] ?? null;

      let weeklyData = null;
      let monthlyData = null;

      if (wCap !== null && wCap !== undefined) {
        const weeklyUsed = await used("weekly", weekStart, kind);
        weeklyData = {
          used: weeklyUsed,
          limit: Number(wCap),
          remaining: Math.max(0, Number(wCap) - weeklyUsed)
        };
      }

      if (mCap !== null && mCap !== undefined) {
        const monthlyUsed = await used("monthly", monthStart, kind);
        monthlyData = {
          used: monthlyUsed,
          limit: Number(mCap),
          remaining: Math.max(0, Number(mCap) - monthlyUsed)
        };
      }

      status[kind] = {
        weekly: weeklyData,
        monthly: monthlyData
      };
    }

    return new Response(JSON.stringify(status), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});