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
    const token = url.searchParams.get('token');
    
    if (!token) {
      throw new Error('Agreement token required');
    }

    console.log('Processing business agreement for token:', token);

    // Initialize Supabase service client
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Find booking fee record by token
    const { data: bookingFee, error: fetchError } = await supabaseService
      .from('business_booking_fees')
      .select('*')
      .eq('business_agreement_token', token)
      .eq('payment_status', 'pending_business_approval')
      .single();

    if (fetchError || !bookingFee) {
      throw new Error('Invalid or expired agreement token');
    }

    // If already agreed, redirect to payment
    if (bookingFee.business_agreed_at) {
      return createPaymentRedirect(bookingFee);
    }

    // Handle POST request (business agreeing)
    if (req.method === 'POST') {
      // Update record with agreement timestamp
      const { error: updateError } = await supabaseService
        .from('business_booking_fees')
        .update({ 
          business_agreed_at: new Date().toISOString(),
          payment_status: 'business_agreed'
        })
        .eq('id', bookingFee.id);

      if (updateError) {
        throw new Error('Failed to record agreement');
      }

      return createPaymentRedirect(bookingFee);
    }

    // GET request - show agreement page
    return new Response(createAgreementHTML(bookingFee), {
      headers: { ...corsHeaders, 'Content-Type': 'text/html' },
    });

  } catch (error) {
    console.error('Error in business-fee-agreement:', error);
    return new Response(createErrorHTML(error.message), {
      headers: { ...corsHeaders, 'Content-Type': 'text/html' },
      status: 400,
    });
  }
});

function createPaymentRedirect(bookingFee: any) {
  // Create PayPal payment authorization for the finder's fee
  const paypalUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/business-paypal-auth?booking_id=${bookingFee.id}`;
  
  return new Response(null, {
    status: 302,
    headers: {
      ...corsHeaders,
      'Location': paypalUrl
    }
  });
}

function createAgreementHTML(bookingFee: any): string {
  const finderFeeDisplay = `$${Number(bookingFee.finder_fee_amount).toFixed(2)} (${Number(bookingFee.finder_fee_percentage).toFixed(1)}%)`;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>AmorifyAI - Service Booking Agreement</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; line-height: 1.6; }
        .header { background: linear-gradient(135deg, #2563eb, #1d4ed8); color: white; padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 30px; }
        .content { background: #f8fafc; padding: 30px; border-radius: 8px; margin: 20px 0; }
        .highlight { background: #eff6ff; padding: 15px; border-left: 4px solid #2563eb; margin: 20px 0; }
        .fee-box { background: white; border: 2px solid #2563eb; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
        .btn { background: #2563eb; color: white; padding: 15px 30px; border: none; border-radius: 6px; font-size: 16px; font-weight: bold; cursor: pointer; width: 100%; margin: 10px 0; }
        .btn:hover { background: #1d4ed8; }
        .terms { font-size: 14px; color: #6b7280; margin: 20px 0; }
        .small { font-size: 12px; color: #9ca3af; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>🤝 Service Booking Agreement</h1>
        <p>AmorifyAI Personal Assistant Platform</p>
      </div>

      <div class="content">
        <h2>Booking Request Details</h2>
        <p><strong>Business:</strong> ${bookingFee.business_name}</p>
        <p><strong>Service Type:</strong> ${bookingFee.service_type}</p>
        <p><strong>Booking Value:</strong> $${Number(bookingFee.booking_amount).toFixed(2)}</p>
      </div>

      <div class="fee-box">
        <h3>Finder's Fee</h3>
        <div style="font-size: 24px; font-weight: bold; color: #2563eb; margin: 10px 0;">
          ${finderFeeDisplay}
        </div>
        <p class="small"><strong>Launch Pricing:</strong> 1% or $1 minimum (whichever is greater)</p>
      </div>

      <div class="highlight">
        <h3>Important Terms:</h3>
        <ul>
          <li><strong>Fee Collection:</strong> The finder's fee will only be charged <em>after</em> successful service completion</li>
          <li><strong>No-Show Protection:</strong> If the client cancels or doesn't show up, no fee will be processed</li>
          <li><strong>Payment Method:</strong> Fee authorization via PayPal (secure)</li>
          <li><strong>Direct Contact:</strong> We'll connect you directly with the client after agreement</li>
        </ul>
      </div>

      <form method="POST" style="text-align: center; margin: 30px 0;">
        <button type="submit" class="btn">
          ✅ I Agree - Proceed to Payment Authorization
        </button>
      </form>

      <div class="terms">
        <p><strong>By clicking "I Agree" you confirm:</strong></p>
        <ul>
          <li>You accept this booking request</li>
          <li>You agree to the finder's fee structure</li>
          <li>You authorize PayPal payment collection upon successful service completion</li>
          <li>You understand the fee is only charged if the service is completed</li>
        </ul>
      </div>

      <p class="small">
        This agreement is between your business and AmorifyAI. 
        Questions? Contact our support team.
      </p>
    </body>
    </html>
  `;
}

function createErrorHTML(message: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>AmorifyAI - Agreement Error</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: Arial, sans-serif; max-width: 500px; margin: 50px auto; padding: 20px; text-align: center; }
        .error { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; padding: 20px; border-radius: 8px; }
      </style>
    </head>
    <body>
      <div class="error">
        <h2>⚠️ Agreement Error</h2>
        <p>${message}</p>
        <p>Please contact AmorifyAI support if you believe this is an error.</p>
      </div>
    </body>
    </html>
  `;
}