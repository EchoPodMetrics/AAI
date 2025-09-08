import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ProfileOptimizationRequest {
  personality_id: string;
  analysis_type: 'quick' | 'comprehensive';
  include_competitive_insights?: boolean;
  action?: string;
  suggestion_id?: string;
  suggestion_data?: any;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { personality_id, analysis_type, include_competitive_insights = false, action, suggestion_id, suggestion_data }: ProfileOptimizationRequest = await req.json();

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user from JWT
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      throw new Error('Authentication required');
    }

    // Handle different actions
    if (action === 'implement_suggestion') {
      return await implementSuggestion(supabase, user.id, suggestion_data);
    }

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (profileError) throw profileError;

    // Get personality details
    const { data: personality, error: personalityError } = await supabase
      .from('concierge_personalities')
      .select('*')
      .eq('id', personality_id)
      .single();

    if (personalityError) throw personalityError;

    // Perform comprehensive analysis
    const analysis = await analyzeProfile(profile, analysis_type);
    const suggestions = await generateOptimizationSuggestions(profile, personality, analysis_type);
    
    let competitiveInsights = null;
    if (include_competitive_insights) {
      competitiveInsights = await getCompetitiveInsights(supabase, profile);
    }

    // Store analysis results
    await supabase
      .from('profile_insights')
      .upsert({
        user_id: user.id,
        insight_type: 'optimization_analysis',
        insight_data: {
          analysis,
          suggestions,
          competitive_insights: competitiveInsights,
          generated_by: personality_id,
          analysis_type
        },
        confidence_score: analysis.overall_score / 100,
        generated_at: new Date().toISOString()
      });

    // Log activity
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: user.id,
        action: 'profile_optimization_analysis',
        details: {
          personality_id,
          analysis_type,
          overall_score: analysis.overall_score,
          suggestions_count: suggestions.length
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        analysis: {
          ...analysis,
          competitive_insights: competitiveInsights
        }, 
        suggestions 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Profile optimization error:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Profile optimization failed' 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function analyzeProfile(profile: any, analysisType: string) {
  // Calculate completeness score
  const requiredFields = ['display_name', 'age', 'location', 'bio', 'photos', 'interests'];
  const completedFields = requiredFields.filter(field => {
    const value = profile[field];
    if (Array.isArray(value)) return value.length > 0;
    return value && value.toString().trim().length > 0;
  });
  const completeness_score = Math.round((completedFields.length / requiredFields.length) * 100);

  // Analyze photos
  const photos = profile.photos || [];
  const photo_analysis = {
    quality_score: Math.min(photos.length * 20, 100), // Basic scoring based on count
    variety_score: Math.min(photos.length * 15, 100),
    recommendations: generatePhotoRecommendations(photos)
  };

  // Analyze bio
  const bio = profile.bio || '';
  const bio_analysis = {
    length_score: getBioLengthScore(bio),
    engagement_score: getBioEngagementScore(bio),
    authenticity_score: getBioAuthenticityScore(bio),
    suggestions: generateBioSuggestions(bio)
  };

  // Analyze interests
  const interests = profile.interests || [];
  const interest_analysis = {
    diversity_score: getInterestDiversityScore(interests),
    conversation_starters: generateConversationStarters(interests),
    missing_categories: getMissingInterestCategories(interests)
  };

  // Calculate overall scores
  const attractiveness_score = Math.round((photo_analysis.quality_score + bio_analysis.engagement_score) / 2);
  const authenticity_score = Math.round((bio_analysis.authenticity_score + interest_analysis.diversity_score) / 2);
  const engagement_potential = Math.round((bio_analysis.engagement_score + interest_analysis.diversity_score + (photos.length > 0 ? 85 : 40)) / 3);
  const overall_score = Math.round((completeness_score + attractiveness_score + authenticity_score + engagement_potential) / 4);

  // Generate insights
  const strengths = generateStrengths(profile, {
    completeness_score,
    attractiveness_score,
    authenticity_score,
    engagement_potential
  });

  const areas_for_improvement = generateImprovementAreas(profile, {
    completeness_score,
    attractiveness_score,
    authenticity_score,
    engagement_potential
  });

  return {
    overall_score,
    completeness_score,
    attractiveness_score,
    authenticity_score,
    engagement_potential,
    areas_for_improvement,
    strengths,
    photo_analysis,
    bio_analysis,
    interest_analysis
  };
}

