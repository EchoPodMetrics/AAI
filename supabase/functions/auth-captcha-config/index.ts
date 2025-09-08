// Returns the public hCaptcha site key so the frontend can render the captcha widget
// CORS is enabled and JWT is not required (configured in supabase/config.toml)

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const siteKey = Deno.env.get("HCAPTCHA_SITE_KEY");
    
    console.log("auth-captcha-config v3 - site key exists:", !!siteKey, "length:", siteKey?.length || 0, "ts:", new Date().toISOString());
    
    if (!siteKey) {
      console.log("No hCaptcha site key configured");
      return new Response(JSON.stringify({ siteKey: null }), {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
          ...corsHeaders,
        },
        status: 200,
      });
    }

    return new Response(JSON.stringify({ siteKey }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        ...corsHeaders,
      },
      status: 200,
    });
  } catch (e) {
    console.error("Error in auth-captcha-config:", e);
    return new Response(JSON.stringify({ error: "failed_to_load_captcha_config" }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        ...corsHeaders,
      },
      status: 500,
    });
  }
});