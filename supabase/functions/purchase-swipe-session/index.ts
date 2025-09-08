import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase and Stripe clients
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2023-10-16",
    });

    const { swipe_count = 10, user_id } = await req.json();

    if (!user_id) {
      throw new Error("User ID is required");
    }

    console.log(`Processing swipe purchase: ${swipe_count} swipes for user ${user_id}`);

    // Get user email for Stripe customer lookup
    const { data: profile, error: profileError } = await supabaseClient
      .from('profiles')
      .select('*')
      .eq('user_id', user_id)
      .single();

    if (profileError) throw profileError;

    // Get user auth data for email
    const { data: { user }, error: userError } = await supabaseClient.auth.admin.getUserById(user_id);
    if (userError) throw userError;

    const userEmail = user?.email;
    if (!userEmail) throw new Error("User email not found");

    // Calculate cost ($1 for 10 swipes = 10 cents per swipe)
    const costCents = Math.ceil((swipe_count / 10) * 100);

    // For demonstration, we'll create a direct purchase without Stripe checkout
    // In production, you might want to use Stripe checkout or payment intents
    
    // Create swipe session
    const { data: session, error: sessionError } = await supabaseClient
      .from('swipe_sessions')
      .insert({
        user_id: user_id,
        swipes_used: 0,
        swipes_purchased: swipe_count,
        session_cost_cents: costCents,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours from now
      })
      .select()
      .single();

    if (sessionError) throw sessionError;

    console.log(`Created swipe session: ${session.id} with ${swipe_count} swipes`);

    // Log the transaction for audit purposes
    await supabaseClient
      .from('concierge_activity_log')
      .insert({
        user_id: user_id,
        activity_type: 'swipe_purchase',
        description: `Purchased ${swipe_count} swipes for $${(costCents / 100).toFixed(2)}`,
        metadata: {
          swipe_count,
          cost_cents: costCents,
          session_id: session.id
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true,
        session_id: session.id,
        swipes_purchased: swipe_count,
        cost_cents: costCents,
        expires_at: session.expires_at
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in purchase-swipe-session:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});