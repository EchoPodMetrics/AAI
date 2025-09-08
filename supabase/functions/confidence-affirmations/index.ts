import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AffirmationRequest {
  type: 'generate_personal' | 'send_scheduled' | 'get_preferences' | 'update_preferences' | 'get_history' | 'mark_reaction';
  userId?: string;
  preferences?: any;
  context?: {
    currentMood?: string;
    recentActivity?: string;
    datingStage?: string;
    timeOfDay?: string;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const request: AffirmationRequest = await req.json();
    console.log('Confidence affirmations request:', request.type);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const openaiKey = Deno.env.get('OPENAI_API_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    let result;
    
    switch (request.type) {
      case 'generate_personal':
        result = await generatePersonalAffirmation(request, supabase, openaiKey);
        break;
      case 'send_scheduled':
        result = await sendScheduledAffirmations(supabase, openaiKey);
        break;
      case 'get_preferences':
        result = await getUserPreferences(request, supabase);
        break;
      case 'update_preferences':
        result = await updateUserPreferences(request, supabase);
        break;
      case 'get_history':
        result = await getAffirmationHistory(request, supabase);
        break;
      case 'mark_reaction':
        result = await markReaction(request, supabase);
        break;
      default:
        throw new Error('Invalid request type');
    }

    return new Response(
      JSON.stringify({ success: true, ...result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in confidence-affirmations:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function generatePersonalAffirmation(request: AffirmationRequest, supabase: any, openaiKey: string) {
  const { userId, context } = request;
  
  // Get user profile and preferences
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  const { data: preferences } = await supabase
    .from('user_affirmation_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  // Get recent affirmation history to avoid repetition
  const { data: recentAffirmations } = await supabase
    .from('affirmation_history')
    .select('affirmation_text')
    .eq('user_id', userId)
    .gte('sent_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
    .order('sent_at', { ascending: false })
    .limit(10);

  const affirmationCategories = getAffirmationCategories();
  const userCategories = preferences?.categories || ['confidence', 'self_worth', 'dating_success'];
  
  const systemPrompt = `You are a confidence coach specializing in dating and relationship affirmations. Create personalized, empowering affirmations that boost self-confidence and dating success.

Guidelines:
- Use positive, present-tense language ("I am" not "I will")
- Make affirmations specific and believable
- Focus on internal qualities and growth
- Avoid comparisons to others
- Keep affirmations concise but powerful
- Personalize based on user context and preferences

User Profile: ${JSON.stringify(userProfile)}
Preferred Categories: ${userCategories.join(', ')}
Context: ${JSON.stringify(context)}
Time of Day: ${context?.timeOfDay || 'any'}

Recent affirmations to avoid repeating:
${recentAffirmations?.map(a => a.affirmation_text).join('\n') || 'None'}

Create 3 different affirmations for different categories, each with:
1. The affirmation text
2. Category it belongs to
3. Why this affirmation is beneficial
4. Best time to use it`;

  const userPrompt = `
Current context:
- Mood: ${context?.currentMood || 'neutral'}
- Recent activity: ${context?.recentActivity || 'general dating'}
- Dating stage: ${context?.datingStage || 'active dating'}
- Time of day: ${context?.timeOfDay || 'any'}

Please create 3 personalized confidence affirmations that would be most helpful right now.
`;

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4.1-2025-04-14',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      max_completion_tokens: 800,
    }),
  });

  const data = await response.json();
  const affirmationsText = data.choices[0].message.content;
  const affirmations = parseAffirmations(affirmationsText);

  // Store the best affirmation in history
  if (affirmations.length > 0) {
    const selectedAffirmation = affirmations[0];
    await supabase
      .from('affirmation_history')
      .insert({
        user_id: userId,
        affirmation_text: selectedAffirmation.text,
        category: selectedAffirmation.category,
        personalization_data: {
          context,
          profile_data: userProfile,
          generation_reason: selectedAffirmation.reason
        },
        delivery_method: 'in_app'
      });
  }

  return {
    affirmations,
    selectedAffirmation: affirmations[0],
    nextScheduled: getNextScheduledTime(preferences)
  };
}

async function sendScheduledAffirmations(supabase: any, openaiKey: string) {
  // Get users who should receive affirmations
  const now = new Date();
  const currentHour = now.getHours();
  const timeOfDay = getTimeOfDay(currentHour);
  
  const { data: eligibleUsers, error } = await supabase
    .from('user_affirmation_preferences')
    .select(`
      *,
      profiles:user_id(*)
    `)
    .eq('is_enabled', true)
    .contains('preferred_times', [timeOfDay])
    .or(`last_sent_at.is.null,last_sent_at.lt.${new Date(Date.now() - getFrequencyInterval('daily')).toISOString()}`);

  if (error) {
    console.error('Error fetching eligible users:', error);
    return { sent: 0, errors: [] };
  }

  let sentCount = 0;
  const errors = [];

  for (const user of eligibleUsers || []) {
    try {
      const context = await determineUserContext(user.user_id, supabase);
      
      const affirmationResult = await generatePersonalAffirmation(
        {
          type: 'generate_personal',
          userId: user.user_id,
          context: { ...context, timeOfDay }
        },
        supabase,
        openaiKey
      );

      // Send notification
      await supabase.functions.invoke('notification-triggers', {
        body: {
          userId: user.user_id,
          triggerType: 'confidence_affirmation',
          context: {
            affirmation: affirmationResult.selectedAffirmation.text,
            category: affirmationResult.selectedAffirmation.category
          }
        }
      });

      // Update last sent time
      await supabase
        .from('user_affirmation_preferences')
        .update({ last_sent_at: now.toISOString() })
        .eq('user_id', user.user_id);

      sentCount++;
    } catch (error) {
      console.error(`Error sending affirmation to user ${user.user_id}:`, error);
      errors.push({ userId: user.user_id, error: error.message });
    }
  }

  return { sent: sentCount, errors };
}

async function getUserPreferences(request: AffirmationRequest, supabase: any) {
  const { userId } = request;
  
  const { data: preferences, error } = await supabase
    .from('user_affirmation_preferences')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    throw error;
  }

  // If no preferences exist, create default ones
  if (!preferences) {
    const defaultPreferences = {
      user_id: userId,
      is_enabled: true,
      frequency: 'daily',
      preferred_times: ['morning', 'afternoon'],
      categories: ['confidence', 'self_worth', 'dating_success', 'personal_growth'],
      personalization_level: 'medium'
    };

    const { data: newPreferences, error: insertError } = await supabase
      .from('user_affirmation_preferences')
      .insert(defaultPreferences)
      .select()
      .single();

    if (insertError) throw insertError;
    return { preferences: newPreferences };
  }

  return { preferences };
}

async function updateUserPreferences(request: AffirmationRequest, supabase: any) {
  const { userId, preferences } = request;
  
  const { data: updatedPreferences, error } = await supabase
    .from('user_affirmation_preferences')
    .update(preferences)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) throw error;

  return { preferences: updatedPreferences };
}

async function getAffirmationHistory(request: AffirmationRequest, supabase: any) {
  const { userId } = request;
  
  const { data: history, error } = await supabase
    .from('affirmation_history')
    .select('*')
    .eq('user_id', userId)
    .order('sent_at', { ascending: false })
    .limit(20);

  if (error) throw error;

  return { history: history || [] };
}

async function markReaction(request: AffirmationRequest, supabase: any) {
  const { historyId, reaction, userId } = request as any;
  
  const { error } = await supabase
    .from('affirmation_history')
    .update({ user_reaction: reaction, was_read: true })
    .eq('id', historyId)
    .eq('user_id', userId); // Security check

  if (error) throw error;

  return { success: true };
}

async function determineUserContext(userId: string, supabase: any) {
  // Get recent user activity
  const { data: recentMessages } = await supabase
    .from('messages')
    .select('*')
    .eq('sender_id', userId)
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false })
    .limit(5);

  const { data: recentMatches } = await supabase
    .from('matches')
    .select('*')
    .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false })
    .limit(3);

  let currentMood = 'neutral';
  let recentActivity = 'general dating';
  let datingStage = 'active dating';

  // Analyze recent activity to determine context
  if (recentMessages && recentMessages.length > 0) {
    recentActivity = 'active conversations';
    currentMood = 'engaged';
  }

  if (recentMatches && recentMatches.length > 0) {
    datingStage = 'getting matches';
    currentMood = 'optimistic';
  }

  if (!recentMessages?.length && !recentMatches?.length) {
    currentMood = 'needing encouragement';
    recentActivity = 'taking a break';
  }

  return { currentMood, recentActivity, datingStage };
}