async function generateOptimizationSuggestions(profile: any, personality: any, analysisType: string) {
  const suggestions = [];

  // Photo suggestions
  const photos = profile.photos || [];
  if (photos.length < 3) {
    suggestions.push({
      category: 'photos',
      priority: 'high',
      title: 'Add More High-Quality Photos',
      description: 'Profiles with 4-6 photos get 3x more matches than those with fewer photos.',
      impact_score: 9,
      implementation_difficulty: 'easy',
      action_items: [
        'Take a clear headshot with good lighting',
        'Add a full-body photo',
        'Include a photo of you doing an activity you enjoy',
        'Ask friends to help with photography'
      ]
    });
  }

  // Bio suggestions
  const bio = profile.bio || '';
  if (bio.length < 100) {
    suggestions.push({
      category: 'bio',
      priority: 'high',
      title: 'Expand Your Bio',
      description: 'Longer, detailed bios (100-200 words) show authenticity and give more conversation starters.',
      impact_score: 8,
      implementation_difficulty: 'medium',
      action_items: [
        'Describe what you\'re passionate about',
        'Mention your ideal weekend activity',
        'Add a conversation starter or question',
        'Share what makes you unique'
      ]
    });
  }

  // Interest suggestions
  const interests = profile.interests || [];
  if (interests.length < 5) {
    suggestions.push({
      category: 'interests',
      priority: 'medium',
      title: 'Diversify Your Interests',
      description: 'Profiles with varied interests (5-8) appeal to a wider range of potential matches.',
      impact_score: 7,
      implementation_difficulty: 'easy',
      action_items: [
        'Add interests from different categories (sports, arts, food, travel)',
        'Include both active and relaxing activities',
        'Consider adding niche hobbies that make you unique',
        'Balance popular interests with personal ones'
      ]
    });
  }

  // Personality-specific suggestions
  const personalityTraits = personality.traits || [];
  if (personalityTraits.includes('detail_oriented')) {
    suggestions.push({
      category: 'details',
      priority: 'medium',
      title: 'Complete Optional Profile Fields',
      description: 'Adding details like education, profession, and lifestyle preferences helps with better matching.',
      impact_score: 6,
      implementation_difficulty: 'easy',
      action_items: [
        'Fill in education level',
        'Add your profession or career field',
        'Include lifestyle preferences (exercise, diet, etc.)',
        'Add your communication style preference'
      ]
    });
  }

  // Advanced suggestions for comprehensive analysis
  if (analysisType === 'comprehensive') {
    suggestions.push({
      category: 'authenticity',
      priority: 'medium',
      title: 'Enhance Authenticity',
      description: 'Authentic profiles build genuine connections and attract compatible matches.',
      impact_score: 8,
      implementation_difficulty: 'medium',
      action_items: [
        'Share a personal story or experience',
        'Mention challenges you\'ve overcome',
        'Be specific about your goals and values',
        'Use your natural voice and avoid clichés'
      ]
    });

    suggestions.push({
      category: 'engagement',
      priority: 'low',
      title: 'Add Conversation Hooks',
      description: 'Give potential matches easy ways to start conversations with you.',
      impact_score: 6,
      implementation_difficulty: 'easy',
      action_items: [
        'End your bio with a question',
        'Mention current projects or goals',
        'Reference upcoming events or travel plans',
        'Include a fun fact or unique skill'
      ]
    });
  }

  return suggestions.slice(0, 5); // Limit to top 5 suggestions
}

