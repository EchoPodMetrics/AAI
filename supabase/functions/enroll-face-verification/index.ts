import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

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

    const { user_id, face_image } = await req.json();

    if (!user_id || !face_image) {
      throw new Error("User ID and face image are required");
    }

    console.log(`Enrolling face verification for user ${user_id}`);

    // Use OpenAI's vision API to analyze and encode the face image
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [
          {
            role: 'system',
            content: 'You are a face analysis expert. Analyze the provided face image and extract key facial features for biometric authentication. Provide detailed facial measurements and characteristics that can be used for identity verification.'
          },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Analyze this face image and provide detailed facial feature measurements for biometric enrollment. Include eye distance, nose characteristics, jawline, face shape, and any distinctive features. Return as structured JSON.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: face_image
                }
              }
            ]
          }
        ],
        max_tokens: 1000,
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const faceAnalysis = aiResponse.choices[0].message.content;

    // Create a face encoding hash (simplified version - in production use proper face recognition)
    const faceHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(face_image + user_id)
    );
    const faceEncoding = Array.from(new Uint8Array(faceHash));

    // Deactivate existing face credentials
    await supabaseClient
      .from('user_biometric_credentials')
      .update({ is_active: false })
      .eq('user_id', user_id)
      .eq('credential_type', 'face');

    // Store the face verification data
    const { data, error } = await supabaseClient
      .from('user_biometric_credentials')
      .insert({
        user_id,
        credential_id: `face_${user_id}_${Date.now()}`,
        credential_type: 'face',
        face_encoding: faceEncoding,
        face_analysis: faceAnalysis,
        is_active: true,
        enrolled_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    console.log('Face verification enrolled successfully');

    return new Response(
      JSON.stringify({ 
        success: true,
        credential_id: data.id,
        message: 'Face verification enrolled successfully'
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error enrolling face verification:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});