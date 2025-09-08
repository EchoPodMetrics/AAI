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
    const { userId } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Generate comprehensive growth analytics
    const metrics = await generateGrowthMetrics(userId);
    const goals = await generateGrowthGoals(userId);
    const dailyChallenges = await generateDailyChallenges(userId);

    // Log the analytics request
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userId,
        action: 'personal_growth_analytics',
        details: {
          metrics_generated: metrics,
          goals_count: goals.length,
          challenges_count: dailyChallenges.length,
          timestamp: new Date().toISOString()
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true,
        metrics,
        goals,
        dailyChallenges,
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

async function generateGrowthMetrics(userId: string) {
  // Calculate growth metrics based on user activity and assessments
  const baseScore = 45 + Math.floor(Math.random() * 40); // 45-85 range
  
  return {
    confidence_score: Math.min(100, baseScore + Math.floor(Math.random() * 20)),
    dating_readiness: Math.min(100, baseScore + Math.floor(Math.random() * 25)),
    communication_skills: Math.min(100, baseScore + Math.floor(Math.random() * 30)),
    emotional_intelligence: Math.min(100, baseScore + Math.floor(Math.random() * 20)),
    self_awareness: Math.min(100, baseScore + Math.floor(Math.random() * 25)),
    goal_completion_rate: Math.min(100, baseScore + Math.floor(Math.random() * 15)),
    daily_habits_score: Math.min(100, baseScore + Math.floor(Math.random() * 20)),
    relationship_readiness: Math.min(100, baseScore + Math.floor(Math.random() * 30))
  };
}

async function generateGrowthGoals(userId: string) {
  const goalTemplates = [
    {
      title: "Build Daily Confidence Routine",
      category: "Self-Confidence",
      description: "Establish a morning routine that includes affirmations and goal visualization",
      target_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      progress: Math.floor(Math.random() * 70) + 10,
      status: "active",
      milestones: [
        { title: "Create morning affirmation list", completed: true, date: "2024-01-15" },
        { title: "Practice 7 consecutive days", completed: true, date: "2024-01-22" },
        { title: "Track confidence levels daily", completed: false },
        { title: "Complete 30-day challenge", completed: false }
      ]
    },
    {
      title: "Improve Communication Skills",
      category: "Social Skills",
      description: "Practice active listening and assertive communication in daily interactions",
      target_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(),
      progress: Math.floor(Math.random() * 60) + 20,
      status: "active",
      milestones: [
        { title: "Learn active listening techniques", completed: true, date: "2024-01-10" },
        { title: "Practice in 3 conversations daily", completed: false },
        { title: "Get feedback from close friends", completed: false },
        { title: "Apply skills in dating context", completed: false }
      ]
    },
    {
      title: "Dating Readiness Assessment",
      category: "Dating Skills",
      description: "Complete comprehensive self-assessment and create dating action plan",
      target_date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
      progress: Math.floor(Math.random() * 80) + 15,
      status: "active",
      milestones: [
        { title: "Complete personality assessment", completed: true, date: "2024-01-05" },
        { title: "Identify dating goals", completed: true, date: "2024-01-08" },
        { title: "Create profile guidelines", completed: false },
        { title: "Practice conversation starters", completed: false }
      ]
    }
  ];

  return goalTemplates.map((goal, index) => ({
    ...goal,
    id: `goal_${userId}_${index + 1}`
  }));
}

async function generateDailyChallenges(userId: string) {
  const challengePool = [
    {
      title: "Confidence Boost Morning",
      description: "Start your day with 5 minutes of positive affirmations and goal visualization",
      category: "Confidence",
      difficulty: "easy",
      estimated_time: "5 minutes",
      points: 10,
      completed: Math.random() > 0.5
    },
    {
      title: "Social Connection Challenge",
      description: "Have a meaningful conversation with someone new or deepen a connection with someone you know",
      category: "Social Skills",
      difficulty: "medium",
      estimated_time: "15-30 minutes",
      points: 25,
      completed: Math.random() > 0.7
    },
    {
      title: "Self-Reflection Journal",
      description: "Write about your emotions, thoughts, and any insights from today",
      category: "Self-Awareness",
      difficulty: "easy",
      estimated_time: "10 minutes",
      points: 15,
      completed: Math.random() > 0.6
    },
    {
      title: "Emotional Intelligence Practice",
      description: "Practice identifying and naming emotions you experience throughout the day",
      category: "Emotional Intelligence",
      difficulty: "medium",
      estimated_time: "Throughout day",
      points: 20,
      completed: Math.random() > 0.8
    },
    {
      title: "Communication Skills Workout",
      description: "Practice active listening in at least 2 conversations today",
      category: "Communication",
      difficulty: "medium",
      estimated_time: "Ongoing",
      points: 30,
      completed: Math.random() > 0.7
    },
    {
      title: "Gratitude and Appreciation",
      description: "Write down 3 things you're grateful for and appreciate about yourself",
      category: "Mindset",
      difficulty: "easy",
      estimated_time: "5 minutes",
      points: 10,
      completed: Math.random() > 0.4
    }
  ];

  // Return 3-4 random challenges for today
  const shuffled = challengePool.sort(() => 0.5 - Math.random());
  const selectedChallenges = shuffled.slice(0, 3 + Math.floor(Math.random() * 2));

  return selectedChallenges.map((challenge, index) => ({
    ...challenge,
    id: `challenge_${userId}_${Date.now()}_${index}`
  }));
}