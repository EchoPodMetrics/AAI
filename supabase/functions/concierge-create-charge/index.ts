import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (msg: string, extra?: any) => console.log(`[CREATE-CHARGE] ${msg}`, extra ?? "");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    log("start");
    const { personality_id, request_type, request_details, amount } = await req.json();

    // Validate input
    if (!personality_id || !request_type) {
      throw new Error("Missing required fields: personality_id, request_type");
    }

    // 1) Get authenticated user from token using anon client
    const anon = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await anon.auth.getUser(token);
    if (userError || !userData.user?.id) throw new Error("Not authenticated");
    const userId = userData.user.id;

    // 2) Use service role to insert the charge
    const service = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const chargeAmount = typeof amount === 'number' ? amount : 1.00;

    const { error: insertError } = await service
      .from('concierge_request_charges')
      .insert({
        user_id: userId,
        personality_id,
        request_type,
        request_details: request_details ?? {},
        charge_amount: chargeAmount,
        payment_status: 'pending'
      });

    if (insertError) throw insertError;

    log("charge created", { userId, request_type });
    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (e: any) {
    log("error", e?.message || e);
    return new Response(JSON.stringify({ success: false, error: e?.message || String(e) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
