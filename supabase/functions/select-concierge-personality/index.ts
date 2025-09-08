import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SELECT-CONCIERGE] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { order_id, personality_id, user_id } = await req.json();
    
    logStep('Processing concierge selection', { order_id, personality_id, user_id });

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get PayPal access token and capture order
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
      logStep('PayPal auth error', authData);
      throw new Error('Failed to get PayPal access token');
    }

    // Capture the order
    const captureResponse = await fetch(`${base}/v2/checkout/orders/${order_id}/capture`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authData.access_token}`,
        'Content-Type': 'application/json',
      },
    });

    const captureData = await captureResponse.json();
    
    if (!captureResponse.ok) {
      logStep('PayPal capture error', captureData);
      throw new Error('Failed to capture PayPal payment');
    }

    logStep('PayPal payment captured successfully', { captureId: captureData.id });

    // Get personality details and pricing
    const { data: personality, error: personalityError } = await supabase
      .from('concierge_personalities')
      .select('*')
      .eq('id', personality_id)
      .single();

    if (personalityError || !personality) {
      throw new Error('Personality not found');
    }

    // Deactivate any existing active selections for this user
    await supabase
      .from('user_concierge_selections')
      .update({ is_active: false })
      .eq('user_id', user_id)
      .eq('is_active', true);

    // Create new selection record
    const { data: selection, error: selectionError } = await supabase
      .from('user_concierge_selections')
      .insert({
        user_id: user_id,
        personality_id: personality_id,
        is_active: true,
        price_paid: personality.price || 199,
        payment_method: 'paypal',
        selected_at: new Date().toISOString()
      })
      .select()
      .single();

    if (selectionError) {
      logStep('Error creating selection', selectionError);
      throw new Error('Failed to create selection record');
    }

    // Update onboarding progress
    await supabase
      .from('onboarding_progress')
      .upsert({
        user_id: user_id,
        current_step: 'subscription',
        has_selected_concierge: true,
        completed_steps: ['signup', 'profile', 'concierge'],
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });

    logStep('Concierge selection completed successfully', { 
      selectionId: selection.id,
      personalityName: personality.name 
    });

    return new Response(
      JSON.stringify({ 
        success: true,
        selection_id: selection.id,
        personality_name: personality.name,
        capture_id: captureData.id
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );

  } catch (error) {
    logStep('Error in select-concierge-personality', { error: error.message });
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
});