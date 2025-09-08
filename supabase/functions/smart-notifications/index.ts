import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SmartNotificationRequest {
  userId: string;
  notificationType: 'match_suggestion' | 'conversation_reminder' | 'profile_tip' | 'activity_update' | 'engagement_boost';
  personalityId?: string;
  context?: any;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const openaiApiKey = Deno.env.get('OPENAI_API_KEY');
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const { userId, notificationType, personalityId, context } = await req.json() as SmartNotificationRequest;

    console.log(`Generating smart notification for user ${userId}, type: ${notificationType}`);

    // Get user's profile and recent activity for context
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    const { data: personality } = personalityId ? await supabase
      .from('concierge_personalities')
      .select('*')
      .eq('id', personalityId)
      .single() : { data: null };

    // Get recent activity for personalization
    const { data: recentActivity } = await supabase
      .from('concierge_activity_log')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10);

    const notification = await generateSmartNotification(
      notificationType,
      profile,
      personality,
      recentActivity || [],
      context,
      openaiApiKey
    );

    // Store the notification
    const { data: savedNotification, error: insertError } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        type: notificationType,
        title: notification.title,
        message: notification.message,
        action_text: notification.actionText,
        action_url: notification.actionUrl,
        related_user_id: context?.relatedUserId,
        related_match_id: context?.relatedMatchId,
        related_conversation_id: context?.relatedConversationId
      })
      .select()
      .single();

    if (insertError) throw insertError;

    // Log the notification generation
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userId,
        action: `smart_notification_${notificationType}`,
        details: {
          notification_id: savedNotification.id,
          notification_type: notificationType,
          generated_by_ai: true,
          personality_used: personality?.name,
          timestamp: new Date().toISOString()
        }
      });

    return new Response(
      JSON.stringify({
        success: true,
        notification: savedNotification,
        generated_content: notification
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error generating smart notification:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

async function generateSmartNotification(
  type: string,
  profile: any,
  personality: any,
  recentActivity: any[],
  context: any,
  openaiApiKey: string
) {
  const personalityContext = personality ? `
You are ${personality.name} (${personality.avatar_emoji}) - ${personality.description}
Communication style: ${personality.communication_style}
Personality type: ${personality.personality_type}
Use your unique personality traits in the notification tone.
` : '';

  let prompt = '';
  
  switch (type) {
    case 'match_suggestion':
      prompt = `${personalityContext}
Create a personalized notification encouraging the user to check out new matches. Consider their profile and recent activity.

User profile: ${JSON.stringify(profile)}
Recent activity: ${recentActivity.map(a => a.action).join(', ')}

Generate a notification with:
- title: Short, engaging title (max 50 chars)
- message: Personalized message that feels authentic to your personality (max 150 chars)
- actionText: Call-to-action button text (max 20 chars)
- actionUrl: /matches

Make it feel personal and encouraging, not generic.`;
      break;

    case 'conversation_reminder':
      prompt = `${personalityContext}
Create a gentle reminder about an ongoing conversation that needs attention.

Context: ${JSON.stringify(context)}
User profile: ${JSON.stringify(profile)}

Generate a notification encouraging them to continue their conversation:
- title: Warm, friendly reminder (max 50 chars)
- message: Encouraging message about the conversation (max 150 chars)
- actionText: Action button text (max 20 chars)
- actionUrl: /messages/${context?.conversationId || ''}

Be supportive and highlight the potential of the connection.`;
      break;

    case 'profile_tip':
      prompt = `${personalityContext}
Create a helpful tip for improving their dating profile based on their current profile state.

User profile: ${JSON.stringify(profile)}
Recent activity: ${recentActivity.map(a => a.action).join(', ')}

Generate a notification with personalized profile advice:
- title: Encouraging profile improvement tip (max 50 chars)
- message: Specific, actionable advice (max 150 chars)
- actionText: Action button text (max 20 chars)
- actionUrl: /profile-assistance

Focus on one specific improvement that would make the biggest impact.`;
      break;

    case 'activity_update':
      prompt = `${personalityContext}
Create an engaging notification about recent activity or achievements.

Context: ${JSON.stringify(context)}
Recent activity: ${recentActivity.map(a => a.action).join(', ')}

Generate a celebratory or informative notification:
- title: Positive, achievement-focused (max 50 chars)  
- message: Celebrating progress or sharing insights (max 150 chars)
- actionText: Next action to take (max 20 chars)
- actionUrl: ${context?.suggestedUrl || '/matches'}

Make them feel good about their progress and motivated to continue.`;
      break;

    case 'engagement_boost':
      prompt = `${personalityContext}
Create a motivational notification to re-engage a user who's been less active.

User profile: ${JSON.stringify(profile)}
Recent activity: ${recentActivity.map(a => a.action).join(', ')}

Generate an encouraging comeback notification:
- title: Warm welcome back message (max 50 chars)
- message: Motivating message about new opportunities (max 150 chars)
- actionText: Clear next step (max 20 chars)
- actionUrl: /matches

Be understanding about the break and exciting about what awaits them.`;
      break;

    default:
      prompt = `${personalityContext}
Create a general encouraging notification for the user.

Generate a supportive notification:
- title: Positive, general message (max 50 chars)
- message: Encouraging content (max 150 chars)
- actionText: Action text (max 20 chars)
- actionUrl: /matches`;
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openaiApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are an expert at creating personalized, engaging dating app notifications. Always respond with valid JSON containing title, message, actionText, and actionUrl fields. Keep messages concise, positive, and actionable.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 300,
      temperature: 0.8,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  
  try {
    return JSON.parse(data.choices[0].message.content);
  } catch {
    // Fallback notification
    return {
      title: personality ? `${personality.avatar_emoji} New update!` : "Something exciting awaits!",
      message: "Check out what's new in your dating journey",
      actionText: "See Now",
      actionUrl: "/matches"
    };
  }
}