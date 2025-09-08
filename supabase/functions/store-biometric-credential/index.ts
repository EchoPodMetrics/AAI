import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { 
      user_id, 
      credential_id, 
      credential_type, 
      public_key, 
      authenticator_data 
    } = await req.json();

    if (!user_id || !credential_id || !credential_type) {
      throw new Error("Missing required fields");
    }

    console.log(`Storing ${credential_type} credential for user ${user_id}`);

    // Deactivate any existing credentials of the same type
    await supabaseClient
      .from('user_biometric_credentials')
      .update({ is_active: false })
      .eq('user_id', user_id)
      .eq('credential_type', credential_type);

    // Store the new credential
    const { data, error } = await supabaseClient
      .from('user_biometric_credentials')
      .insert({
        user_id,
        credential_id,
        credential_type,
        public_key_data: public_key,
        authenticator_data: authenticator_data,
        is_active: true,
        enrolled_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    console.log(`Successfully stored ${credential_type} credential`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        credential_id: data.id,
        message: `${credential_type} credential stored successfully` 
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error storing biometric credential:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});