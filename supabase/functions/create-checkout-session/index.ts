import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CHECKOUT-SESSION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Environment variables
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const appBaseUrl = Deno.env.get("APP_BASE_URL") || "https://amorifyai-online.lovable.app";
    
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not set");
    logStep("Environment variables verified", { hasStripeKey: !!stripeKey, appBaseUrl });

    // Initialize Supabase with anon key for auth check
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or missing email");
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Parse request body
    const body = await req.json();
    const { planName, priceId, successPath = "/subscription?status=success", cancelPath = "/subscription?status=cancel" } = body;
    logStep("Request body parsed", { planName, priceId, successPath, cancelPath });

    // Map plan names to environment variable Price IDs
    let resolvedPriceId = priceId;
    if (planName && !priceId) {
      const priceIdMap: Record<string, string> = {
        "Essential Concierge": Deno.env.get("PRICE_ID_ESSENTIAL") || "",
        "Premium": Deno.env.get("PRICE_ID_PREMIUM") || "",
        "Elite Concierge": Deno.env.get("PRICE_ID_ELITE") || "",
      };
      resolvedPriceId = priceIdMap[planName];
      logStep("Resolved price ID from environment", { planName, resolvedPriceId });
    }

    if (!resolvedPriceId) {
      throw new Error(`No price ID configured for plan: ${planName || 'unknown'}`);
    }

    // Check for tester status - bypass Stripe if user has tester access
    const { data: testerData, error: testerError } = await supabase
      .from("my_tester_status")
      .select("*")
      .limit(1)
      .single();

    if (!testerError && testerData) {
      logStep("Tester bypass activated", { userId: user.id });
      return new Response(JSON.stringify({ tester: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Initialize Stripe
    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    logStep("Stripe client initialized");

    // Find or create Stripe customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId = customers.data[0]?.id;

    if (!customerId) {
      const customer = await stripe.customers.create({ email: user.email });
      customerId = customer.id;
      logStep("Created new Stripe customer", { customerId });
    } else {
      logStep("Found existing Stripe customer", { customerId });
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: resolvedPriceId, quantity: 1 }],
      customer: customerId,
      client_reference_id: user.id,
      allow_promotion_codes: true,
      success_url: `${appBaseUrl}${successPath}`,
      cancel_url: `${appBaseUrl}${cancelPath}`,
    });

    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in create-checkout-session", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});