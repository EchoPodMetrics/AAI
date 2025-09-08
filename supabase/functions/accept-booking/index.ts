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

async function paypalAccessToken() {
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

    const { data: booking } = await supa
      .from("bookings")
      .select("*")
      .eq("id", bookingId)
      .maybeSingle();
    
    if (!booking) return new Response("No booking", { status: 404 });

    const { data: fee } = await supa
      .from("booking_fees")
      .select("*")
      .eq("booking_id", bookingId)
      .maybeSingle();
    
    if (!fee) return new Response("No fee", { status: 404 });

    // Create PayPal order for fee
    const token = await paypalAccessToken();
    const amount = (fee.fee_cents / 100).toFixed(2);
    const resp = await fetch(`${PP_BASE}/v2/checkout/orders`, {
      method: "POST",
      headers: { 
        "Authorization": `Bearer ${token}`, 
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{ 
          amount: { 
            currency_code: fee.currency, 
            value: amount 
          } 
        }],
        application_context: {
          brand_name: "AmorifyAI Booking Fee",
          shipping_preference: "NO_SHIPPING",
          return_url: `${Deno.env.get("APP_BASE_URL")}/payments/paypal-success?booking_id=${bookingId}`,
          cancel_url: `${Deno.env.get("APP_BASE_URL")}/payments/paypal-cancel?booking_id=${bookingId}`
        }
      })
    });
    
    const order = await resp.json();
    await supa
      .from("booking_fees")
      .update({ 
        status: "created", 
        paypal_order_id: order.id 
      })
      .eq("booking_id", bookingId);

    // Mark booking tentatively accepted (will finalize after capture)
    await supa
      .from("bookings")
      .update({ status: "accepted" })
      .eq("id", bookingId);

    // Return approval link
    const approval = order.links?.find((l: any) => l.rel === "approve")?.href;
    return new Response(JSON.stringify({ approval_url: approval }), { 
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});