async function getCompetitiveInsights(supabase: any, profile: any) {
  try {
    // Get similar profiles for comparison (same age range, location area)
    const ageMin = (profile.age || 25) - 5;
    const ageMax = (profile.age || 35) + 5;

    const { data: similarProfiles, error } = await supabase
      .from('public_profiles')
      .select('*')
      .gte('age', ageMin)
      .lte('age', ageMax)
      .limit(100);

    if (error) throw error;

    // Calculate percentile ranking based on profile completeness and quality
    const profileScore = calculateProfileScore(profile);
    const similarScores = similarProfiles.map(p => calculateProfileScore(p));
    similarScores.sort((a, b) => a - b);
    
    const ranking = similarScores.findIndex(score => score >= profileScore);
    const percentileRanking = Math.round((ranking / similarScores.length) * 100);

    return {
      percentile_ranking: Math.max(percentileRanking, 1),
      comparison_metrics: {
        total_profiles_analyzed: similarProfiles.length,
        average_photo_count: similarProfiles.reduce((sum, p) => sum + (p.photos?.length || 0), 0) / similarProfiles.length,
        average_interest_count: similarProfiles.reduce((sum, p) => sum + (p.interests?.length || 0), 0) / similarProfiles.length,
        bio_completion_rate: similarProfiles.filter(p => p.bio && p.bio.length > 50).length / similarProfiles.length
      }
    };
  } catch (error) {
    console.error('Error getting competitive insights:', error);
    return {
      percentile_ranking: 50,
      comparison_metrics: {
        total_profiles_analyzed: 0,
        note: 'Competitive analysis temporarily unavailable'
      }
    };
  }
}

