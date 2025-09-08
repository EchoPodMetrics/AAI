import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AnalysisRequest {
  photoUrl: string;
  userId: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiKey = Deno.env.get("OPENAI_API_KEY")!;

    if (!openaiKey) {
      throw new Error("OpenAI API key not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { photoUrl, userId }: AnalysisRequest = await req.json();

    console.log(`Analyzing photo: ${photoUrl} for user: ${userId}`);

    // Use OpenAI Vision API to analyze the image
    const analysisResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this image and determine if it contains any humans (people, faces, bodies, silhouettes). Respond with ONLY a JSON object in this exact format: {\"contains_human\": true/false, \"confidence\": 0.0-1.0, \"description\": \"brief description of what you see\", \"detected_objects\": [\"list\", \"of\", \"main\", \"objects\"]}. Focus on detecting: pets, cars, landscapes, buildings, objects, activities WITHOUT humans."
              },
              {
                type: "image_url",
                image_url: {
                  url: photoUrl
                }
              }
            ]
          }
        ],
        max_tokens: 300
      })
    });

    if (!analysisResponse.ok) {
      throw new Error(`OpenAI API error: ${analysisResponse.statusText}`);
    }

    const analysisData = await analysisResponse.json();
    const analysisText = analysisData.choices[0]?.message?.content;

    console.log("Raw analysis response:", analysisText);

    // Parse the JSON response
    let analysisResult;
    try {
      analysisResult = JSON.parse(analysisText);
    } catch (parseError) {
      console.error("Failed to parse analysis result:", parseError);
      // Fallback: assume human if parsing fails for safety
      analysisResult = {
        contains_human: true,
        confidence: 0.5,
        description: "Analysis parsing failed - defaulting to human detection",
        detected_objects: ["unknown"]
      };
    }

    // Ensure required fields exist
    const containsHuman = analysisResult.contains_human === true;
    const confidence = Math.max(0, Math.min(1, analysisResult.confidence || 0.5));

    console.log(`Analysis result - Contains human: ${containsHuman}, Confidence: ${confidence}`);

    // Store analysis in database
    const { error: insertError } = await supabase
      .from('photo_analysis')
      .insert({
        user_id: userId,
        photo_url: photoUrl,
        contains_human: containsHuman,
        analysis_confidence: confidence,
        analysis_data: {
          description: analysisResult.description || "No description",
          detected_objects: analysisResult.detected_objects || [],
          raw_response: analysisText,
          analyzed_at: new Date().toISOString()
        }
      });

    if (insertError) {
      console.error("Error storing analysis:", insertError);
      throw insertError;
    }

    console.log("Analysis stored successfully");

    return new Response(JSON.stringify({
      success: true,
      analysis: {
        contains_human: containsHuman,
        confidence: confidence,
        description: analysisResult.description,
        detected_objects: analysisResult.detected_objects
      }
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Photo analysis error:", error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});