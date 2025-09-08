import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const URL = Deno.env.get("SUPABASE_URL")!;
const SR_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PP_ID = Deno.env.get("PAYPAL_CLIENT_ID")!;
const PP_SECRET = Deno.env.get("PAYPAL_CLIENT_SECRET")!;
const PP_ENV = Deno.env.get("PAYPAL_ENV") ?? "live";
const PP_BASE = PP_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
const APP_BASE_URL = Deno.env.get("APP_BASE_URL") ?? "https://amorifyai-online.lovable.app";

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
    const { productSlug } = await req.json();
    const supa = createClient(URL, SR_KEY);

    const { data: product } = await supa
      .from("one_time_products")
      .select("*")
      .eq("slug", productSlug)
      .maybeSingle();
    
    if (!product) {
      return new Response("Unknown product", { status: 400, headers: corsHeaders });
    }

    const token = await paypalToken();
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
            currency_code: product.currency, 
            value: (product.price_cents / 100).toFixed(2) 
          }
        }],
        application_context: {
          brand_name: "AmorifyAI",
          return_url: `${APP_BASE_URL}/payments/paypal-success?product=${product.slug}`,
          cancel_url: `${APP_BASE_URL}/payments/paypal-cancel?product=${product.slug}`
        }
      })
    });
    
    const order = await resp.json();
    const approval = order.links?.find((l: any) => l.rel === "approve")?.href;
    
    return new Response(
      JSON.stringify({ approval_url: approval }), 
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  } catch (e) {
    console.error('Error in create-one-time-checkout:', e);
    return new Response(
      JSON.stringify({ error: String(e) }), 
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});