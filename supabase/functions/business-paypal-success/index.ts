import { serve } from "https://deno.land/std@0.208.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  try {
    const url = new URL(req.url);
    const bookingId = url.searchParams.get('booking_id');
    const token = url.searchParams.get('token'); // PayPal order token
    
    if (!bookingId || !token) {
      throw new Error('Missing required parameters');
    }

    console.log('Processing PayPal authorization success for booking:', bookingId);

    // Initialize Supabase service client
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Update booking status to authorized
    const { error: updateError } = await supabaseService
      .from('business_booking_fees')
      .update({ 
        payment_status: 'paypal_authorized'
      })
      .eq('id', bookingId)
      .eq('paypal_order_id', token);

    if (updateError) {
      console.error('Error updating booking status:', updateError);
      throw new Error('Failed to update booking status');
    }

    console.log('Business PayPal authorization completed for booking:', bookingId);

    // Return success page
    return new Response(createSuccessHTML(), {
      headers: { ...corsHeaders, 'Content-Type': 'text/html' },
    });

  } catch (error) {
    console.error('Error in business-paypal-success:', error);
    return new Response(createErrorHTML(error.message), {
      headers: { ...corsHeaders, 'Content-Type': 'text/html' },
      status: 500,
    });
  }
});

function createSuccessHTML(): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>AmorifyAI - Authorization Successful</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; text-align: center; line-height: 1.6; }
        .success { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; border-radius: 12px; margin: 20px 0; }
        .content { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 25px; border-radius: 8px; margin: 20px 0; }
        .highlight { background: white; padding: 15px; border-radius: 6px; margin: 15px 0; }
        .icon { font-size: 48px; margin-bottom: 15px; }
      </style>
    </head>
    <body>
      <div class="success">
        <div class="icon">✅</div>
        <h1>Payment Authorization Successful!</h1>
        <p>Thank you for agreeing to work with AmorifyAI</p>
      </div>

      <div class="content">
        <h2>What Happens Next</h2>
        
        <div class="highlight">
          <h3>🔄 Immediate Next Steps</h3>
          <p>We'll now connect you directly with the client to finalize booking details and scheduling.</p>
        </div>

        <div class="highlight">
          <h3>💳 Payment Processing</h3>
          <p><strong>Important:</strong> Your finder's fee will only be charged <em>after</em> the service is successfully completed. If the client cancels or doesn't show up, no charge will be processed.</p>
        </div>

        <div class="highlight">
          <h3>📞 Client Contact</h3>
          <p>You should receive contact information and booking details within the next few minutes. Please check your email regularly.</p>
        </div>
      </div>

      <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3>Need Help?</h3>
        <p>If you have any questions about this booking or our process, please contact AmorifyAI support.</p>
        <p style="font-size: 14px; color: #6b7280;">
          <strong>Launch Pricing:</strong> You're getting our introductory rate of 1% or $1 minimum finder's fee. 
          This special pricing is available for early partners like yourself.
        </p>
      </div>

      <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
        You can safely close this window. Thank you for partnering with AmorifyAI!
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
      <title>AmorifyAI - Authorization Error</title>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { font-family: Arial, sans-serif; max-width: 500px; margin: 50px auto; padding: 20px; text-align: center; }
        .error { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; padding: 20px; border-radius: 8px; }
      </style>
    </head>
    <body>
      <div class="error">
        <h2>⚠️ Authorization Error</h2>
        <p>${message}</p>
        <p>Please contact AmorifyAI support for assistance.</p>
      </div>
    </body>
    </html>
  `;
}