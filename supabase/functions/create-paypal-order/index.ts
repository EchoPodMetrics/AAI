// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.223.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const env = {
  PAYPAL_CLIENT_ID: Deno.env.get("PAYPAL_CLIENT_ID")!,
  PAYPAL_CLIENT_SECRET: Deno.env.get("PAYPAL_CLIENT_SECRET")!,
  PAYPAL_ENV: Deno.env.get("PAYPAL_ENV") ?? "live",
  APP_BASE_URL: Deno.env.get("APP_BASE_URL") ?? "https://amorifyai-online.lovable.app",
};

const base = env.PAYPAL_ENV === "live"
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";

async function getAccessToken() {
  console.log('[PayPal Order] Getting access token...');
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Authorization": "Basic " + btoa(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) {
    console.error('[PayPal Order] Auth failed:', await res.text());
    throw new Error("PayPal authentication failed");
  }
  const data = await res.json();
  console.log('[PayPal Order] Access token obtained successfully');
  return data.access_token as string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('[PayPal Order] Create order request received');
    
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { 
        status: 405,
        headers: corsHeaders 
      });
    }

    // Always create a $1.00 order for pay-as-you-go requests
    const amountCents = 100; // $1.00
    const amount = (amountCents / 100).toFixed(2);

    const token = await getAccessToken();

    // Create the order
    console.log('[PayPal Order] Creating order for $' + amount);
    const res = await fetch(`${base}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": crypto.randomUUID(), // idempotency
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{
          amount: {
            currency_code: "USD",
            value: amount
          },
          description: "AmorifyAI Request Payment"
        }],
        application_context: {
          brand_name: "AmorifyAI",
          user_action: "PAY_NOW",
          return_url: `${env.APP_BASE_URL}/payments/paypal-success?type=request`,
          cancel_url: `${env.APP_BASE_URL}/payments/paypal-cancel?type=request`,
          shipping_preference: "NO_SHIPPING"
        },
      }),
    });

    const data = await res.json();
    console.log('[PayPal Order] Order response:', data);
    
    if (!res.ok) {
      console.error('[PayPal Order] Order creation failed:', data);
      return new Response(JSON.stringify({ error: data }), { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const approve = (data.links || []).find((l: any) => l.rel === "approve")?.href;
    if (!approve) {
      console.error('[PayPal Order] No approval link found');
      return new Response(JSON.stringify({ 
        error: "No approval link found" 
      }), { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.log('[PayPal Order] Order created successfully:', data.id);
    return new Response(JSON.stringify({ 
      approveUrl: approve, 
      orderId: data.id 
    }), { 
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (e) {
    console.error('[PayPal Order] Error:', e);
    return new Response(JSON.stringify({ 
      error: String(e) 
    }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});