import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.21.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => console.log(`[subscription-manager] ${step}`, details || "");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(userError.message);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");

    const stripe = new Stripe(stripeKey, { apiVersion: "2023-10-16" });
    const { action, plan_id, success_url, cancel_url } = await req.json();

    log("Processing subscription action", { action, user_id: user.id, plan_id });

    switch (action) {
      case "create_checkout": {
        // Find or create Stripe customer
        let customers = await stripe.customers.list({ email: user.email, limit: 1 });
        let customerId;
        
        if (customers.data.length === 0) {
          const customer = await stripe.customers.create({
            email: user.email,
            metadata: { user_id: user.id }
          });
          customerId = customer.id;
          log("Created new Stripe customer", { customerId });
        } else {
          customerId = customers.data[0].id;
          log("Found existing customer", { customerId });
        }

        // Define subscription plans
        const plans = {
          basic: {
            name: "Basic Plan",
            price: 999, // $9.99
            features: ["Unlimited matches", "Basic messaging", "Profile optimization"]
          },
          premium: {
            name: "Premium Plan", 
            price: 1999, // $19.99
            features: ["Everything in Basic", "Advanced search", "Video calls", "AI coaching"]
          },
          enterprise: {
            name: "Enterprise Plan",
            price: 3999, // $39.99
            features: ["Everything in Premium", "Priority support", "Concierge service", "Advanced analytics"]
          }
        };

        const selectedPlan = plans[plan_id as keyof typeof plans];
        if (!selectedPlan) throw new Error("Invalid plan ID");

        // Create checkout session
        const session = await stripe.checkout.sessions.create({
          customer: customerId,
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name: selectedPlan.name,
                  description: selectedPlan.features.join(", ")
                },
                unit_amount: selectedPlan.price,
                recurring: { interval: "month" }
              },
              quantity: 1
            }
          ],
          mode: "subscription",
          success_url: success_url || `${req.headers.get("origin")}/subscription/success`,
          cancel_url: cancel_url || `${req.headers.get("origin")}/subscription`,
          metadata: {
            user_id: user.id,
            plan_id
          }
        });

        log("Created checkout session", { sessionId: session.id, url: session.url });

        return new Response(JSON.stringify({ 
          success: true,
          checkout_url: session.url,
          session_id: session.id
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "check_subscription": {
        // Get customer and check subscription status
        const customers = await stripe.customers.list({ email: user.email, limit: 1 });
        
        if (customers.data.length === 0) {
          // No customer found, update as unsubscribed
          await supabase.from("subscribers").upsert({
            email: user.email,
            user_id: user.id,
            stripe_customer_id: null,
            subscribed: false,
            subscription_tier: null,
            subscription_end: null,
            updated_at: new Date().toISOString()
          }, { onConflict: 'email' });

          return new Response(JSON.stringify({ 
            subscribed: false,
            subscription_tier: null,
            subscription_end: null
          }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        const customerId = customers.data[0].id;
        const subscriptions = await stripe.subscriptions.list({
          customer: customerId,
          status: "active",
          limit: 1
        });

        const hasActiveSub = subscriptions.data.length > 0;
        let subscriptionTier = null;
        let subscriptionEnd = null;

        if (hasActiveSub) {
          const subscription = subscriptions.data[0];
          subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
          
          // Determine tier from price
          const priceId = subscription.items.data[0].price.id;
          const price = await stripe.prices.retrieve(priceId);
          const amount = price.unit_amount || 0;
          
          if (amount <= 999) subscriptionTier = "basic";
          else if (amount <= 1999) subscriptionTier = "premium";  
          else subscriptionTier = "enterprise";

          log("Active subscription found", { subscriptionTier, endDate: subscriptionEnd });
        }

        // Update database
        await supabase.from("subscribers").upsert({
          email: user.email,
          user_id: user.id,
          stripe_customer_id: customerId,
          subscribed: hasActiveSub,
          subscription_tier: subscriptionTier,
          subscription_end: subscriptionEnd,
          updated_at: new Date().toISOString()
        }, { onConflict: 'email' });

        return new Response(JSON.stringify({
          subscribed: hasActiveSub,
          subscription_tier: subscriptionTier,
          subscription_end: subscriptionEnd
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "create_portal_session": {
        // Create customer portal session for subscription management
        const customers = await stripe.customers.list({ email: user.email, limit: 1 });
        if (customers.data.length === 0) {
          throw new Error("No Stripe customer found");
        }

        const customerId = customers.data[0].id;
        const portalSession = await stripe.billingPortal.sessions.create({
          customer: customerId,
          return_url: `${req.headers.get("origin")}/subscription`
        });

        log("Created portal session", { sessionId: portalSession.id });

        return new Response(JSON.stringify({
          portal_url: portalSession.url
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "cancel_subscription": {
        const customers = await stripe.customers.list({ email: user.email, limit: 1 });
        if (customers.data.length === 0) {
          throw new Error("No customer found");
        }

        const customerId = customers.data[0].id;
        const subscriptions = await stripe.subscriptions.list({
          customer: customerId,
          status: "active",
          limit: 1
        });

        if (subscriptions.data.length > 0) {
          const subscription = subscriptions.data[0];
          await stripe.subscriptions.update(subscription.id, {
            cancel_at_period_end: true
          });

          log("Subscription set to cancel at period end", { subscriptionId: subscription.id });
        }

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log("Error", message);
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});