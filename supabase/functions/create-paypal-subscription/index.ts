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
};

const base = env.PAYPAL_ENV === "live"
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";

async function getAccessToken() {
  console.log('[PayPal] Getting access token...');
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      "Authorization": "Basic " + btoa(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) {
    console.error('[PayPal] Auth failed:', await res.text());
    throw new Error("PayPal authentication failed");
  }
  const data = await res.json();
  console.log('[PayPal] Access token obtained successfully');
  return data.access_token as string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('[PayPal] Create subscription request received');
    
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { 
        status: 405,
        headers: corsHeaders 
      });
    }

    const { planName, returnUrl, cancelUrl } = await req.json();
    console.log('[PayPal] Request data:', { planName, returnUrl, cancelUrl });

    if (!planName) {
      return new Response(JSON.stringify({ 
        error: "Missing planName" 
      }), { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Map plan names to PayPal plan IDs
    let paypalPlanId: string;
    switch (planName) {
      case 'Base':
        paypalPlanId = Deno.env.get("PAYPAL_PLAN_BASE") || "";
        break;
      case 'Essential':
        paypalPlanId = Deno.env.get("PAYPAL_PLAN_ESSENTIAL") || "";
        break;
      case 'Premium':
        paypalPlanId = Deno.env.get("PAYPAL_PLAN_PREMIUM") || "";
        break;
      case 'Elite':
        paypalPlanId = Deno.env.get("PAYPAL_PLAN_ELITE") || "";
        break;
      default:
        return new Response(JSON.stringify({ 
          error: "Unknown plan name" 
        }), { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }

    if (!paypalPlanId) {
      return new Response(JSON.stringify({ 
        error: "PayPal plan ID not configured for " + planName 
      }), { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const token = await getAccessToken();

    // Create the subscription (APPROVAL url is returned)
    console.log('[PayPal] Creating subscription for plan:', paypalPlanId);
    const res = await fetch(`${base}/v1/billing/subscriptions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": crypto.randomUUID(), // idempotency
      },
      body: JSON.stringify({
        plan_id: paypalPlanId,
        application_context: {
          brand_name: "AmorifyAI",
          user_action: "SUBSCRIBE_NOW",
          return_url: returnUrl,
          cancel_url: cancelUrl,
        },
      }),
    });

    const data = await res.json();
    console.log('[PayPal] Subscription response:', data);
    
    if (!res.ok) {
      console.error('[PayPal] Subscription creation failed:', data);
      return new Response(JSON.stringify({ error: data }), { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    const approve = (data.links || []).find((l: any) => l.rel === "approve")?.href;
    if (!approve) {
      console.error('[PayPal] No approval link found');
      return new Response(JSON.stringify({ 
        error: "No approval link found" 
      }), { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.log('[PayPal] Subscription created successfully:', data.id);
    return new Response(JSON.stringify({ 
      url: approve, 
      subscriptionId: data.id 
    }), { 
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (e) {
    console.error('[PayPal] Error:', e);
    return new Response(JSON.stringify({ 
      error: String(e) 
    }), { 
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});