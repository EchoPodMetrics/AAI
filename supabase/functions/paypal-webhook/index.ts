// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.223.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PAYPAL_WEBHOOK_ID = Deno.env.get("PAYPAL_WEBHOOK_ID")!;
const PAYPAL_ENV = Deno.env.get("PAYPAL_ENV") ?? "live";
const base = PAYPAL_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";

const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE);

async function verify(req: Request, body: string) {
  console.log('[PayPal Webhook] Verifying webhook signature...');
  
  // Minimal verification using Verify Webhook Signature API
  const transmissionId = req.headers.get("paypal-transmission-id");
  const transmissionTime = req.headers.get("paypal-transmission-time");
  const certUrl = req.headers.get("paypal-cert-url");
  const authAlgo = req.headers.get("paypal-auth-algo");
  const transmissionSig = req.headers.get("paypal-transmission-sig");

  if (!transmissionId || !transmissionTime || !certUrl || !authAlgo || !transmissionSig) {
    console.error('[PayPal Webhook] Missing verification headers');
    return false;
  }

  try {
    // Get app token
    const authRes = await fetch(`${base}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        "Authorization": "Basic " + btoa(
          `${Deno.env.get("PAYPAL_CLIENT_ID")}:${Deno.env.get("PAYPAL_CLIENT_SECRET")}`,
        ),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    const token = (await authRes.json())?.access_token;

    if (!token) {
      console.error('[PayPal Webhook] Failed to get access token');
      return false;
    }

    const vres = await fetch(`${base}/v1/notifications/verify-webhook-signature`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        transmission_id: transmissionId,
        transmission_time: transmissionTime,
        cert_url: certUrl,
        auth_algo: authAlgo,
        transmission_sig: transmissionSig,
        webhook_id: PAYPAL_WEBHOOK_ID,
        webhook_event: JSON.parse(body),
      }),
    });

    const vdata = await vres.json();
    const isValid = vres.ok && vdata.verification_status === "SUCCESS";
    console.log('[PayPal Webhook] Verification result:', isValid);
    return isValid;
  } catch (error) {
    console.error('[PayPal Webhook] Verification error:', error);
    return false;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { 
      status: 405,
      headers: corsHeaders 
    });
  }

  const body = await req.text();
  console.log('[PayPal Webhook] Received webhook event');

  try {
    // Skip verification in development for easier testing
    if (PAYPAL_ENV !== "live") {
      console.log('[PayPal Webhook] Skipping verification in sandbox mode');
    } else {
      const ok = await verify(req, body);
      if (!ok) {
        console.error('[PayPal Webhook] Invalid webhook signature');
        return new Response("Invalid webhook signature", { 
          status: 400,
          headers: corsHeaders 
        });
      }
    }

    const event = JSON.parse(body);
    const type = event.event_type as string;
    console.log('[PayPal Webhook] Processing event type:', type);

    // Common fields
    const resource = event.resource || {};
    const subscriptionId = resource.id || resource.billing_agreement_id || null;
    const planId = resource.plan_id || null;
    const status = resource.status || null;
    const payerEmail = resource?.subscriber?.email_address || resource?.payer?.email_address || null;

    console.log('[PayPal Webhook] Event details:', {
      subscriptionId,
      planId,
      status,
      payerEmail
    });

    // Map status
    const activeStatuses = new Set(["ACTIVE","APPROVAL_PENDING","APPROVED"]);
    const canceledStatuses = new Set(["CANCELLED","EXPIRED","SUSPENDED"]);

    const normalized =
      activeStatuses.has((status || "").toUpperCase()) ? "active" :
      canceledStatuses.has((status || "").toUpperCase()) ? "canceled" :
      (status || "unknown").toLowerCase();

    // Map PayPal plan ID to our plan names
    let planTier = 'Premium'; // default
    if (planId === Deno.env.get('PAYPAL_PLAN_BASE')) {
      planTier = 'Base';
    } else if (planId === Deno.env.get('PAYPAL_PLAN_ESSENTIAL')) {
      planTier = 'Essential';
    } else if (planId === Deno.env.get('PAYPAL_PLAN_PREMIUM')) {
      planTier = 'Premium';
    } else if (planId === Deno.env.get('PAYPAL_PLAN_ELITE')) {
      planTier = 'Elite';
    }

    console.log('[PayPal Webhook] Plan mapping:', { planId, planTier });

    // Handle subscription events
    if (type === 'BILLING.SUBSCRIPTION.ACTIVATED' || type === 'BILLING.SUBSCRIPTION.UPDATED') {
      console.log('[PayPal Webhook] Handling subscription activation/update');
      
      const { error } = await sb.from("user_subscriptions").upsert({
        user_id: userId,
        plan_tier: planTier,
        provider: "paypal",
        provider_subscription_id: subscriptionId,
        status: normalized,
        current_period_end: resource.billing_info?.next_billing_time || null,
        updated_at: new Date().toISOString(),
      }, { 
        onConflict: "provider_subscription_id",
        ignoreDuplicates: false 
      });

      if (error) {
        console.error('[PayPal Webhook] Database error:', error);
        return new Response(`Database error: ${error.message}`, { 
          status: 500,
          headers: corsHeaders 
        });
      }
      
      console.log('[PayPal Webhook] Subscription record updated successfully');
      return new Response("ok", { status: 200, headers: corsHeaders });
    }

    // Handle payment completion for $1 requests
    if (type === 'PAYMENT.SALE.COMPLETED') {
      console.log('[PayPal Webhook] Handling payment completion');
      
      const paymentId = resource.id;
      const orderId = resource.parent_payment;
      const amount = parseFloat(resource.amount?.total || '0');
      
      // Store the payment for auditing
      const { error: paymentError } = await sb
        .from('payg_payments')
        .insert({
          user_id: userId, // Will be linked when user returns if null
          paypal_payment_id: paymentId,
          paypal_order_id: orderId,
          amount_cents: Math.round(amount * 100),
          currency: resource.amount?.currency || 'USD',
          status: 'completed',
        });
      
      if (paymentError) {
        console.error('[PayPal Webhook] Error storing payment:', paymentError);
        return new Response('Database error', { status: 500, headers: corsHeaders });
      }
      
      console.log('[PayPal Webhook] Payment stored successfully');
      return new Response("ok", { status: 200, headers: corsHeaders });
    }

    // Lookup user by email if provided
    let userId: string | null = null;
    if (payerEmail) {
      console.log('[PayPal Webhook] Looking up user by email:', payerEmail);
      const { data } = await sb
        .from("subscribers")
        .select("user_id,email")
        .eq("email", payerEmail)
        .maybeSingle();
      userId = data?.user_id ?? null;
      console.log('[PayPal Webhook] Found user ID:', userId);
    }

    // Upsert subscription row (provider=paypal)
    if (subscriptionId) {
      console.log('[PayPal Webhook] Upserting subscription record');
      const { error } = await sb.from("user_subscriptions").upsert({
        user_id: userId,
        provider: "paypal",
        paypal_subscription_id: subscriptionId,
        paypal_plan_id: planId,
        status: normalized,
        updated_at: new Date().toISOString(),
      }, { 
        onConflict: "paypal_subscription_id",
        ignoreDuplicates: false 
      });

      if (error) {
        console.error('[PayPal Webhook] Database error:', error);
        return new Response(`Database error: ${error.message}`, { 
          status: 500,
          headers: corsHeaders 
        });
      }
      
      console.log('[PayPal Webhook] Subscription record updated successfully');
    }

    return new Response("ok", { 
      status: 200,
      headers: corsHeaders 
    });
  } catch (e) {
    console.error('[PayPal Webhook] Processing error:', e);
    return new Response(`Error: ${e}`, { 
      status: 500,
      headers: corsHeaders 
    });
  }
});