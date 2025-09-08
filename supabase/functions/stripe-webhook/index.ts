import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

// Price ID mapping for plan tiers
const getPlanTier = (priceId: string): string => {
  const priceIdEssential = Deno.env.get("PRICE_ID_ESSENTIAL");
  const priceIdPremium = Deno.env.get("PRICE_ID_PREMIUM");
  const priceIdElite = Deno.env.get("PRICE_ID_ELITE");

  if (priceId === priceIdEssential) return "Essential";
  if (priceId === priceIdPremium) return "Premium";
  if (priceId === priceIdElite) return "Elite";
  
  // Fallback based on amount for backward compatibility
  return "Basic";
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Webhook received");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
    
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const signature = req.headers.get("stripe-signature");
    const body = await req.text();

    if (!signature) throw new Error("No Stripe signature header");

    let event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      logStep("Webhook signature verified", { eventType: event.type });
    } catch (err) {
      logStep("Webhook signature verification failed", { error: err.message });
      return new Response(`Webhook Error: ${err.message}`, { status: 400 });
    }

    // Handle subscription events
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event, supabaseClient, stripe);
        break;
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await handleSubscriptionEvent(event, supabaseClient);
        break;
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event, supabaseClient);
        break;
      case 'invoice.payment_failed':
        await handlePaymentFailed(event, supabaseClient);
        break;
      default:
        logStep("Unhandled event type", { eventType: event.type });
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in webhook", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

async function handleCheckoutCompleted(event: any, supabase: any, stripe: any) {
  const session = event.data.object;
  
  logStep("Processing checkout.session.completed", { sessionId: session.id });
  
  if (!session.subscription) {
    logStep("No subscription in checkout session");
    return;
  }
  
  // Retrieve the subscription details
  const subscription = await stripe.subscriptions.retrieve(session.subscription);
  const customerId = session.customer;
  const userId = session.client_reference_id;
  
  if (!userId) {
    logStep("No client_reference_id in session");
    return;
  }
  
  // Get the price ID and determine plan tier
  const priceId = subscription.items.data[0]?.price?.id;
  if (!priceId) {
    logStep("No price ID found in subscription");
    return;
  }
  
  const planTier = getPlanTier(priceId);
  
  logStep("Upserting user_subscriptions", {
    userId,
    customerId,
    subscriptionId: subscription.id,
    planTier,
    status: subscription.status
  });
  
  // Upsert into user_subscriptions table
  await supabase.from("user_subscriptions").upsert({
    user_id: userId,
    stripe_customer_id: customerId,
    stripe_subscription_id: subscription.id,
    plan_tier: planTier,
    status: subscription.status,
    current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
    updated_at: new Date().toISOString(),
  }, { onConflict: 'user_id' });
  
  logStep("Successfully updated user_subscriptions for checkout completion");
}

async function handleSubscriptionEvent(event: any, supabase: any) {
  const subscription = event.data.object;
  const customerId = subscription.customer;
  
  logStep("Handling subscription event", { 
    subscriptionId: subscription.id, 
    status: subscription.status,
    customerId 
  });

  // Get customer email from Stripe
  const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2023-10-16" });
  const customer = await stripe.customers.retrieve(customerId);
  
  if (!customer || customer.deleted) {
    throw new Error("Customer not found");
  }

  const email = customer.email;
  if (!email) {
    throw new Error("Customer email not found");
  }

  // Determine subscription tier based on price ID first, then amount as fallback
  const priceId = subscription.items?.data?.[0]?.price?.id;
  let subscriptionTier = priceId ? getPlanTier(priceId) : "Basic";
  
  // Fallback to amount-based logic if price ID mapping doesn't match
  if (subscriptionTier === "Basic" && subscription.items?.data?.[0]?.price?.unit_amount) {
    const amount = subscription.items.data[0].price.unit_amount;
    if (amount >= 19900) {
      subscriptionTier = "Elite";
    } else if (amount >= 4900) {
      subscriptionTier = "Premium";
    } else if (amount >= 1900) {
      subscriptionTier = "Essential";
    }
  }

  // Update user_subscriptions table if we have customer email
  const { data: subscriberData } = await supabase
    .from("subscribers")
    .select("user_id")
    .eq("email", email)
    .single();
  
  if (subscriberData?.user_id) {
    await supabase.from("user_subscriptions").upsert({
      user_id: subscriberData.user_id,
      stripe_customer_id: customerId,
      stripe_subscription_id: subscription.id,
      plan_tier: subscriptionTier,
      status: subscription.status,
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
    
    logStep("Updated user_subscriptions table", { userId: subscriberData.user_id });
  }

  const subscriptionData = {
    email,
    stripe_customer_id: customerId,
    subscribed: subscription.status === 'active',
    subscription_tier: subscription.status === 'active' ? subscriptionTier : null,
    subscription_end: subscription.status === 'active' 
      ? new Date(subscription.current_period_end * 1000).toISOString()
      : null,
    updated_at: new Date().toISOString(),
  };

  // Update subscribers table
  const { error } = await supabase
    .from("subscribers")
    .upsert(subscriptionData, { onConflict: 'email' });

  if (error) {
    throw new Error(`Failed to update subscriber: ${error.message}`);
  }

  logStep("Subscription updated in database", subscriptionData);
}

async function handlePaymentSucceeded(event: any, supabase: any) {
  const invoice = event.data.object;
  logStep("Payment succeeded", { invoiceId: invoice.id, customerId: invoice.customer });
  
  // Optionally handle successful payment logic here
  // For now, subscription events handle the main logic
}

async function handlePaymentFailed(event: any, supabase: any) {
  const invoice = event.data.object;
  logStep("Payment failed", { invoiceId: invoice.id, customerId: invoice.customer });
  
  // Update subscription status to past_due for failed payments
  if (invoice.subscription) {
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2023-10-16" });
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    const customer = await stripe.customers.retrieve(invoice.customer);
    
    if (!customer.deleted && customer.email) {
      const { data: subscriberData } = await supabase
        .from("subscribers")
        .select("user_id")
        .eq("email", customer.email)
        .single();
      
      if (subscriberData?.user_id) {
        await supabase.from("user_subscriptions").upsert({
          user_id: subscriberData.user_id,
          status: "past_due",
          updated_at: new Date().toISOString(),
        }, { onConflict: 'user_id' });
        
        logStep("Updated user status to past_due", { userId: subscriberData.user_id });
      }
    }
  }
}