import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const URL = Deno.env.get("SUPABASE_URL")!;
const SR_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const APP_BASE_URL = Deno.env.get("APP_BASE_URL") ?? "https://amorifyai-online.lovable.app";

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Parse URL parameters
    const url = new URL(req.url);
    const orderId = url.searchParams.get('token');
    const productSlug = url.searchParams.get('product');
    const userId = url.searchParams.get('user_id');
    
    if (!orderId || !productSlug) {
      return new Response("Missing parameters", { status: 400, headers: corsHeaders });
    }

    // Capture the payment
    const captureResponse = await fetch(`${APP_BASE_URL}/functions/v1/capture-one-time-payment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        orderId,
        productSlug,
        userId
      })
    });

    const captureResult = await captureResponse.json();

    if (captureResult.ok) {
      // Redirect to success page with purchase confirmation
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders,
          'Location': `${APP_BASE_URL}/profile-assistance?purchase=success&product=${productSlug}`
        }
      });
    } else {
      // Redirect to error page
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders,
          'Location': `${APP_BASE_URL}/profile-assistance?purchase=error&message=${encodeURIComponent(captureResult.error)}`
        }
      });
    }
  } catch (e) {
    console.error('Error in paypal-success-redirect:', e);
    return new Response(null, {
      status: 302,
      headers: {
        ...corsHeaders,
        'Location': `${APP_BASE_URL}/profile-assistance?purchase=error&message=${encodeURIComponent(String(e))}`
      }
    });
  }
});