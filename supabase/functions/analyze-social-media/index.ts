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
    const { user_id, platforms } = await req.json();

    // Initialize Supabase client with service role for secure token access
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get user's social connections (without sensitive tokens)
    const { data: connections, error: connectionError } = await supabaseClient
      .from('user_social_connections')
      .select('platform, platform_username, profile_data, permissions_granted, is_active')
      .eq('user_id', user_id)
      .in('platform', platforms)
      .eq('is_active', true);

    if (connectionError) throw connectionError;

    // Simulate AI analysis for demo purposes
    // In production, this would call actual AI services with the social media data
    const simulatedInsights = [
      {
        insight_type: 'personality_traits',
        description: 'Based on your social media activity, we identified these personality traits',
        data: ['Outgoing', 'Creative', 'Adventurous', 'Empathetic', 'Optimistic'],
        confidence_score: 0.85,
        source_platform: 'instagram'
      },
      {
        insight_type: 'interests',
        description: 'Your interests and hobbies based on your posts and interactions',
        data: ['Photography', 'Travel', 'Cooking', 'Fitness', 'Music Festivals', 'Art'],
        confidence_score: 0.92,
        source_platform: 'instagram'
      },
      {
        insight_type: 'lifestyle',
        description: 'Your lifestyle preferences and activities',
        data: ['Active lifestyle', 'Social butterfly', 'Weekend explorer', 'Health conscious'],
        confidence_score: 0.78,
        source_platform: 'multiple'
      },
      {
        insight_type: 'values',
        description: 'Core values reflected in your social media presence',
        data: ['Authenticity', 'Adventure', 'Connection', 'Growth', 'Creativity'],
        confidence_score: 0.82,
        source_platform: 'twitter'
      },
      {
        insight_type: 'visual_preferences',
        description: 'Your visual and aesthetic preferences',
        data: ['Natural lighting', 'Outdoor settings', 'Casual style', 'Vibrant colors'],
        confidence_score: 0.89,
        source_platform: 'instagram'
      }
    ];

    // Store insights in database
    const insightsToStore = simulatedInsights.map(insight => ({
      user_id,
      insight_type: insight.insight_type,
      source_platform: insight.source_platform,
      confidence_score: insight.confidence_score,
      insight_data: {
        description: insight.description,
        data: insight.data
      }
    }));

    const { error: insertError } = await supabaseClient
      .from('profile_insights')
      .insert(insightsToStore);

    if (insertError) throw insertError;

    // Generate AI bio suggestion
    const bioSuggestion = generateBioFromInsights(simulatedInsights);

    return new Response(JSON.stringify({
      success: true,
      insights: simulatedInsights,
      bio_suggestion: bioSuggestion,
      analysis_complete: true
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error('Error in analyze-social-media function:', error);
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

function generateBioFromInsights(insights: any[]): string {
  const personality = insights.find(i => i.insight_type === 'personality_traits')?.data || [];
  const interests = insights.find(i => i.insight_type === 'interests')?.data || [];
  const lifestyle = insights.find(i => i.insight_type === 'lifestyle')?.data || [];

  const personalityStr = personality.slice(0, 2).join(' and ').toLowerCase();
  const topInterests = interests.slice(0, 3).join(', ').toLowerCase();
  const lifestyleStr = lifestyle[0]?.toLowerCase() || 'balanced lifestyle';

  return `${personalityStr} person who loves ${topInterests}. I live a ${lifestyleStr} and believe in making genuine connections. Looking for someone who shares my passion for life and adventure! ✨`;
}