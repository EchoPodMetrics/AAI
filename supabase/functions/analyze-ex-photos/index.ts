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
    // Initialize Supabase client with service role key for full access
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

    const { photo_id, image_url } = await req.json();

    if (!photo_id || !image_url) {
      throw new Error('photo_id and image_url are required');
    }

    console.log('Starting AI analysis for photo:', photo_id);

    // Use OpenAI Vision API for advanced image analysis
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const analysisPrompt = `Analyze this photo of someone's ex-partner for visual preferences. Focus on:

1. Facial features: shape, hair color/style, eye color, facial structure, smile type
2. Body type: build, height relative impression, posture  
3. Style preferences: clothing style, colors worn, accessories, overall aesthetic
4. Overall attractiveness factors: what makes this person appealing

Return a detailed JSON analysis with confidence scores (0-1) for each category. Be objective and detailed - this is for matching compatibility, not judgment.

Format the response as valid JSON with these keys:
- facial_features: {hair_color, hair_style, eye_color, face_shape, smile_type, facial_hair}
- body_type: {build, perceived_height, posture, fitness_level}  
- style_preferences: {clothing_style, color_preferences, accessories, overall_aesthetic}
- attractiveness_factors: {key_appeal_points, distinctive_features}
- confidence_score: overall analysis confidence (0-1)`;

    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4-vision-preview',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: analysisPrompt
              },
              {
                type: 'image_url',
                image_url: {
                  url: image_url
                }
              }
            ]
          }
        ],
        max_tokens: 1000,
        temperature: 0.3
      }),
    });

    if (!openaiResponse.ok) {
      const error = await openaiResponse.text();
      console.error('OpenAI API error:', error);
      throw new Error(`OpenAI analysis failed: ${error}`);
    }

    const analysisResult = await openaiResponse.json();
    const analysisText = analysisResult.choices[0].message.content;
    
    console.log('Raw analysis result:', analysisText);

    // Parse the JSON analysis
    let analysisData;
    try {
      // Extract JSON from the response if it's wrapped in text
      const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? jsonMatch[0] : analysisText;
      analysisData = JSON.parse(jsonStr);
    } catch (parseError) {
      console.error('Failed to parse analysis JSON:', parseError);
      // Fallback structured data if parsing fails
      analysisData = {
        facial_features: { analysis_text: analysisText },
        body_type: {},
        style_preferences: {},
        attractiveness_factors: {},
        confidence_score: 0.5
      };
    }

    console.log('Parsed analysis data:', analysisData);

    // Update the photo record with analysis results
    const { error: updateError } = await supabase
      .from('user_ex_photos')
      .update({
        analysis_data: analysisData,
        visual_features: analysisData,
        is_analyzed: true,
        analysis_confidence: analysisData.confidence_score || 0.5,
        updated_at: new Date().toISOString()
      })
      .eq('id', photo_id)
      .eq('user_id', userData.user.id);

    if (updateError) {
      console.error('Error updating photo analysis:', updateError);
      throw new Error('Failed to save analysis results');
    }

    // Update or create aggregated visual preferences
    await updateVisualPreferences(supabase, userData.user.id);

    console.log('Successfully completed photo analysis for:', photo_id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        analysis: analysisData,
        message: 'Photo analysis completed successfully' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error in analyze-ex-photos function:', error);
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

async function updateVisualPreferences(supabase: any, userId: string) {
  try {
    // Get all analyzed photos for this user
    const { data: photos, error: photosError } = await supabase
      .from('user_ex_photos')
      .select('analysis_data, analysis_confidence')
      .eq('user_id', userId)
      .eq('is_analyzed', true);

    if (photosError) {
      console.error('Error fetching photos for aggregation:', photosError);
      return;
    }

    if (!photos || photos.length === 0) {
      console.log('No analyzed photos found for user:', userId);
      return;
    }

    // Aggregate visual preferences from all photos
    const aggregatedPreferences = {
      facial_features: {},
      body_type_preferences: {},
      style_preferences: {},
      color_preferences: {},
      overall_attractiveness_factors: {},
      confidence_score: photos.reduce((acc, photo) => acc + (photo.analysis_confidence || 0), 0) / photos.length
    };

    // Simple aggregation - in production, you'd want more sophisticated analysis
    photos.forEach(photo => {
      const analysis = photo.analysis_data;
      if (analysis.facial_features) {
        Object.keys(analysis.facial_features).forEach(key => {
          if (!aggregatedPreferences.facial_features[key]) {
            aggregatedPreferences.facial_features[key] = [];
          }
          aggregatedPreferences.facial_features[key].push(analysis.facial_features[key]);
        });
      }
      
      if (analysis.style_preferences) {
        Object.keys(analysis.style_preferences).forEach(key => {
          if (!aggregatedPreferences.style_preferences[key]) {
            aggregatedPreferences.style_preferences[key] = [];
          }
          aggregatedPreferences.style_preferences[key].push(analysis.style_preferences[key]);
        });
      }
    });

    // Upsert aggregated preferences
    const { error: upsertError } = await supabase
      .from('user_visual_preferences')
      .upsert({
        user_id: userId,
        facial_features: aggregatedPreferences.facial_features,
        body_type_preferences: aggregatedPreferences.body_type_preferences,
        style_preferences: aggregatedPreferences.style_preferences,
        color_preferences: aggregatedPreferences.color_preferences,
        overall_attractiveness_factors: aggregatedPreferences.overall_attractiveness_factors,
        confidence_score: aggregatedPreferences.confidence_score,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (upsertError) {
      console.error('Error upserting visual preferences:', upsertError);
    } else {
      console.log('Successfully updated visual preferences for user:', userId);
    }

  } catch (error) {
    console.error('Error in updateVisualPreferences:', error);
  }
}