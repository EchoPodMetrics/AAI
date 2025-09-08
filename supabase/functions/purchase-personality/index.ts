import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client with service role key
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Get user from authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header provided');
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) {
      throw new Error('Invalid authentication token');
    }

    const { personality_type, avatar_id, voice_id } = await req.json();

    if (!personality_type) {
      throw new Error('personality_type is required');
    }

    // Check if user already has this personality
    const { data: existingSelection, error: selectionError } = await supabase
      .from('user_concierge_selections')
      .select('*')
      .eq('user_id', userData.user.id)
      .eq('personality_id', personality_type)
      .eq('is_active', true)
      .maybeSingle();

    if (selectionError) {
      console.error('Error checking existing selection:', selectionError);
      throw new Error('Failed to check existing personality selection');
    }

    if (existingSelection) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: 'You already have this personality selected' 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Create new personality selection
    const { data: newSelection, error: insertError } = await supabase
      .from('user_concierge_selections')
      .insert({
        user_id: userData.user.id,
        personality_id: personality_type,
        is_active: true,
        price_paid: 100, // $1.00 in cents
        payment_method: 'subscription'
      })
      .select()
      .single();

    if (insertError) {
      console.error('Error creating personality selection:', insertError);
      throw new Error('Failed to purchase personality');
    }

    // Track the personality change/purchase
    const { error: changeError } = await supabase
      .from('user_personality_changes')
      .insert({
        user_id: userData.user.id,
        personality_type: personality_type,
        avatar_id: avatar_id || null,
        voice_id: voice_id || null,
        change_type: 'purchase',
        cost_cents: 100
      });

    if (changeError) {
      console.error('Error tracking personality change:', changeError);
      // Don't fail the purchase if tracking fails
    }

    // Log the activity
    const { error: logError } = await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userData.user.id,
        activity_type: 'personality_purchase',
        description: `Purchased ${personality_type} personality for $1/month`,
        metadata: {
          personality_type,
          avatar_id,
          voice_id,
          price_paid: 100
        }
      });

    if (logError) {
      console.error('Error logging activity:', logError);
      // Don't fail the purchase if logging fails
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        selection: newSelection,
        message: 'Personality purchased successfully!' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in purchase-personality function:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Internal server error' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});