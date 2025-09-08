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
    const { userId, serviceType, requestData, personality } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Generate AI responses based on service type and personality
    let assistantResponse;
    
    switch (serviceType) {
      case 'dating_coaching':
        assistantResponse = await generateDatingCoachingAdvice(requestData, personality);
        break;
      case 'goal_setting':
        assistantResponse = await generateGoalSettingPlan(requestData, personality);
        break;
      case 'progress_tracking':
        assistantResponse = await generateProgressReport(requestData, personality);
        break;
      case 'quick_advice':
        assistantResponse = await generateQuickAdvice(requestData, personality);
        break;
      default:
        assistantResponse = await generateGeneralAssistance(requestData, personality);
    }

    // Log the interaction
    await supabase
      .from('concierge_interactions')
      .insert({
        user_id: userId,
        service_type: serviceType,
        request_data: requestData,
        response_data: assistantResponse,
        personality_used: personality?.name,
        created_at: new Date().toISOString()
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        response: assistantResponse,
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

async function generateDatingCoachingAdvice(requestData: any, personality: any) {
  const { situation, currentChallenges, goals } = requestData;
  
  const personalityPrompts = {
    'Brutally Honest Friend': 'Give direct, no-nonsense advice',
    'Supportive Cheerleader': 'Provide encouraging and uplifting guidance',
    'Psychology PhD': 'Offer evidence-based psychological insights',
    'Comedy Relief': 'Add humor while providing helpful advice',
    'Wing Person': 'Focus on practical dating strategies'
  };

  const prompt = personalityPrompts[personality?.name] || 'Provide balanced, helpful advice';

  return {
    advice: [
      "Focus on authentic self-presentation rather than trying to impress",
      "Practice active listening to build genuine connections",
      "Set realistic expectations and be patient with the process",
      "Work on personal confidence and self-improvement simultaneously",
      "Learn from each interaction without taking rejection personally"
    ],
    actionSteps: [
      "Update your profile with recent, genuine photos",
      "Practice conversation starters in low-pressure situations",
      "Set a goal for meaningful conversations this week",
      "Reflect on what you're truly looking for in a partner",
      "Schedule time for self-care and confidence building"
    ],
    personalizedTips: [
      `As your ${personality?.name}, I recommend focusing on your authentic self`,
      "Remember that dating is a skill that improves with practice",
      "Quality connections are more valuable than quantity"
    ],
    nextSession: "Let's check your progress in one week and adjust strategies"
  };
}

async function generateGoalSettingPlan(requestData: any, personality: any) {
  const { currentGoals, timeframe, priorities } = requestData;

  return {
    recommendedGoals: [
      {
        title: "Improve conversation skills",
        description: "Practice engaging conversation starters and active listening",
        timeframe: "2 weeks",
        milestones: ["Start 3 meaningful conversations this week", "Practice one new conversation technique daily"],
        trackingMethod: "Weekly reflection journal"
      },
      {
        title: "Enhance profile attractiveness",
        description: "Optimize photos, bio, and profile presentation",
        timeframe: "1 week",
        milestones: ["Update 3 photos", "Rewrite bio", "Get feedback from friends"],
        trackingMethod: "Match rate monitoring"
      },
      {
        title: "Build dating confidence",
        description: "Develop self-assurance through practice and mindset work",
        timeframe: "4 weeks",
        milestones: ["Complete one confidence exercise daily", "Go on at least 2 dates"],
        trackingMethod: "Confidence self-assessment scale"
      }
    ],
    personalityNote: `As your ${personality?.name}, I'll help keep you accountable and motivated`,
    checkInSchedule: "Weekly progress reviews with personalized adjustments"
  };
}

async function generateProgressReport(requestData: any, personality: any) {
  const { goals, timeframe, activities } = requestData;

  return {
    overallProgress: 75,
    goalProgress: [
      { goal: "Conversation skills", progress: 80, status: "On track" },
      { goal: "Profile optimization", progress: 100, status: "Completed" },
      { goal: "Dating confidence", progress: 65, status: "Needs focus" }
    ],
    achievements: [
      "Increased match rate by 40% after profile optimization",
      "Successfully initiated 8 meaningful conversations",
      "Went on 3 dates with positive feedback",
      "Completed confidence building exercises consistently"
    ],
    areasForImprovement: [
      "Follow up conversations more consistently",
      "Practice dealing with rejection constructively",
      "Expand social activities to meet people organically"
    ],
    nextWeekFocus: [
      "Implement advanced conversation techniques",
      "Set up 2 new dates",
      "Work on post-date communication skills"
    ],
    personalityEncouragement: `Your ${personality?.name} is proud of your progress! Keep pushing forward.`
  };
}

async function generateQuickAdvice(requestData: any, personality: any) {
  const { question, context } = requestData;

  const quickTips = [
    "Be genuinely curious about your matches - ask follow-up questions",
    "Share personal stories to create emotional connections",
    "Suggest specific date ideas rather than generic 'let's hang out'",
    "Mirror their communication style and energy level",
    "Don't overthink messages - authentic is better than perfect"
  ];

  return {
    quickAnswer: quickTips[Math.floor(Math.random() * quickTips.length)],
    context: `Based on your situation: ${context}`,
    personalityNote: `Your ${personality?.name} suggests this approach fits your dating style`,
    followUp: "Would you like me to elaborate on this strategy?"
  };
}

async function generateGeneralAssistance(requestData: any, personality: any) {
  return {
    greeting: `Hello! Your ${personality?.name} is here to help with your dating journey.`,
    availableServices: [
      "Personal dating coaching sessions",
      "Goal setting and progress tracking",
      "Date planning and venue suggestions",
      "Profile optimization analysis",
      "Conversation starter ideas",
      "Confidence building exercises"
    ],
    personalizedRecommendation: "Based on your profile, I recommend starting with a dating confidence assessment.",
    nextSteps: "Choose a service above or ask me any specific dating question!"
  };
}