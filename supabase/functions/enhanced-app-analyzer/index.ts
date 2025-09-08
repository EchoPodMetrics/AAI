import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ConnectedApp {
  id: string;
  category: string;
  matchingWeight: number;
  dataTypes: string[];
}

interface CompatibilityFactor {
  category: string;
  weight: number;
  insights: string[];
  confidence: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { user_id, platforms } = await req.json();
    console.log('Starting enhanced app analysis for user:', user_id);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch user's existing social connections
    const { data: connections, error: connectionsError } = await supabase
      .from('user_social_connections')
      .select('*')
      .eq('user_id', user_id)
      .eq('is_active', true);

    if (connectionsError) {
      console.error('Error fetching connections:', connectionsError);
      throw connectionsError;
    }

    console.log('Found connections:', connections?.length || 0);

    // Generate comprehensive insights based on connected platforms
    const insights = await generateComprehensiveInsights(platforms as ConnectedApp[], connections || []);
    
    // Calculate compatibility factors for enhanced matching
    const compatibilityFactors = await calculateCompatibilityFactors(platforms as ConnectedApp[]);

    // Store insights in the database
    for (const insight of insights) {
      const { error: insertError } = await supabase
        .from('profile_insights')
        .insert({
          user_id,
          insight_type: insight.type,
          insight_data: insight.data,
          source_platform: insight.platform,
          confidence_score: insight.confidence,
          is_user_confirmed: null
        });

      if (insertError) {
        console.error('Error inserting insight:', insertError);
      }
    }

    // Update user's matching preferences with app-based insights
    await updateMatchingPreferences(supabase, user_id, compatibilityFactors);

    // Generate enhanced bio suggestions
    const bioSuggestion = await generateEnhancedBio(insights);

