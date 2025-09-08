import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const URL = Deno.env.get("SUPABASE_URL")!;
const SR_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PP_ID = Deno.env.get("PAYPAL_CLIENT_ID")!;
const PP_SECRET = Deno.env.get("PAYPAL_CLIENT_SECRET")!;
const PP_ENV = Deno.env.get("PAYPAL_ENV") ?? "live";
const PP_BASE = PP_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

async function paypalToken() {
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
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, productSlug, userId } = await req.json();
    const supa = createClient(URL, SR_KEY);

    // Get product details
    const { data: product } = await supa
      .from("one_time_products")
      .select("*")
      .eq("slug", productSlug)
      .maybeSingle();
    
    if (!product) {
      return new Response("Unknown product", { status: 400, headers: corsHeaders });
    }

    // Capture PayPal order
    const token = await paypalToken();
    const r = await fetch(`${PP_BASE}/v2/checkout/orders/${orderId}/capture`, {
      method: "POST",
      headers: { 
        "Authorization": `Bearer ${token}`, 
        "Content-Type": "application/json" 
      }
    });
    
    const cap = await r.json();

    if (cap.status !== "COMPLETED") {
      return new Response(
        JSON.stringify({ error: "capture_failed", details: cap }), 
        { 
          status: 400, 
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    const captureId = cap.purchase_units?.[0]?.payments?.captures?.[0]?.id ?? null;

    // Record the purchase
    const { data: purchase, error } = await supa
      .from("user_purchases")
      .insert({
        user_id: userId,
        product_slug: productSlug,
        paypal_order_id: orderId,
        paypal_capture_id: captureId,
        amount_paid_cents: product.price_cents,
        currency: product.currency,
        status: "completed"
      })
      .select()
      .single();

    if (error) {
      console.error('Error recording purchase:', error);
      throw error;
    }

    return new Response(
      JSON.stringify({ 
        ok: true, 
        capture_id: captureId, 
        purchase_id: purchase.id 
      }), 
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  } catch (e) {
    console.error('Error in capture-one-time-payment:', e);
    return new Response(
      JSON.stringify({ error: String(e) }), 
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});