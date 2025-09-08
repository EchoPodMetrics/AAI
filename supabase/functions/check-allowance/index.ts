import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "../_shared/cors.ts";
import { getUserPlan, getAllowance, periodStart } from "../_shared/allowance.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { userId, kind, amount = 1 } = await req.json();

    if (!userId || !kind) {
      return new Response(JSON.stringify({ 
        error: 'Missing required fields: userId, kind' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const plan = await getUserPlan(supabase, userId);
    const { weekly, monthly } = await getAllowance(supabase, plan);

    const now = new Date();
    const weekStart = periodStart("weekly", now);
    const monthStart = periodStart("monthly", now);

    // helper to sum existing usage
    async function used(period: "weekly" | "monthly" | "daily", pStart: string) {
      const { data } = await supabase
        .from("usage_counters")
        .select("amount")
        .eq("user_id", userId)
        .eq("period", period)
        .eq("period_start", pStart)
        .eq("kind", kind);
      
      return (data ?? []).reduce((a: number, r: any) => a + r.amount, 0);
    }

    // Check weekly limits
    const wCap = weekly?.[kind] ?? null;
    let weeklyUsed = 0;
    let weeklyRemaining = 0;
    
    if (wCap !== null && wCap !== undefined) {
      weeklyUsed = await used("weekly", weekStart);
      weeklyRemaining = Number(wCap) - weeklyUsed;
      
      if (weeklyUsed + amount > Number(wCap)) {
        return new Response(JSON.stringify({
          allowed: false,
          message: `Weekly ${kind} limit exceeded. ${weeklyRemaining} remaining of ${wCap}.`,
          used: weeklyUsed,
          limit: Number(wCap),
          remaining: weeklyRemaining,
          period: 'weekly'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    // Check monthly limits (PAYG special case)
    const mCap = monthly?.[kind] ?? null;
    let monthlyUsed = 0;
    let monthlyRemaining = 0;
    
    if (mCap !== null && mCap !== undefined) {
      monthlyUsed = await used("monthly", monthStart);
      monthlyRemaining = Number(mCap) - monthlyUsed;
      
      if (monthlyUsed + amount > Number(mCap)) {
        return new Response(JSON.stringify({
          allowed: false,
          message: `Monthly ${kind} limit exceeded. ${monthlyRemaining} remaining of ${mCap}.`,
          used: monthlyUsed,
          limit: Number(mCap),
          remaining: monthlyRemaining,
          period: 'monthly'
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    return new Response(JSON.stringify({
      allowed: true,
      plan,
      weekly: wCap ? { used: weeklyUsed, limit: Number(wCap), remaining: weeklyRemaining - amount } : null,
      monthly: mCap ? { used: monthlyUsed, limit: Number(mCap), remaining: monthlyRemaining - amount } : null
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error("Error in check-allowance:", error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Internal server error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});