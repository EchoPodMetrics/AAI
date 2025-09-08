import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  const supa = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!, 
    { global: { headers: { Authorization: authHeader } } }
  );
  
  try {
    const { businessId, title, start_time, amount_cents, currency = "USD" } = await req.json();
    const { data: { user } } = await supa.auth.getUser();
    if (!user) return new Response("Unauthorized", { status: 401 });

    // Count as a general concierge request
    // (This ensures bookings are also metered under weekly 'request' if desired)
    // await consume(supa, user.id, "request", 1); // optional

    const { data: booking, error } = await supa.from("bookings").insert({
      user_id: user.id, 
      business_id: businessId, 
      title, 
      start_time, 
      amount_cents, 
      currency
    }).select("*").single();
    
    if (error) throw error;

    // Pre-create fee record (pending)
    const fee = Math.max(Math.round(amount_cents * 0.01), 100);
    await supa.from("booking_fees").insert({
      booking_id: booking.id, 
      fee_cents: fee, 
      currency
    });

    return new Response(JSON.stringify(booking), { 
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});