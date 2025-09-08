import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('PayPal config requested');

    const clientId = Deno.env.get('PAYPAL_CLIENT_ID');
    
    if (!clientId) {
      console.log('PayPal client ID not configured');
      return new Response(JSON.stringify({ 
        error: 'PayPal not configured',
        clientId: null 
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    console.log('PayPal client ID found, returning config');
    
    return new Response(JSON.stringify({ 
      clientId,
      environment: Deno.env.get('PAYPAL_ENVIRONMENT') || 'sandbox'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in paypal-config:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      clientId: null 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});