import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");
    const token = authHeader.replace("Bearer ", "");

    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError) throw authError;
    const user = authData.user;
    if (!user) throw new Error("Not authenticated");

    const { chargeIds } = await req.json();
    if (!Array.isArray(chargeIds) || chargeIds.length === 0) {
      throw new Error("chargeIds array is required");
    }

    // Ensure the charges belong to the user, then mark as completed
    const { data: charges, error: fetchError } = await supabase
      .from('concierge_request_charges')
      .select('id')
      .in('id', chargeIds)
      .eq('user_id', user.id);

    if (fetchError) throw fetchError;
    if (!charges || charges.length === 0) throw new Error('No matching charges found for user');

    const validIds = charges.map((c: any) => c.id);
    const { error: updateError } = await supabase
      .from('concierge_request_charges')
      .update({ payment_status: 'completed' })
      .in('id', validIds);

    if (updateError) throw updateError;

    return new Response(JSON.stringify({ success: true, updated: validIds.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('concierge-mark-charges-paid error:', error);
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});