import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.1";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Supabase clients for logging (service role) and optional user lookup
const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const supabaseAnon = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
const supabaseService = createClient(supabaseUrl, supabaseServiceRoleKey, { auth: { persistSession: false } });

interface EmailRequest {
  to: string;
  subject: string;
  html: string;
  template?: 'welcome' | 'verification' | 'match_notification' | 'password_reset' | 'subscription_confirmation';
  templateData?: Record<string, any>;
}

const getEmailTemplate = (template: string, data: Record<string, any> = {}) => {
  const templates = {
    welcome: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fef7f0;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #d946ef; margin: 0;">Welcome to AmorifyAI! 💕</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <h2 style="color: #374151; margin-bottom: 20px;">Hi ${data.name || 'there'}!</h2>
          <p style="color: #6b7280; line-height: 1.6; margin-bottom: 20px;">
            Welcome to AmorifyAI - where AI meets authentic connections! We're thrilled to have you join our community of people seeking meaningful relationships.
          </p>
          <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #d946ef; margin-bottom: 15px;">Next Steps:</h3>
            <ul style="color: #6b7280; margin: 0; padding-left: 20px;">
              <li style="margin-bottom: 8px;">Complete your profile to get better matches</li>
              <li style="margin-bottom: 8px;">Upload photos that represent the real you</li>
              <li style="margin-bottom: 8px;">Set your matching preferences</li>
              <li style="margin-bottom: 8px;">Start exploring your daily matches</li>
            </ul>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.loginUrl || 'https://amorifyai.com/login'}" 
               style="background: linear-gradient(135deg, #d946ef, #f59e0b); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 8px; 
                      font-weight: bold;
                      display: inline-block;">
              Complete Your Profile
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 14px; text-align: center; margin-top: 30px;">
            Need help? Reply to this email or visit our help center.
          </p>
        </div>
      </div>
    `,
    verification: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fef7f0;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #d946ef; margin: 0;">Verify Your Email 📧</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <h2 style="color: #374151; margin-bottom: 20px;">Almost there!</h2>
          <p style="color: #6b7280; line-height: 1.6; margin-bottom: 30px;">
            Please click the button below to verify your email address and activate your AmorifyAI account.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.verificationUrl}" 
               style="background: linear-gradient(135deg, #d946ef, #f59e0b); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 8px; 
                      font-weight: bold;
                      display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 14px; text-align: center;">
            This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.
          </p>
        </div>
      </div>
    `,
    match_notification: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fef7f0;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #d946ef; margin: 0;">You Have a New Match! 🎉</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <h2 style="color: #374151; margin-bottom: 20px;">Congratulations!</h2>
          <p style="color: #6b7280; line-height: 1.6; margin-bottom: 20px;">
            You've matched with ${data.matchName || 'someone special'}! Your profiles are compatible and they're interested in connecting with you.
          </p>
          <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
            <p style="color: #d946ef; font-weight: bold; margin: 0;">
              Compatibility Score: ${data.compatibilityScore || 'High'}
            </p>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.messageUrl || 'https://amorifyai.com/messages'}" 
               style="background: linear-gradient(135deg, #d946ef, #f59e0b); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 8px; 
                      font-weight: bold;
                      display: inline-block;">
              Start Conversation
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 14px; text-align: center;">
            Don't wait too long - first impressions matter!
          </p>
        </div>
      </div>
    `,
    password_reset: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fef7f0;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #d946ef; margin: 0;">Reset Your Password 🔐</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <h2 style="color: #374151; margin-bottom: 20px;">Password Reset Request</h2>
          <p style="color: #6b7280; line-height: 1.6; margin-bottom: 30px;">
            We received a request to reset your password. Click the button below to create a new password.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.resetUrl}" 
               style="background: linear-gradient(135deg, #d946ef, #f59e0b); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 8px; 
                      font-weight: bold;
                      display: inline-block;">
              Reset Password
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 14px; text-align: center;">
            This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
          </p>
        </div>
      </div>
    `,
    subscription_confirmation: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fef7f0;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #d946ef; margin: 0;">Welcome to ${data.planName || 'Premium'}! 🌟</h1>
        </div>
        <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <h2 style="color: #374151; margin-bottom: 20px;">Thank you for upgrading!</h2>
          <p style="color: #6b7280; line-height: 1.6; margin-bottom: 20px;">
            Your ${data.planName || 'Premium'} subscription is now active. Enjoy all the enhanced features to find your perfect match!
          </p>
          <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #d946ef; margin-bottom: 15px;">Your Premium Features:</h3>
            <ul style="color: #6b7280; margin: 0; padding-left: 20px;">
              <li style="margin-bottom: 8px;">Unlimited daily matches</li>
              <li style="margin-bottom: 8px;">Advanced AI concierge services</li>
              <li style="margin-bottom: 8px;">Priority customer support</li>
              <li style="margin-bottom: 8px;">Enhanced profile visibility</li>
              <li style="margin-bottom: 8px;">Detailed compatibility insights</li>
            </ul>
          </div>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${data.dashboardUrl || 'https://amorifyai.com/matches'}" 
               style="background: linear-gradient(135deg, #d946ef, #f59e0b); 
                      color: white; 
                      padding: 15px 30px; 
                      text-decoration: none; 
                      border-radius: 8px; 
                      font-weight: bold;
                      display: inline-block;">
              Explore Premium Features
            </a>
          </div>
          <p style="color: #9ca3af; font-size: 14px; text-align: center;">
            Next billing date: ${data.nextBillingDate || 'Next month'} | Amount: ${data.amount || '$19.99'}
          </p>
        </div>
      </div>
    `
  };
  
  return templates[template as keyof typeof templates] || '';
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Track email delivery status in DB
  let logId: string | null = null;

  try {
    const { to, subject, html, template, templateData }: EmailRequest = await req.json();

    // Optional: resolve authenticated user from bearer token
    let userId: string | null = null;
    const authHeader = req.headers.get('Authorization') || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '');
      try {
        const { data } = await supabaseAnon.auth.getUser(token);
        userId = data.user?.id ?? null;
      } catch (_) {
        // ignore auth resolution failures
      }
    }

    // Insert initial pending log
    const { data: logInsert } = await supabaseService
      .from('email_delivery_logs')
      .insert({
        user_id: userId,
        email_type: template ?? 'custom',
        recipient_email: to,
        template_used: template ?? null,
        delivery_status: 'pending',
        metadata: { subject }
      })
      .select('id')
      .maybeSingle();

    if (logInsert?.id) logId = logInsert.id as string;

    // Use template if provided, otherwise use custom HTML
    const emailHtml = template ? getEmailTemplate(template, templateData || {}) : html;

    const emailResponse = await resend.emails.send({
      from: "AmorifyAI <noreply@amorifyai.com>",
      to: [to],
      subject: subject,
      html: emailHtml,
    });

    // Update log to sent
    if (logId) {
      await supabaseService
        .from('email_delivery_logs')
        .update({
          delivery_status: 'sent',
          delivered_at: new Date().toISOString(),
          provider_message_id: emailResponse.data?.id ?? null,
        })
        .eq('id', logId);
    }

    console.log("Production email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ 
      success: true, 
      messageId: emailResponse.data?.id,
      message: "Email sent successfully" 
    }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in production email function:", error);

    // Update log to failed if we have a log id
    if (logId) {
      try {
        await supabaseService
          .from('email_delivery_logs')
          .update({
            delivery_status: 'failed',
            error_message: String(error?.message ?? error),
          })
          .eq('id', logId);
      } catch (_) {
        // ignore logging errors
      }
    }

    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        details: "Check RESEND_API_KEY environment variable" 
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);