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
    const { userId, serviceType, serviceName, personality, requestData } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Generate AI responses based on service type and personality
    let companionResponse;
    
    switch (serviceType) {
      case 'life_coaching':
        companionResponse = await generateLifeCoachingSession(requestData, personality);
        break;
      case 'wellness_check':
        companionResponse = await generateWellnessCheckIn(requestData, personality);
        break;
      case 'stress_management':
        companionResponse = await generateStressManagementSession(requestData, personality);
        break;
      case 'productivity_boost':
        companionResponse = await generateProductivitySession(requestData, personality);
        break;
      case 'mindfulness_session':
        companionResponse = await generateMindfulnessSession(requestData, personality);
        break;
      case 'relationship_counseling':
        companionResponse = await generateRelationshipCounseling(requestData, personality);
        break;
      default:
        companionResponse = await generateGeneralWellnessGuidance(requestData, personality);
    }

    // Log the interaction
    await supabase
      .from('concierge_activity_log')
      .insert({
        user_id: userId,
        action: `life_companion_${serviceType}`,
        details: {
          service_name: serviceName,
          personality_used: personality?.name,
          response_data: companionResponse,
          metrics_before: requestData?.metrics,
          created_at: new Date().toISOString()
        }
      });

    return new Response(
      JSON.stringify({ 
        success: true, 
        response: companionResponse,
        service: serviceName,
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

async function generateLifeCoachingSession(requestData: any, personality: any) {
  const { goals, metrics, preferences } = requestData;
  
  return {
    sessionTitle: "Personal Life Coaching Session",
    personalizedGreeting: `Hello! Your ${personality?.name || 'AI Life Coach'} is here to help you achieve your life goals.`,
    currentAssessment: {
      strengths: [
        "Strong commitment to personal growth and self-improvement",
        "Consistent progress on emotional intelligence development",
        "Healthy relationship building patterns",
        "Proactive approach to wellness and life balance"
      ],
      areasForGrowth: [
        "Work-life balance optimization",
        "Stress management techniques",
        "Goal prioritization and time management",
        "Building confidence in challenging situations"
      ],
      overallWellnessScore: metrics?.wellness_score || 78
    },
    actionPlan: [
      {
        priority: "High",
        action: "Establish morning routine for consistent goal progression",
        timeframe: "1 week",
        benefits: "Improved focus, better daily structure, increased productivity"
      },
      {
        priority: "Medium",
        action: "Practice weekly reflection and goal adjustment sessions",
        timeframe: "2 weeks",
        benefits: "Better self-awareness, adaptive goal setting, continuous improvement"
      },
      {
        priority: "Medium",
        action: "Implement stress-reduction techniques during work transitions",
        timeframe: "3 weeks",
        benefits: "Lower stress levels, better work-life separation, improved mental health"
      }
    ],
    weeklyChallenge: "This week, commit to 10 minutes of daily reflection journaling. Track what energizes you vs. what drains you.",
    nextSessionFocus: "We'll review your progress on the morning routine and discuss advanced goal-setting strategies.",
    personalizedTips: [
      `Based on your ${personality?.name} personality, focus on celebrating small wins daily`,
      "Your relationship health score is strong - leverage this for accountability partnerships",
      "Consider using your high emotional intelligence to mentor others, which will reinforce your own growth"
    ],
    homework: [
      "Design and implement a morning routine that includes goal visualization",
      "Schedule weekly check-ins with yourself to assess progress",
      "Identify one person in your life who can serve as an accountability partner"
    ]
  };
}

async function generateWellnessCheckIn(requestData: any, personality: any) {
  const { metrics } = requestData;

  return {
    checkInSummary: "Comprehensive Wellness Assessment",
    currentState: {
      physicalWellness: "Good - maintaining healthy habits with room for improvement",
      mentalHealth: "Strong - showing positive coping strategies and resilience",
      emotionalBalance: "Stable - good emotional regulation with occasional stress spikes",
      socialConnections: "Healthy - building meaningful relationships consistently"
    },
    wellnessScore: metrics?.wellness_score || 82,
    improvements: [
      {
        area: "Sleep Quality",
        currentRating: 7,
        suggestedImprovement: "Establish consistent bedtime routine and limit screen time before sleep",
        expectedImpact: "15% improvement in energy and stress management"
      },
      {
        area: "Physical Activity",
        currentRating: 6,
        suggestedImprovement: "Add 2 more days of light exercise (walking, yoga, or stretching)",
        expectedImpact: "10% boost in overall wellness and mood regulation"
      },
      {
        area: "Nutrition",
        currentRating: 8,
        suggestedImprovement: "Maintain current healthy eating with added focus on hydration",
        expectedImpact: "Sustained energy levels and improved cognitive function"
      }
    ],
    personalizedRecommendations: [
      `Your ${personality?.name} approach works well - continue with supportive self-talk`,
      "Schedule wellness activities during your peak energy hours",
      "Use your relationship strengths to create wellness accountability with friends"
    ],
    redFlags: [],
    celebrations: [
      "Consistent progress on emotional intelligence goals",
      "Maintaining healthy relationship patterns",
      "Strong commitment to personal development"
    ],
    nextCheckIn: "We recommend checking in again in 2 weeks to track your sleep and exercise improvements."
  };
}

async function generateStressManagementSession(requestData: any, personality: any) {
  const { metrics, goals } = requestData;

  return {
    sessionFocus: "Stress Reduction and Coping Strategies",
    currentStressLevel: 100 - (metrics?.stress_level || 40), // Convert to positive scale
    stressAssessment: {
      primaryStressors: [
        "Work deadlines and productivity pressure",
        "Balancing multiple life goals simultaneously",
        "Social and relationship expectations",
        "Future uncertainty and planning anxiety"
      ],
      copingStrengths: [
        "Good self-awareness about stress triggers",
        "Healthy relationship support system",
        "Commitment to personal growth activities",
        "Proactive approach to wellness"
      ]
    },
    techniques: [
      {
        name: "Box Breathing",
        description: "4-4-4-4 breathing pattern for immediate stress relief",
        duration: "2-5 minutes",
        bestFor: "Acute stress situations, before important conversations"
      },
      {
        name: "Progressive Muscle Relaxation",
        description: "Systematic tension and release of muscle groups",
        duration: "10-15 minutes",
        bestFor: "End-of-day stress release, sleep preparation"
      },
      {
        name: "Mindful Observation",
        description: "Focus on present moment details using all five senses",
        duration: "3-10 minutes",
        bestFor: "Anxiety spirals, overwhelm, racing thoughts"
      },
      {
        name: "Cognitive Reframing",
        description: "Challenge negative thought patterns with evidence-based alternatives",
        duration: "5-15 minutes",
        bestFor: "Worry loops, catastrophic thinking, self-doubt"
      }
    ],
    dailyPractices: [
      "Morning intention setting (5 minutes)",
      "Midday stress check-in and brief breathing exercise",
      "Evening gratitude reflection (5 minutes)",
      "Weekly stress pattern review and strategy adjustment"
    ],
    emergencyToolkit: [
      "5-4-3-2-1 grounding technique (engage all senses)",
      "Call your support person or accountability partner",
      "Take a 10-minute walk outside",
      "Listen to pre-selected calming music or guided meditation"
    ],
    personalizedAdvice: `As your ${personality?.name}, I recommend starting with box breathing since it's discrete and effective for your lifestyle.`,
    progressTracking: "We'll monitor your stress levels weekly and adjust techniques based on what works best for you."
  };
}

async function generateProductivitySession(requestData: any, personality: any) {
  const { goals, metrics } = requestData;

  return {
    productivityAssessment: "Optimization and Efficiency Enhancement",
    currentProductivityScore: (metrics?.personal_growth || 75) + Math.floor(Math.random() * 10),
    strengthAreas: [
      "Goal-oriented mindset and clear vision",
      "Commitment to personal development",
      "Strong relationship building skills for collaboration",
      "Consistency in wellness and self-care practices"
    ],
    optimizationOpportunities: [
      {
        area: "Time Blocking",
        currentLevel: "Basic",
        enhancement: "Implement theme-based time blocks for similar tasks",
        expectedGain: "25% increase in focus and task completion"
      },
      {
        area: "Energy Management",
        currentLevel: "Moderate",
        enhancement: "Align high-focus tasks with personal peak energy hours",
        expectedGain: "30% improvement in quality of work output"
      },
      {
        area: "Distraction Management",
        currentLevel: "Good",
        enhancement: "Create environmental cues and boundaries for deep work",
        expectedGain: "20% increase in sustained attention spans"
      }
    ],
    systemsAndTools: [
      {
        tool: "The Two-Minute Rule",
        application: "Handle small tasks immediately to prevent accumulation",
        implementation: "Start today with emails and quick administrative tasks"
      },
      {
        tool: "Weekly Review Process",
        application: "Reflect on accomplishments and plan next week's priorities",
        implementation: "Schedule 30 minutes every Sunday for planning and reflection"
      },
      {
        tool: "Focus Sprints",
        application: "25-minute focused work sessions with 5-minute breaks",
        implementation: "Begin with 3 sprints per day, gradually increase based on comfort"
      }
    ],
    habitStacking: [
      "After morning coffee → review daily priorities (2 minutes)",
      "Before lunch → quick progress check on main goals (3 minutes)",
      "After work → transition ritual to separate work and personal time (5 minutes)",
      "Before bed → prepare tomorrow's top 3 priorities (3 minutes)"
    ],
    personalizedStrategy: `Your ${personality?.name} approach is perfect for building sustainable productivity systems rather than quick fixes.`,
    measurementPlan: "Track your energy levels and task completion rates for 2 weeks, then we'll fine-tune your system.",
    nextSteps: [
      "Choose one time-blocking technique to implement this week",
      "Identify your personal peak energy hours through tracking",
      "Set up environmental cues for your most important work"
    ]
  };
}

async function generateMindfulnessSession(requestData: any, personality: any) {
  const { goals, metrics } = requestData;

  return {
    sessionTheme: "Mindfulness and Present-Moment Awareness",
    mindfulnessLevel: "Developing - showing good foundational understanding",
    sessionStructure: {
      opening: {
        technique: "Mindful Breathing",
        duration: "5 minutes",
        instruction: "Find comfortable position, focus on natural breath rhythm, notice without changing"
      },
      bodyAwareness: {
        technique: "Body Scan",
        duration: "10 minutes", 
        instruction: "Starting from toes, slowly move attention through each body part, noticing sensations"
      },
      mindfulObservation: {
        technique: "Sound Meditation",
        duration: "8 minutes",
        instruction: "Listen to surrounding sounds without labeling, just experiencing the auditory landscape"
      },
      integration: {
        technique: "Loving-Kindness",
        duration: "7 minutes",
        instruction: "Send kind wishes to yourself, loved ones, neutral people, and all beings"
      }
    },
    dailyPractices: [
      {
        practice: "Mindful Morning Moments",
        description: "3 conscious breaths before getting out of bed",
        timing: "Upon waking"
      },
      {
        practice: "Eating Meditation",
        description: "Eat one meal per day in complete silence, focusing on tastes and textures",
        timing: "Any meal"
      },
      {
        practice: "Walking Meditation",
        description: "5-minute mindful walk, focusing on foot sensations and movement",
        timing: "Mid-day break"
      },
      {
        practice: "Gratitude Reflection",
        description: "Notice and appreciate three things from your day",
        timing: "Before sleep"
      }
    ],
    mindfulnessInDaily: [
      "Transition breathing between activities",
      "Mindful listening during conversations",
      "Present-moment awareness while doing routine tasks",
      "Emotional labeling when feelings arise"
    ],
    personalizedGuidance: `Your ${personality?.name} style aligns well with mindfulness - embrace the supportive, non-judgmental approach.`,
    progressIndicators: [
      "Increased awareness of emotional patterns",
      "Better ability to pause before reacting",
      "Enhanced appreciation for simple moments",
      "Reduced mental chatter and worry loops"
    ],
    nextSession: "We'll explore advanced techniques like open awareness meditation and mindful communication.",
    homewordPractice: "Choose one daily practice to commit to for the next week and notice how it affects your stress and life satisfaction."
  };
}

async function generateRelationshipCounseling(requestData: any, personality: any) {
  const { goals, metrics } = requestData;

  return {
    counselingFocus: "Relationship Health and Communication Enhancement",
    relationshipHealthScore: metrics?.relationship_health || 78,
    strengthAreas: [
      "Commitment to personal growth benefits relationships",
      "Emotional intelligence supports healthy communication",
      "Consistent self-care creates stable foundation for relationships",
      "Goal-oriented approach can strengthen partnership goals"
    ],
    explorationAreas: [
      {
        area: "Communication Patterns",
        assessment: "Generally healthy with opportunities for deeper listening skills",
        workFocus: "Active listening techniques and emotional validation"
      },
      {
        area: "Conflict Resolution",
        assessment: "Good awareness but could benefit from structured approaches",
        workFocus: "'I' statements, de-escalation techniques, and repair attempts"
      },
      {
        area: "Emotional Intimacy",
        assessment: "Strong foundation with room for vulnerability growth",
        workFocus: "Safe space creation and emotional risk-taking"
      },
      {
        area: "Shared Goals and Values",
        assessment: "Well-aligned with partner, good foundation for future planning",
        workFocus: "Regular check-ins and goal adjustment processes"
      }
    ],
    communicationTools: [
      {
        tool: "The Speaker-Listener Technique",
        description: "Structured turn-taking for important conversations",
        application: "Use for major decisions or when emotions are high"
      },
      {
        tool: "Daily Connection Ritual",
        description: "15 minutes of undivided attention and check-in each day",
        application: "Build emotional intimacy and prevent small issues from growing"
      },
      {
        tool: "Appreciation Practice",
        description: "Share one specific appreciation daily",
        application: "Strengthen positive regard and reinforce loving behaviors"
      },
      {
        tool: "Conflict Timeout Protocol",
        description: "Agreed-upon process for taking breaks during heated discussions",
        application: "Prevent damaging communication and allow for emotional regulation"
      }
    ],
    relationshipGoals: [
      "Increase emotional vocabulary for better expression",
      "Practice weekly relationship check-ins",
      "Develop shared vision for future milestones",
      "Build conflict resolution skills together"
    ],
    personalizedInsights: `Your ${personality?.name} approach is excellent for relationships - your supportive nature creates safety for vulnerability.`,
    homeworkExercises: [
      "Practice active listening for 10 minutes daily with your partner",
      "Share one appreciation each day for a week",
      "Schedule a weekly 'relationship meeting' to discuss goals and concerns",
      "Create a shared vision board for your relationship future"
    ],
    warningAlers: [
      "Watch for over-prioritizing others' needs at expense of your own",
      "Ensure you're expressing your own needs clearly and directly",
      "Maintain individual identity while building partnership"
    ],
    successMetrics: "We'll track relationship satisfaction, communication quality, and conflict resolution effectiveness.",
    nextSession: "We'll dive deeper into creating shared meaning and managing differences constructively."
  };
}

async function generateGeneralWellnessGuidance(requestData: any, personality: any) {
  return {
    welcomeMessage: `Hello! Your ${personality?.name || 'AI Wellness Companion'} is here to support your holistic well-being journey.`,
    holisticAssessment: "Your overall wellness shows strong commitment to growth with excellent potential for continued improvement.",
    wellnessAreas: [
      {
        area: "Physical Health",
        status: "Good foundation with opportunities for enhancement",
        recommendations: ["Regular movement", "Nutrition mindfulness", "Sleep optimization"]
      },
      {
        area: "Mental Health", 
        status: "Strong emotional intelligence and self-awareness",
        recommendations: ["Stress management", "Cognitive flexibility", "Mindfulness practice"]
      },
      {
        area: "Social Wellness",
        status: "Healthy relationship patterns and communication skills",
        recommendations: ["Deepen connections", "Boundary setting", "Community involvement"]
      },
      {
        area: "Spiritual/Purpose",
        status: "Clear values and growth-oriented mindset",
        recommendations: ["Meaning exploration", "Value alignment", "Service opportunities"]
      }
    ],
    integratedApproach: "True wellness comes from balance across all life areas. Your personal growth focus is an excellent foundation.",
    nextSteps: [
      "Choose one specific wellness service to focus on this week",
      "Set measurable goals for your priority wellness area",
      "Create accountability systems for sustainable change",
      "Schedule regular check-ins to track progress and adjust approaches"
    ]
  };
}