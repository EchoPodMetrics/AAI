import { serve } from "https://deno.land/std@0.208.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { plan_id, amount, currency_code } = await req.json();
    const currency = (currency_code || 'USD').toUpperCase();
    
    console.log('Creating PayPal order for plan:', plan_id, 'amount:', amount);

    // Get PayPal access token
    const clientId = Deno.env.get('PAYPAL_CLIENT_ID');
    const clientSecret = Deno.env.get('PAYPAL_CLIENT_SECRET');
    const paypalEnvironment = Deno.env.get('PAYPAL_ENVIRONMENT') || 'sandbox'; // sandbox or live
    
    if (!clientId || !clientSecret) {
      throw new Error('PayPal credentials not configured');
    }

    const base = paypalEnvironment === 'sandbox' 
      ? 'https://api-m.sandbox.paypal.com'
      : 'https://api-m.paypal.com';

    // Get access token
    const authResponse = await fetch(`${base}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });

    const authData = await authResponse.json();
    
    if (!authResponse.ok) {
      console.error('PayPal auth error:', authData);
      throw new Error('Failed to get PayPal access token');
    }

    // Create order
    const orderResponse = await fetch(`${base}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: currency,
            value: (amount / 100).toFixed(2) // Convert from cents back to dollars
          },
          description: `AmorifyAI Subscription - Plan ${plan_id}`
        }],
        application_context: {
          return_url: `${req.headers.get('origin')}/subscription?status=success&source=paypal`,
          cancel_url: `${req.headers.get('origin')}/subscription?status=cancelled&source=paypal`,
          brand_name: 'AmorifyAI',
          user_action: 'PAY_NOW'
        }
      }),
    });

    const orderData = await orderResponse.json();
    
    if (!orderResponse.ok) {
      console.error('PayPal order creation error:', orderData);
      throw new Error('Failed to create PayPal order');
    }

    console.log('PayPal order created successfully:', orderData.id);

    return new Response(
      JSON.stringify({ 
        id: orderData.id,
        status: orderData.status 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );

  } catch (error) {
    console.error('Error creating PayPal order:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    );
  }
})