function getAffirmationCategories() {
  return {
    confidence: {
      name: 'Self-Confidence',
      description: 'Boost general self-confidence and self-esteem'
    },
    self_worth: {
      name: 'Self-Worth',
      description: 'Affirm inherent value and worthiness of love'
    },
    dating_success: {
      name: 'Dating Success',
      description: 'Confidence in dating abilities and attractiveness'
    },
    personal_growth: {
      name: 'Personal Growth',
      description: 'Motivation for continuous self-improvement'
    },
    resilience: {
      name: 'Resilience',
      description: 'Strength to bounce back from dating challenges'
    },
    authenticity: {
      name: 'Authenticity',
      description: 'Confidence to be genuine and true to yourself'
    }
  };
}

function parseAffirmations(text: string) {
  const lines = text.split('\n').filter(line => line.trim());
  const affirmations = [];
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].match(/^\d+\./)) {
      const affirmationText = lines[i].replace(/^\d+\.\s*/, '').replace(/^"/, '').replace(/"$/, '');
      const category = extractCategory(lines[i + 1] || '');
      const reason = extractReason(lines[i + 2] || '');
      
      affirmations.push({
        text: affirmationText,
        category: category || 'confidence',
        reason: reason || 'Builds self-confidence',
        timing: 'any'
      });
    }
  }
  
  return affirmations.slice(0, 3);
}

function extractCategory(text: string): string {
  const categories = ['confidence', 'self_worth', 'dating_success', 'personal_growth', 'resilience', 'authenticity'];
  const lowerText = text.toLowerCase();
  
  for (const category of categories) {
    if (lowerText.includes(category.replace('_', ' '))) {
      return category;
    }
  }
  
  return 'confidence';
}

function extractReason(text: string): string {
  if (text.toLowerCase().includes('because') || text.toLowerCase().includes('reason')) {
    return text.trim();
  }
  return 'Builds positive self-image and confidence';
}

function getTimeOfDay(hour: number): string {
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

function getFrequencyInterval(frequency: string): number {
  switch (frequency) {
    case 'multiple_daily': return 4 * 60 * 60 * 1000; // 4 hours
    case 'daily': return 24 * 60 * 60 * 1000; // 24 hours
    case 'weekly': return 7 * 24 * 60 * 60 * 1000; // 7 days
    default: return 24 * 60 * 60 * 1000;
  }
}

function getNextScheduledTime(preferences: any): string {
  if (!preferences) return 'Not scheduled';
  
  const now = new Date();
  const frequency = preferences.frequency || 'daily';
  const lastSent = preferences.last_sent_at ? new Date(preferences.last_sent_at) : null;
  
  if (!lastSent) return 'Next available time';
  
  const interval = getFrequencyInterval(frequency);
  const nextTime = new Date(lastSent.getTime() + interval);
  
  return nextTime.toLocaleString();
}