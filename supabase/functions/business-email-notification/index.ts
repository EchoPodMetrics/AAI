import { serve } from "https://deno.land/std@0.208.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Resend } from "npm:resend@2.0.0"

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
    const { 
      business_name, 
      business_email, 
      business_phone,
      service_type, 
      booking_amount, 
      booking_details,
      user_name 
    } = await req.json();

    console.log('Sending business notification email to:', business_email);

    // Initialize Supabase client for authentication
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Authenticate user
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error('Authentication required');
    }

    // Calculate finder fee (1% or $1 minimum for launch)
    const finderFeeAmount = Math.max(booking_amount * 0.01, 1.00);
    const finderFeePercentage = (finderFeeAmount / booking_amount) * 100;

    // Generate business agreement token
    const agreementToken = crypto.randomUUID();
    const agreementUrl = `${Deno.env.get('SUPABASE_URL')}/functions/v1/business-fee-agreement?token=${agreementToken}`;

    // Store booking fee record
    const supabaseService = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: bookingFee, error: insertError } = await supabaseService
      .from('business_booking_fees')
      .insert({
        user_id: user.id,
        business_name,
        business_email,
        business_phone,
        service_type,
        booking_amount,
        finder_fee_percentage: finderFeePercentage,
        finder_fee_amount: finderFeeAmount,
        business_agreement_token: agreementToken,
        payment_status: 'pending_business_approval'
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error storing booking fee:', insertError);
      throw new Error('Failed to store booking details');
    }

    // Initialize Resend
    const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

    // Send email to business
    const emailResponse = await resend.emails.send({
      from: 'AmorifyAI Concierge <noreply@amorifyai.com>',
      to: [business_email],
      subject: `New Service Booking Request from AmorifyAI - ${service_type}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2563eb;">New Booking Request from AmorifyAI</h2>
          
          <p>Hello ${business_name},</p>
          
          <p>We are AmorifyAI, an AI-powered personal assistant platform. We have a client who would like to use your business services.</p>
          
          <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Booking Details:</h3>
            <p><strong>Service Type:</strong> ${service_type}</p>
            <p><strong>Estimated Value:</strong> $${booking_amount.toFixed(2)}</p>
            <p><strong>Client Contact:</strong> ${user_name}</p>
            ${booking_details ? `<p><strong>Additional Details:</strong> ${booking_details}</p>` : ''}
          </div>
          
          <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #2563eb;">
            <h3 style="margin-top: 0;">Finder's Fee Information:</h3>
            <p>If you're interested in accepting this booking, we require a finder's fee of:</p>
            <p style="font-size: 18px; font-weight: bold; color: #2563eb;">
              $${finderFeeAmount.toFixed(2)} (${finderFeePercentage.toFixed(1)}% of booking value)
            </p>
            <p style="font-size: 14px; color: #6b7280;">
              <strong>Important:</strong> This fee will only be charged if the booking is completed successfully. 
              If the client cancels or does not show up, no fee will be processed.
            </p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${agreementUrl}" 
               style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">
              Accept Booking & Agree to Terms
            </a>
          </div>
          
          <div style="background: #f9fafb; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <h4 style="margin-top: 0;">How it works:</h4>
            <ol style="margin: 0; padding-left: 20px;">
              <li>Click the button above to confirm your agreement</li>
              <li>You'll be redirected to authorize the finder's fee payment</li>
              <li>We'll connect you directly with the client</li>
              <li>After successful service completion, the fee is automatically processed</li>
            </ol>
          </div>
          
          <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
            This is an automated message from AmorifyAI. If you have any questions, please contact our support team.
          </p>
        </div>
      `,
    });

    console.log('Business notification email sent:', emailResponse.data?.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        booking_fee_id: bookingFee.id,
        agreement_token: agreementToken,
        finder_fee_amount: finderFeeAmount
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );

  } catch (error) {
    console.error('Error in business-email-notification:', error);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    );
  }
})