async function implementSuggestion(supabase: any, userId: string, suggestionData: any) {
  try {
    // This is a placeholder for suggestion implementation
    // In a real app, this would apply specific changes based on the suggestion type
    
    const implementationResult = {
      success: true,
      message: `${suggestionData.title} implementation guidance provided`,
      next_steps: suggestionData.action_items
    };

    // Log the implementation attempt
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userId,
        action: 'suggestion_implemented',
        details: {
          suggestion_category: suggestionData.category,
          suggestion_title: suggestionData.title,
          implementation_difficulty: suggestionData.implementation_difficulty
        }
      });

    return new Response(
      JSON.stringify({ success: true, result: implementationResult }),
      { headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  } catch (error) {
    console.error('Error implementing suggestion:', error);
    return new Response(
      JSON.stringify({ success: false, error: 'Failed to implement suggestion' }),
      { status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }
}

// Helper functions
function generatePhotoRecommendations(photos: string[]): string[] {
  const recommendations = [];
  
  if (photos.length === 0) {
    recommendations.push('Add a clear headshot as your main photo');
    recommendations.push('Include a full-body photo');
    recommendations.push('Add photos showing your interests/hobbies');
  } else if (photos.length < 3) {
    recommendations.push('Add more variety to your photo collection');
    recommendations.push('Include photos in different settings');
  } else {
    recommendations.push('Consider updating photos regularly to keep profile fresh');
  }
  
  return recommendations;
}

function getBioLengthScore(bio: string): number {
  const length = bio.length;
  if (length >= 100 && length <= 200) return 100;
  if (length >= 50) return 80;
  if (length >= 20) return 60;
  return Math.max(length * 2, 0);
}

function getBioEngagementScore(bio: string): number {
  let score = 50;
  
  // Check for conversation starters
  if (bio.includes('?')) score += 20;
  if (bio.includes('love') || bio.includes('passionate')) score += 15;
  if (bio.includes('looking for') || bio.includes('seeking')) score += 10;
  
  // Check for specificity
  const specificWords = ['travel', 'cook', 'read', 'music', 'sport', 'art', 'movie', 'book'];
  specificWords.forEach(word => {
    if (bio.toLowerCase().includes(word)) score += 5;
  });
  
  return Math.min(score, 100);
}

function getBioAuthenticityScore(bio: string): number {
  let score = 70;
  
  // Deduct for common clichés
  const cliches = ['adventure', 'fun-loving', 'easy-going', 'work hard play hard'];
  cliches.forEach(cliche => {
    if (bio.toLowerCase().includes(cliche)) score -= 10;
  });
  
  // Add for personal details
  if (bio.length > 100) score += 15;
  if (bio.includes('I ') || bio.includes('My ')) score += 10;
  
  return Math.max(Math.min(score, 100), 0);
}

function getInterestDiversityScore(interests: string[]): number {
  const categories = {
    sports: ['football', 'soccer', 'basketball', 'tennis', 'running', 'gym', 'hiking'],
    arts: ['music', 'painting', 'drawing', 'photography', 'writing', 'theatre'],
    food: ['cooking', 'wine', 'coffee', 'restaurants', 'baking'],
    travel: ['travel', 'adventure', 'exploring', 'backpacking'],
    entertainment: ['movies', 'tv', 'gaming', 'reading', 'podcasts']
  };
  
  const foundCategories = new Set();
  interests.forEach(interest => {
    Object.entries(categories).forEach(([category, keywords]) => {
      if (keywords.some(keyword => interest.toLowerCase().includes(keyword))) {
        foundCategories.add(category);
      }
    });
  });
  
  return Math.min((foundCategories.size / Object.keys(categories).length) * 100, 100);
}

function generateConversationStarters(interests: string[]): string[] {
  const starters = [];
  
  interests.slice(0, 3).forEach(interest => {
    starters.push(`Tell me about your experience with ${interest.toLowerCase()}`);
    starters.push(`What got you into ${interest.toLowerCase()}?`);
  });
  
  return starters;
}

function getMissingInterestCategories(interests: string[]): string[] {
  const allCategories = ['Sports & Fitness', 'Arts & Culture', 'Food & Drink', 'Travel', 'Entertainment', 'Technology', 'Nature & Outdoors'];
  const currentCategories = new Set();
  
  // Simple categorization logic
  interests.forEach(interest => {
    const lower = interest.toLowerCase();
    if (lower.includes('sport') || lower.includes('gym') || lower.includes('run')) currentCategories.add('Sports & Fitness');
    if (lower.includes('art') || lower.includes('music') || lower.includes('paint')) currentCategories.add('Arts & Culture');
    if (lower.includes('food') || lower.includes('cook') || lower.includes('wine')) currentCategories.add('Food & Drink');
    if (lower.includes('travel') || lower.includes('adventure')) currentCategories.add('Travel');
    if (lower.includes('movie') || lower.includes('game') || lower.includes('read')) currentCategories.add('Entertainment');
    if (lower.includes('tech') || lower.includes('computer')) currentCategories.add('Technology');
    if (lower.includes('hik') || lower.includes('nature') || lower.includes('outdoor')) currentCategories.add('Nature & Outdoors');
  });
  
  return allCategories.filter(cat => !currentCategories.has(cat));
}

function generateStrengths(profile: any, scores: any): string[] {
  const strengths = [];
  
  if (scores.completeness_score > 80) strengths.push('Comprehensive profile with all key sections completed');
  if ((profile.photos || []).length >= 4) strengths.push('Great photo variety showing different aspects of your personality');
  if ((profile.bio || '').length > 100) strengths.push('Detailed bio that gives matches plenty to talk about');
  if ((profile.interests || []).length >= 5) strengths.push('Diverse interests that appeal to many potential matches');
  if (profile.profession) strengths.push('Clear career information builds trust and compatibility');
  
  return strengths.length > 0 ? strengths : ['Authentic and genuine profile approach'];
}

function generateImprovementAreas(profile: any, scores: any): string[] {
  const improvements = [];
  
  if (scores.completeness_score < 70) improvements.push('Complete missing profile sections for better matching');
  if ((profile.photos || []).length < 3) improvements.push('Add more photos to showcase your personality');
  if ((profile.bio || '').length < 50) improvements.push('Expand your bio to give matches more conversation starters');
  if ((profile.interests || []).length < 4) improvements.push('Add more interests to increase compatibility with diverse matches');
  if (scores.engagement_potential < 60) improvements.push('Include more specific details and conversation hooks');
  
  return improvements.length > 0 ? improvements : ['Profile is well-optimized - focus on staying active and engaging'];
}

function calculateProfileScore(profile: any): number {
  let score = 0;
  
  // Basic completeness
  if (profile.display_name) score += 10;
  if (profile.age) score += 10;
  if (profile.bio && profile.bio.length > 50) score += 20;
  if (profile.photos && profile.photos.length > 0) score += 25;
  if (profile.interests && profile.interests.length > 0) score += 15;
  
  // Quality indicators
  if (profile.bio && profile.bio.length > 100) score += 10;
  if (profile.photos && profile.photos.length >= 3) score += 10;
  
  return score;
}