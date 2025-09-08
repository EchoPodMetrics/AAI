import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const PP_ID = Deno.env.get("PAYPAL_CLIENT_ID")!;
const PP_SECRET = Deno.env.get("PAYPAL_CLIENT_SECRET")!;
const PP_ENV = Deno.env.get("PAYPAL_ENV") ?? "live";
const PP_BASE = PP_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

async function token() {
  const basic = btoa(`${PP_ID}:${PP_SECRET}`);
  const r = await fetch(`${PP_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: { 
      "Authorization": `Basic ${basic}`, 
      "Content-Type": "application/x-www-form-urlencoded" 
    },
    body: "grant_type=client_credentials"
  });
  const j = await r.json(); 
  return j.access_token;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { bookingId } = await req.json();
    const supa = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    
    const { data: fee } = await supa
      .from("booking_fees")
      .select("*")
      .eq("booking_id", bookingId)
      .maybeSingle();
    
    if (!fee?.paypal_order_id) {
      return new Response("Order not created", { status: 400 });
    }

    const t = await token();
    const r = await fetch(`${PP_BASE}/v2/checkout/orders/${fee.paypal_order_id}/capture`, {
      method: "POST",
      headers: { 
        "Authorization": `Bearer ${t}`, 
        "Content-Type": "application/json" 
      }
    });
    
    const cap = await r.json();

    if (cap.status !== "COMPLETED") {
      await supa
        .from("booking_fees")
        .update({ status: "failed" })
        .eq("booking_id", bookingId);
      
      return new Response(JSON.stringify({ 
        error: "capture_failed", 
        details: cap 
      }), { status: 400 });
    }

    const captureId = cap.purchase_units?.[0]?.payments?.captures?.[0]?.id ?? null;
    await supa
      .from("booking_fees")
      .update({ 
        status: "captured", 
        paypal_capture_id: captureId 
      })
      .eq("booking_id", bookingId);

    return new Response(JSON.stringify({ 
      ok: true, 
      capture_id: captureId 
    }), { 
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});