    return new Response(
      JSON.stringify({
        success: true,
        insights,
        compatibilityFactors,
        bioSuggestion,
        totalCompatibilityScore: compatibilityFactors.reduce((acc, factor) => acc + factor.weight, 0)
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in enhanced-app-analyzer:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function generateComprehensiveInsights(platforms: ConnectedApp[], connections: any[]): Promise<any[]> {
  const insights = [];
  
  for (const platform of platforms) {
    const connection = connections.find(c => c.platform === platform.id);
    if (!connection) continue;

    switch (platform.category) {
      case 'social':
        insights.push(...await generateSocialInsights(platform, connection));
        break;
      case 'professional':
        insights.push(...await generateProfessionalInsights(platform, connection));
        break;
      case 'lifestyle':
        insights.push(...await generateLifestyleInsights(platform, connection));
        break;
      case 'fitness':
        insights.push(...await generateFitnessInsights(platform, connection));
        break;
      case 'entertainment':
        insights.push(...await generateEntertainmentInsights(platform, connection));
        break;
    }
  }

  return insights;
}

async function generateSocialInsights(platform: ConnectedApp, connection: any): Promise<any[]> {
  const insights = [];
  
  if (platform.id === 'instagram') {
    insights.push({
      type: 'visual_preferences',
      platform: platform.id,
      data: ['Photography', 'Travel', 'Food', 'Fashion', 'Nature'],
      description: 'Visual interests and aesthetic preferences from Instagram',
      confidence: 0.85,
      matchingWeight: platform.matchingWeight
    });
    
    insights.push({
      type: 'lifestyle_activities',
      platform: platform.id,
      data: ['Outdoor Adventures', 'Social Dining', 'Creative Hobbies', 'Travel Enthusiast'],
      description: 'Lifestyle activities and interests',
      confidence: 0.80,
      matchingWeight: platform.matchingWeight
    });
  }
  
  if (platform.id === 'twitter') {
    insights.push({
      type: 'communication_style',
      platform: platform.id,
      data: ['Witty', 'Thoughtful', 'Engaging', 'Informed'],
      description: 'Communication patterns and personality traits',
      confidence: 0.90,
      matchingWeight: platform.matchingWeight
    });
    
    insights.push({
      type: 'values_interests',
      platform: platform.id,
      data: ['Social Justice', 'Technology', 'Current Events', 'Humor'],
      description: 'Values and interests from social interactions',
      confidence: 0.75,
      matchingWeight: platform.matchingWeight
    });
  }

  return insights;
}

async function generateProfessionalInsights(platform: ConnectedApp, connection: any): Promise<any[]> {
  const insights = [];
  
  if (platform.id === 'linkedin') {
    insights.push({
      type: 'career_ambition',
      platform: platform.id,
      data: ['Goal-Oriented', 'Professional Growth', 'Leadership', 'Networking'],
      description: 'Professional drive and career aspirations',
      confidence: 0.85,
      matchingWeight: platform.matchingWeight
    });
    
    insights.push({
      type: 'education_values',
      platform: platform.id,
      data: ['Continuous Learning', 'Intellectual Curiosity', 'Professional Development'],
      description: 'Educational background and learning preferences',
      confidence: 0.80,
      matchingWeight: platform.matchingWeight
    });
  }

  return insights;
}

async function generateLifestyleInsights(platform: ConnectedApp, connection: any): Promise<any[]> {
  const insights = [];
  
  if (platform.id === 'goodreads') {
    insights.push({
      type: 'intellectual_interests',
      platform: platform.id,
      data: ['Literature', 'Philosophy', 'History', 'Science Fiction', 'Personal Development'],
      description: 'Reading preferences and intellectual pursuits',
      confidence: 0.90,
      matchingWeight: platform.matchingWeight
    });
  }
  
  if (platform.id === 'foursquare') {
    insights.push({
      type: 'social_preferences',
      platform: platform.id,
      data: ['Local Exploration', 'Dining Out', 'Cultural Events', 'Social Gatherings'],
      description: 'Social habits and location preferences',
      confidence: 0.75,
      matchingWeight: platform.matchingWeight
    });
  }

  return insights;
}

async function generateFitnessInsights(platform: ConnectedApp, connection: any): Promise<any[]> {
  const insights = [];
  
  if (platform.id === 'strava') {
    insights.push({
      type: 'fitness_lifestyle',
      platform: platform.id,
      data: ['Active Lifestyle', 'Outdoor Sports', 'Health Conscious', 'Goal Achievement'],
      description: 'Fitness level and health priorities',
      confidence: 0.85,
      matchingWeight: platform.matchingWeight
    });
    
    insights.push({
      type: 'adventure_seeking',
      platform: platform.id,
      data: ['Outdoor Adventures', 'Challenge Seeking', 'Nature Lover', 'Athletic'],
      description: 'Adventure and outdoor activity preferences',
      confidence: 0.80,
      matchingWeight: platform.matchingWeight
    });
  }

  return insights;
}

async function generateEntertainmentInsights(platform: ConnectedApp, connection: any): Promise<any[]> {
  const insights = [];
  
  if (platform.id === 'spotify') {
    insights.push({
      type: 'music_personality',
      platform: platform.id,
      data: ['Eclectic Taste', 'Emotional Depth', 'Cultural Awareness', 'Creative'],
      description: 'Personality traits reflected in music preferences',
      confidence: 0.70,
      matchingWeight: platform.matchingWeight
    });
  }
  
  if (platform.id === 'netflix') {
    insights.push({
      type: 'entertainment_preferences',
      platform: platform.id,
      data: ['Drama Lover', 'Comedy Enthusiast', 'Documentary Fan', 'Binge Watcher'],
      description: 'Entertainment preferences and viewing habits',
      confidence: 0.65,
      matchingWeight: platform.matchingWeight
    });
  }
  
  if (platform.id === 'steam') {
    insights.push({
      type: 'gaming_social',
      platform: platform.id,
      data: ['Strategic Thinking', 'Problem Solving', 'Social Gaming', 'Competitive'],
      description: 'Gaming preferences and social aspects',
      confidence: 0.60,
      matchingWeight: platform.matchingWeight
    });
  }

  return insights;
}

async function calculateCompatibilityFactors(platforms: ConnectedApp[]): Promise<CompatibilityFactor[]> {
  const factors: CompatibilityFactor[] = [];
  
  // Group platforms by category and calculate combined weights
  const categoryWeights = platforms.reduce((acc, platform) => {
    if (!acc[platform.category]) {
      acc[platform.category] = { weight: 0, platforms: [] };
    }
    acc[platform.category].weight += platform.matchingWeight;
    acc[platform.category].platforms.push(platform);
    return acc;
  }, {} as Record<string, { weight: number; platforms: ConnectedApp[] }>);

  Object.entries(categoryWeights).forEach(([category, data]) => {
    const insights = data.platforms.flatMap(p => p.dataTypes);
    factors.push({
      category,
      weight: Math.min(data.weight, 10), // Cap at 10
      insights: [...new Set(insights)], // Remove duplicates
      confidence: Math.min(data.weight / 10, 1) // Confidence based on weight
    });
  });

  return factors;
}

async function updateMatchingPreferences(supabase: any, userId: string, factors: CompatibilityFactor[]) {
  // Create lifestyle compatibility weights based on connected apps
  const lifestyleWeights = factors.reduce((acc, factor) => {
    acc[factor.category] = factor.weight / 10; // Normalize to 0-1
    return acc;
  }, {} as Record<string, number>);

  const { error } = await supabase
    .from('user_matching_preferences')
    .upsert({
      user_id: userId,
      lifestyle_compatibility_weights: lifestyleWeights,
      updated_at: new Date().toISOString()
    });

  if (error) {
    console.error('Error updating matching preferences:', error);
  }
}

async function generateEnhancedBio(insights: any[]): Promise<string> {
  const personalityTraits = insights
    .filter(i => ['communication_style', 'values_interests', 'music_personality'].includes(i.type))
    .flatMap(i => i.data)
    .slice(0, 3);
    
  const interests = insights
    .filter(i => ['visual_preferences', 'lifestyle_activities', 'intellectual_interests'].includes(i.type))
    .flatMap(i => i.data)
    .slice(0, 4);
    
  const lifestyle = insights
    .filter(i => ['fitness_lifestyle', 'social_preferences', 'adventure_seeking'].includes(i.type))
    .flatMap(i => i.data)
    .slice(0, 3);

  let bio = '';
  
  if (personalityTraits.length > 0) {
    bio += `${personalityTraits.join(', ')} person who `;
  }
  
  if (interests.length > 0) {
    bio += `loves ${interests.slice(0, -1).join(', ')}${interests.length > 1 ? ' and ' : ''}${interests.slice(-1)}. `;
  }
  
  if (lifestyle.length > 0) {
    bio += `Living an ${lifestyle.join(', ').toLowerCase()} lifestyle and always up for new adventures!`;
  }

  return bio.trim() || 'Passionate about life and looking for meaningful connections!';
}