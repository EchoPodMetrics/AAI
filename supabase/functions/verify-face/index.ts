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

    console.log(`Verifying face for user ${user_id}`);

    // Get enrolled face data
    const { data: enrolledFace, error: fetchError } = await supabaseClient
      .from('user_biometric_credentials')
      .select('*')
      .eq('user_id', user_id)
      .eq('credential_type', 'face')
      .eq('is_active', true)
      .single();

    if (fetchError || !enrolledFace) {
      throw new Error("No enrolled face verification found for this user");
    }

    // Create current face hash for comparison
    const currentFaceHash = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(face_image + user_id)
    );
    const currentFaceEncoding = Array.from(new Uint8Array(currentFaceHash));

    // Simple comparison (in production, use proper face recognition algorithms)
    const storedEncoding = enrolledFace.face_encoding || [];
    const similarity = calculateSimilarity(currentFaceEncoding, storedEncoding);

    // For enhanced verification, also use AI to compare faces
    let aiVerificationResult = { verified: false, confidence: 0 };
    
    if (openAIApiKey) {
      try {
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
                content: 'You are a face verification expert. Compare the current face image with the enrolled face analysis and determine if they match. Consider facial structure, features, and distinctive characteristics.'
              },
              {
                role: 'user',
                content: [
                  {
                    type: 'text',
                    text: `Compare this face image with the enrolled face analysis: ${enrolledFace.face_analysis}. Return JSON with: {"verified": boolean, "confidence": number_0_to_100, "reasoning": "string"}`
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
            max_tokens: 500,
            temperature: 0.1,
          }),
        });

        if (response.ok) {
          const aiResponse = await response.json();
          aiVerificationResult = JSON.parse(aiResponse.choices[0].message.content);
        }
      } catch (aiError) {
        console.error('AI verification error:', aiError);
      }
    }

    // Combine hash similarity and AI verification
    const hashThreshold = 0.85; // 85% similarity required
    const aiThreshold = 70; // 70% confidence required

    const hashVerified = similarity >= hashThreshold;
    const aiVerified = aiVerificationResult.confidence >= aiThreshold && aiVerificationResult.verified;

    const finalVerified = hashVerified || aiVerified;
    const finalConfidence = Math.max(similarity * 100, aiVerificationResult.confidence || 0);

    // Log verification attempt
    await supabaseClient
      .from('biometric_verification_logs')
      .insert({
        user_id,
        verification_type: 'face',
        success: finalVerified,
        confidence_score: finalConfidence,
        verification_method: aiVerified ? 'ai_enhanced' : 'hash_comparison',
        metadata: {
          hash_similarity: similarity,
          ai_confidence: aiVerificationResult.confidence,
          ai_reasoning: aiVerificationResult.reasoning || null
        }
      });

    console.log(`Face verification ${finalVerified ? 'successful' : 'failed'} with confidence ${finalConfidence}%`);

    return new Response(
      JSON.stringify({ 
        verified: finalVerified,
        confidence: finalConfidence,
        method: aiVerified ? 'ai_enhanced' : 'hash_comparison'
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error verifying face:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});

function calculateSimilarity(encoding1: number[], encoding2: number[]): number {
  if (encoding1.length !== encoding2.length) {
    return 0;
  }

  let differences = 0;
  for (let i = 0; i < encoding1.length; i++) {
    differences += Math.abs(encoding1[i] - encoding2[i]);
  }

  const maxDifference = encoding1.length * 255; // Max possible difference
  const similarity = 1 - (differences / maxDifference);
  
  return Math.max(0, similarity);
}