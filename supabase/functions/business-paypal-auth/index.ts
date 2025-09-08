import { serve } from "https://deno.land/std@0.208.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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
    const url = new URL(req.url);
    const bookingId = url.searchParams.get('booking_id');
    
    if (!bookingId) {
      throw new Error('Booking ID required');
    }

    console.log('Creating PayPal authorization for booking:', bookingId);

    // Initialize Supabase service client
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Get booking fee details
    const { data: bookingFee, error: fetchError } = await supabaseService
      .from('business_booking_fees')
      .select('*')
      .eq('id', bookingId)
      .eq('payment_status', 'business_agreed')
      .single();

    if (fetchError || !bookingFee) {
      throw new Error('Invalid booking or business has not agreed yet');
    }

    // Get PayPal access token
    const clientId = Deno.env.get('PAYPAL_CLIENT_ID');
    const clientSecret = Deno.env.get('PAYPAL_CLIENT_SECRET');
    const paypalEnvironment = Deno.env.get('PAYPAL_ENVIRONMENT') || 'sandbox';
    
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

    // Create PayPal order for authorization (not immediate capture)
    const orderResponse = await fetch(`${base}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authData.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'AUTHORIZE', // Changed from CAPTURE to AUTHORIZE
        purchase_units: [{
          amount: {
            currency_code: 'USD',
            value: bookingFee.finder_fee_amount.toFixed(2)
          },
          description: `AmorifyAI Finder's Fee - ${bookingFee.service_type}`,
          custom_id: bookingFee.id
        }],
        application_context: {
          return_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/business-paypal-success?booking_id=${bookingId}`,
          cancel_url: `${Deno.env.get('SUPABASE_URL')}/functions/v1/business-paypal-cancel?booking_id=${bookingId}`,
          user_action: 'PAY_NOW'
        }
      }),
    });

    const orderData = await orderResponse.json();
    
    if (!orderResponse.ok) {
      console.error('PayPal order creation error:', orderData);
      throw new Error('Failed to create PayPal authorization');
    }

    console.log('PayPal authorization order created:', orderData.id);

    // Update booking record with PayPal order ID
    const { error: updateError } = await supabaseService
      .from('business_booking_fees')
      .update({ 
        paypal_order_id: orderData.id,
        payment_status: 'paypal_authorization_pending'
      })
      .eq('id', bookingId);

    if (updateError) {
      console.error('Error updating booking with PayPal order ID:', updateError);
    }

    // Redirect to PayPal for authorization
    const approvalUrl = orderData.links.find((link: any) => link.rel === 'approve')?.href;
    
    if (!approvalUrl) {
      throw new Error('PayPal approval URL not found');
    }

    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        'Location': approvalUrl
      }
    });

  } catch (error) {
    console.error('Error in business-paypal-auth:', error);
    return new Response(createErrorHTML(error.message), {
      headers: { ...corsHeaders, 'Content-Type': 'text/html' },
      status: 500,
    });
  }
});

function createErrorHTML(message: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>AmorifyAI - Payment Error</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: Arial, sans-serif; max-width: 500px; margin: 50px auto; padding: 20px; text-align: center; }
        .error { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; padding: 20px; border-radius: 8px; }
      </style>
    </head>
    <body>
      <div class="error">
        <h2>⚠️ Payment Authorization Error</h2>
        <p>${message}</p>
        <p>Please contact AmorifyAI support for assistance.</p>
      </div>
    </body>
    </html>
  `;
}