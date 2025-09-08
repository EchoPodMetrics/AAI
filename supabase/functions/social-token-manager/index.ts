import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Helper to log steps for debugging
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SOCIAL-TOKEN-MANAGER] ${step}${detailsStr}`);
};

// Encryption utilities for token protection
class TokenEncryption {
  private static async getEncryptionKey(): Promise<CryptoKey> {
    const keyData = Deno.env.get("TOKEN_ENCRYPTION_KEY");
    if (!keyData) {
      throw new Error("TOKEN_ENCRYPTION_KEY not configured");
    }
    
    // Use the key as seed for deterministic key generation
    const encoder = new TextEncoder();
    const keyBytes = await crypto.subtle.digest("SHA-256", encoder.encode(keyData));
    
    return await crypto.subtle.importKey(
      "raw",
      keyBytes,
      { name: "AES-GCM" },
      false,
      ["encrypt", "decrypt"]
    );
  }

  static async encrypt(plaintext: string): Promise<string> {
    if (!plaintext) return plaintext;
    
    const key = await this.getEncryptionKey();
    const encoder = new TextEncoder();
    const data = encoder.encode(plaintext);
    
    // Generate random IV for each encryption
    const iv = crypto.getRandomValues(new Uint8Array(12));
    
    const encrypted = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      key,
      data
    );
    
    // Combine IV and encrypted data
    const combined = new Uint8Array(iv.length + encrypted.byteLength);
    combined.set(iv);
    combined.set(new Uint8Array(encrypted), iv.length);
    
    // Return base64 encoded result
    return btoa(String.fromCharCode(...combined));
  }

  static async decrypt(encryptedData: string): Promise<string> {
    if (!encryptedData) return encryptedData;
    
    try {
      const key = await this.getEncryptionKey();
      
      // Decode base64
      const combined = new Uint8Array(
        atob(encryptedData).split('').map(char => char.charCodeAt(0))
      );
      
      // Extract IV and encrypted data
      const iv = combined.slice(0, 12);
      const encrypted = combined.slice(12);
      
      const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        encrypted
      );
      
      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      logStep("Decryption failed", { error: error.message });
      throw new Error("Failed to decrypt token");
    }
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Extract JWT from Authorization header for user authentication
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new Error("Missing or invalid authorization header");
    }

    // Create client with anon key to verify user JWT
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: authHeader }
        }
      }
    );

    // Verify user authentication and get authenticated user ID
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      logStep("Authentication failed", { error: authError?.message });
      throw new Error(`Authentication required: ${authError?.message || 'No user found'}`);
    }

    const authenticatedUserId = user.id;
    logStep("User authenticated", { userId: authenticatedUserId });

    // Create service role client for database operations
    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { action, platform, access_token, refresh_token } = await req.json();
    logStep("Request parsed", { action, platform, hasAccessToken: !!access_token });

    // Security: Always use the authenticated user's ID, ignore any user_id in payload
    const secureUserId = authenticatedUserId;

    switch (action) {
      case "store_tokens":
        // Validate required tokens
        if (!access_token) {
          throw new Error("Access token is required");
        }

        // Encrypt tokens before storage
        const encryptedAccessToken = await TokenEncryption.encrypt(access_token);
        const encryptedRefreshToken = refresh_token ? await TokenEncryption.encrypt(refresh_token) : null;

        // Store or update social media tokens securely using service role
        const { error: upsertError } = await serviceClient
          .from('user_social_tokens')
          .upsert({
            user_id: secureUserId,
            platform,
            access_token: encryptedAccessToken,
            refresh_token: encryptedRefreshToken,
            last_rotated_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'user_id,platform'
          });

        if (upsertError) throw upsertError;
        logStep("Tokens stored securely with encryption");

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });

      case "get_tokens":
        // For security, do NOT return raw tokens to the client.
        // Only return metadata so the UI can know if a connection exists.
        const { data: tokenMeta, error: metaError } = await serviceClient
          .from('user_social_tokens')
          .select('last_rotated_at')
          .eq('user_id', secureUserId)
          .eq('platform', platform)
          .maybeSingle();

        if (metaError && metaError.code !== 'PGRST116') throw metaError;
        logStep("Token metadata retrieved", { exists: !!tokenMeta });

        return new Response(JSON.stringify({ 
          success: true,
          has_tokens: !!tokenMeta,
          last_rotated_at: tokenMeta?.last_rotated_at ?? null
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });

      case "rotate_tokens":
        // Validate required tokens
        if (!access_token) {
          throw new Error("Access token is required for rotation");
        }

        // Encrypt new tokens
        const newEncryptedAccessToken = await TokenEncryption.encrypt(access_token);
        const newEncryptedRefreshToken = refresh_token ? await TokenEncryption.encrypt(refresh_token) : null;

        // Rotate expired tokens for authenticated user
        const { error: rotateError } = await serviceClient
          .from('user_social_tokens')
          .update({
            access_token: newEncryptedAccessToken,
            refresh_token: newEncryptedRefreshToken,
            last_rotated_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('user_id', secureUserId)
          .eq('platform', platform);

        if (rotateError) throw rotateError;
        logStep("Tokens rotated with encryption");

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });

      case "delete_tokens":
        // Delete tokens when user disconnects (authenticated user only)
        const { error: deleteError } = await serviceClient
          .from('user_social_tokens')
          .delete()
          .eq('user_id', secureUserId)
          .eq('platform', platform);

        if (deleteError) throw deleteError;
        logStep("Tokens deleted securely");

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        });

      default:
        throw new Error(`Invalid action: ${action}`);
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in social-token-manager", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});