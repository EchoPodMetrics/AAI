import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import Stripe from "https://esm.sh/stripe@14.21.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RevealRequest {
  targetUserId: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;

    if (!user?.email) {
      throw new Error('User not authenticated');
    }

    const { targetUserId }: RevealRequest = await req.json();

    // Check if already revealed
    const { data: existingReveal } = await supabaseClient
      .from('verification_reveals')
      .select('*')
      .eq('requester_id', user.id)
      .eq('target_user_id', targetUserId)
      .single();

    if (existingReveal?.payment_status === 'completed') {
      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Already revealed',
          alreadyRevealed: true 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Stripe payment session
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2023-10-16',
    });

    const session = await stripe.checkout.sessions.create({
      customer_email: user.email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { 
              name: 'Verification Status Reveal',
              description: 'Reveal detailed verification status of your match'
            },
            unit_amount: 500, // $5.00
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${req.headers.get('origin')}/matches?verification_revealed=true`,
      cancel_url: `${req.headers.get('origin')}/matches`,
      metadata: {
        requester_id: user.id,
        target_user_id: targetUserId,
        service_type: 'verification_reveal'
      }
    });

    // Record the payment intent
    await supabaseClient
      .from('verification_reveals')
      .upsert({
        requester_id: user.id,
        target_user_id: targetUserId,
        payment_amount: 5.00,
        payment_status: 'pending'
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        paymentUrl: session.url 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in reveal-verification-status:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});