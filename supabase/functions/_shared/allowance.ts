// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export type Period = "weekly" | "monthly" | "daily";

export function periodStart(period: Period, now = new Date()): string {
  const d = new Date(now);
  if (period === "weekly") {
    const day = d.getUTCDay();                 // 0=Sun
    const diff = (day + 6) % 7;                // ISO Mon start
    d.setUTCDate(d.getUTCDate() - diff);
  } else if (period === "monthly") {
    d.setUTCDate(1);
  } else {
    // daily
  }
  d.setUTCHours(0,0,0,0);
  return d.toISOString().slice(0,10);          // yyyy-mm-dd
}

// Reads user plan from public.subscribers (status='active') or user_subscriptions
// Fallback to 'Free' if none.
export async function getUserPlan(supabase: any, userId: string): Promise<string> {
  // Try subscribers table first (updated by check-subscription)
  const { data: subscriber } = await supabase
    .from("subscribers")
    .select("subscription_tier,subscribed")
    .eq("user_id", userId)
    .eq("subscribed", true)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  
  if (subscriber?.subscription_tier) {
    return subscriber.subscription_tier;
  }

  // Fallback to user_subscriptions if available
  const { data: userSub } = await supabase
    .from("user_subscriptions")
    .select("plan_tier,status")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  
  return userSub?.plan_tier ?? "Free";
}

export async function getAllowance(supabase: any, plan: string) {
  const { data, error } = await supabase
    .from("plan_allowances")
    .select("weekly,monthly")
    .eq("plan_name", plan)
    .maybeSingle();
  
  if (error || !data) return { weekly: {}, monthly: {} } as any;
  return data as any;
}

// Increments usage if under cap; otherwise throws
export async function consume(
  supabase: any,
  userId: string,
  kind: "match" | "request" | "voice_sec",
  amt: number
) {
  const plan = await getUserPlan(supabase, userId);
  const { weekly, monthly } = await getAllowance(supabase, plan);

  const now = new Date();
  const weekStart = periodStart("weekly", now);
  const monthStart = periodStart("monthly", now);

  // helper to sum existing usage
  async function used(period: Period, pStart: string) {
    const { data } = await supabase
      .from("usage_counters")
      .select("amount")
      .eq("user_id", userId)
      .eq("period", period)
      .eq("period_start", pStart)
      .eq("kind", kind);
    
    return (data ?? []).reduce((a: number, r: any) => a + r.amount, 0);
  }

  // Check weekly
  const wCap = weekly?.[kind] ?? null;
  if (wCap !== null && wCap !== undefined) {
    const wUsed = await used("weekly", weekStart);
    if (wUsed + amt > Number(wCap)) {
      throw new Error(`limit_reached_weekly_${kind}`);
    }
  }

  // PAYG special: monthly 1 match
  const mCap = monthly?.[kind] ?? null;
  if (mCap !== null && mCap !== undefined) {
    const mUsed = await used("monthly", monthStart);
    if (mUsed + amt > Number(mCap)) {
      throw new Error(`limit_reached_monthly_${kind}`);
    }
  }

  // Insert usage rows (idempotent granularity = one row per consume call)
  const rows = [];
  if (wCap !== null && wCap !== undefined) {
    rows.push({ 
      user_id: userId, 
      period: "weekly", 
      period_start: weekStart, 
      kind, 
      amount: amt 
    });
  }
  if (mCap !== null && mCap !== undefined) {
    rows.push({ 
      user_id: userId, 
      period: "monthly", 
      period_start: monthStart, 
      kind, 
      amount: amt 
    });
  }

  if (rows.length) {
    await supabase.from("usage_counters").insert(rows);
  }
  
  return { plan, weeklyCap: wCap, monthlyCap: mCap };
}