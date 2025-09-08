import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userId, action, sessionId, category } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    let result;

    switch (action) {
      case 'get_coaching_data':
        result = await getCoachingData(userId);
        break;
      case 'start_session':
        result = await startCoachingSession(userId, sessionId);
        break;
      case 'get_personalized_advice':
        result = await generatePersonalizedAdvice(userId, category);
        break;
      default:
        throw new Error('Invalid action');
    }

    // Log the coaching activity
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userId,
        action: `dating_coaching_${action}`,
        details: {
          session_id: sessionId,
          category: category,
          result_data: result,
          timestamp: new Date().toISOString()
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true,
        ...result,
        timestamp: new Date().toISOString()
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})

async function getCoachingData(userId: string) {
  const metrics = generateCoachingMetrics();
  const tips = generateExpertTips();
  const sessions = generateCoachingSessions();

  return {
    metrics,
    tips,
    sessions
  };
}

async function startCoachingSession(userId: string, sessionId: string) {
  return {
    sessionStarted: true,
    sessionId,
    startTime: new Date().toISOString(),
    estimatedCompletion: new Date(Date.now() + 45 * 60 * 1000).toISOString()
  };
}

async function generatePersonalizedAdvice(userId: string, category: string) {
  const adviceMap = {
    conversation: {
      title: "Personalized Conversation Starters",
      tips: [
        "Ask about their passions and what excites them most",
        "Share a genuine compliment about something in their profile",
        "Ask about their ideal weekend or favorite way to unwind",
        "Discuss travel experiences or dream destinations"
      ]
    },
    profile: {
      title: "Profile Optimization Tips",
      tips: [
        "Add more photos showing your hobbies and interests",
        "Write a bio that tells a story, not just lists facts",
        "Include photos with friends to show your social side",
        "Update your profile regularly to stay active"
      ]
    },
    date_ideas: {
      title: "Creative Date Ideas",
      tips: [
        "Visit a local farmers market and cook together",
        "Try a new activity like mini golf or escape room",
        "Attend a local event or festival",
        "Take a photography walk in an interesting neighborhood"
      ]
    },
    confidence: {
      title: "Confidence Building Strategies",
      tips: [
        "Practice positive self-talk before dates",
        "Focus on learning about them rather than impressing",
        "Remember that rejection isn't personal",
        "Celebrate small wins and progress"
      ]
    }
  };

  return adviceMap[category] || adviceMap.conversation;
}

function generateCoachingMetrics() {
  const baseScore = 50 + Math.floor(Math.random() * 35); // 50-85 range
  
  return {
    dating_confidence: Math.min(100, baseScore + Math.floor(Math.random() * 20)),
    conversation_skills: Math.min(100, baseScore + Math.floor(Math.random() * 25)),
    first_date_success: Math.min(100, baseScore + Math.floor(Math.random() * 30)),
    profile_optimization: Math.min(100, baseScore + Math.floor(Math.random() * 20)),
    match_quality: Math.min(100, baseScore + Math.floor(Math.random() * 25)),
    response_rate: Math.min(100, baseScore + Math.floor(Math.random() * 35))
  };
}

function generateExpertTips() {
  return [
    {
      id: "tip_001",
      title: "The Power of Active Listening",
      category: "Communication",
      difficulty: "medium",
      content: "Most people focus on what they'll say next instead of truly listening. Practice being fully present in conversations.",
      actionable_steps: [
        "Put away your phone during conversations",
        "Ask follow-up questions about what they shared",
        "Reflect back what you heard to show understanding",
        "Notice their emotions, not just their words"
      ],
      estimated_impact: "High",
      is_personalized: true,
      tags: ["listening", "communication", "connection"]
    },
    {
      id: "tip_002",
      title: "Creating Authentic Profile Photos",
      category: "Profile Optimization",
      difficulty: "easy",
      content: "Your photos should tell the story of who you are. Mix professional shots with candid moments that show your personality.",
      actionable_steps: [
        "Include at least one full-body photo",
        "Show yourself doing activities you enjoy",
        "Have at least one photo with friends",
        "Ensure good lighting and image quality",
        "Smile genuinely in your main photo"
      ],
      estimated_impact: "High",
      is_personalized: false,
      tags: ["photos", "profile", "authenticity"]
    },
    {
      id: "tip_003", 
      title: "First Date Conversation Flow",
      category: "Dating Skills",
      difficulty: "medium",
      content: "Great conversations have a natural rhythm. Learn to balance sharing about yourself with discovering who they are.",
      actionable_steps: [
        "Start with light, positive topics",
        "Use the 'Yes, and...' technique to build on their stories",
        "Share personal anecdotes that reveal your values",
        "Ask open-ended questions that invite storytelling"
      ],
      estimated_impact: "Medium",
      is_personalized: true,
      tags: ["first-date", "conversation", "storytelling"]
    },
    {
      id: "tip_004",
      title: "Building Dating Confidence",
      category: "Mindset",
      difficulty: "easy",
      content: "Confidence comes from knowing your worth isn't determined by dating outcomes. Focus on being curious about others rather than trying to impress.",
      actionable_steps: [
        "Practice daily affirmations about your unique qualities",
        "Reframe rejections as incompatibility, not inadequacy",
        "Set process goals rather than outcome goals",
        "Celebrate progress and small wins"
      ],
      estimated_impact: "High",
      is_personalized: false,
      tags: ["confidence", "mindset", "self-worth"]
    }
  ];
}

function generateCoachingSessions() {
  return [
    {
      id: "session_001",
      title: "Mastering First Impressions",
      description: "Learn how to make a lasting positive first impression both online and in person",
      duration: "45 minutes",
      type: "video",
      difficulty: "beginner",
      topics: ["body language", "conversation starters", "confidence", "authenticity"],
      progress: 0,
      completed: false,
      next_session: "session_002"
    },
    {
      id: "session_002", 
      title: "The Art of Meaningful Conversation",
      description: "Develop skills for creating deep, engaging conversations that build connection",
      duration: "60 minutes",
      type: "video",
      difficulty: "intermediate",
      topics: ["active listening", "storytelling", "emotional intelligence", "vulnerability"],
      progress: 75,
      completed: false,
      next_session: "session_003"
    },
    {
      id: "session_003",
      title: "Dating Profile Optimization Workshop",
      description: "Create an irresistible dating profile that attracts your ideal matches",
      duration: "40 minutes",
      type: "text",
      difficulty: "beginner",
      topics: ["photo selection", "bio writing", "authenticity", "marketing yourself"],
      progress: 100,
      completed: true,
      next_session: "session_004"
    },
    {
      id: "session_004",
      title: "Handling Rejection and Building Resilience",
      description: "Develop a healthy mindset around dating setbacks and maintain confidence",
      duration: "35 minutes",
      type: "audio",
      difficulty: "intermediate",
      topics: ["resilience", "self-worth", "reframing", "emotional regulation"],
      progress: 0,
      completed: false,
      next_session: "session_005"
    },
    {
      id: "session_005",
      title: "Planning Memorable Dates",
      description: "Design dates that create connection and leave lasting positive impressions",
      duration: "50 minutes",
      type: "video",
      difficulty: "intermediate",
      topics: ["date planning", "creativity", "logistics", "follow-up"],
      progress: 0,
      completed: false
    }
  ];
}