import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.56.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RelationshipIntelligenceRequest {
  type: 'suggest_questions' | 'analyze_response' | 'detect_red_flags' | 'relationship_education' | 'compatibility_assessment';
  context: {
    conversationHistory?: any[];
    currentStage: 'getting_to_know' | 'building_trust' | 'deepening_connection' | 'assessing_compatibility';
    userResponse?: string;
    partnerResponse?: string;
    userId: string;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const request: RelationshipIntelligenceRequest = await req.json();
    console.log('Relationship intelligence request:', request.type);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const openaiKey = Deno.env.get('OPENAI_API_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    let result;
    
    switch (request.type) {
      case 'suggest_questions':
        result = await suggestMeaningfulQuestions(request, supabase, openaiKey);
        break;
      case 'analyze_response':
        result = await analyzePartnerResponse(request, openaiKey);
        break;
      case 'detect_red_flags':
        result = await detectRedFlags(request, openaiKey);
        break;
      case 'relationship_education':
        result = await provideRelationshipEducation(request, openaiKey);
        break;
      case 'compatibility_assessment':
        result = await assessCompatibility(request, supabase, openaiKey);
        break;
      default:
        throw new Error('Invalid request type');
    }

    return new Response(
      JSON.stringify({ success: true, ...result }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in relationship-intelligence:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function suggestMeaningfulQuestions(request: RelationshipIntelligenceRequest, supabase: any, openaiKey: string) {
  const { context } = request;
  
  // Get relationship psychology knowledge base
  const relationshipQuestions = getQuestionsByStage(context.currentStage);
  
  const systemPrompt = `You are a relationship psychology expert and dating coach. Based on established relationship research and psychology, suggest meaningful questions that help build genuine connections while identifying compatibility and potential red flags.

Current Stage: ${context.currentStage}
Context: This is for people seeking healthy, long-term relationships.

Guidelines:
- Questions should reveal character, values, and emotional intelligence
- Include follow-up probes based on attachment theory and relationship psychology
- Help users understand what healthy vs unhealthy responses look like
- Focus on building emotional intimacy safely
- Suggest 5 questions with explanations of what to listen for

Base your suggestions on established relationship research from:
- Dr. John Gottman's relationship research
- Attachment theory (Bowlby, Ainsworth)
- Dr. Sue Johnson's Emotionally Focused Therapy
- Dr. Helen Fisher's love and attachment research`;

  const conversationHistory = context.conversationHistory?.slice(-6).map(msg => 
    `${msg.sender_id === context.userId ? 'You' : 'Them'}: ${msg.content}`
  ).join('\n') || 'New conversation';

  const userPrompt = `
Recent conversation:
${conversationHistory}

Relationship stage: ${context.currentStage}

Please suggest 5 meaningful questions that will help build connection and reveal important compatibility factors. For each question, explain:
1. What this question reveals about the person
2. What healthy responses sound like
3. What red flags to watch for
4. Why this question matters for long-term relationship success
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
      max_completion_tokens: 1200,
    }),
  });

  const data = await response.json();
  const suggestions = data.choices[0].message.content;

  return {
    questions: parseQuestionSuggestions(suggestions),
    educationalContent: getEducationalContent(context.currentStage),
    psychologyInsights: getStageInsights(context.currentStage)
  };
}

async function analyzePartnerResponse(request: RelationshipIntelligenceRequest, openaiKey: string) {
  const { context } = request;
  
  const systemPrompt = `You are a relationship psychology expert analyzing dating conversation responses for emotional intelligence, attachment style, and relationship readiness.

Analyze responses based on:
- Emotional intelligence indicators
- Attachment theory patterns (secure, anxious, avoidant, disorganized)
- Communication style and conflict resolution approaches
- Values alignment and life goal compatibility
- Red flags vs green flags in responses

Provide insights that help users make informed decisions about relationship potential.`;

  const userPrompt = `
Partner's response: "${context.partnerResponse}"
Conversation stage: ${context.currentStage}

Please analyze this response for:
1. Emotional intelligence level (high/medium/low with examples)
2. Likely attachment style and what this means
3. Communication patterns observed
4. Green flags (positive indicators)
5. Yellow flags (things to explore further)
6. Red flags (concerning patterns)
7. Suggested follow-up questions to gain clarity
8. Overall relationship potential assessment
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
      max_completion_tokens: 1000,
    }),
  });

  const data = await response.json();
  const analysis = data.choices[0].message.content;

  return {
    responseAnalysis: parseResponseAnalysis(analysis),
    attachmentStyleInsights: extractAttachmentInsights(analysis),
    recommendedActions: extractRecommendations(analysis),
    relationshipPotential: extractPotentialScore(analysis)
  };
}

async function detectRedFlags(request: RelationshipIntelligenceRequest, openaiKey: string) {
  const { context } = request;
  
  const redFlagDatabase = [
    'Love bombing (excessive early affection)',
    'Boundary violations',
    'Controlling behavior',
    'Gaslighting or invalidation',
    'Inconsistent communication',
    'Avoidance of personal topics',
    'Disrespect toward others',
    'Substance abuse indicators',
    'Financial irresponsibility',
    'Anger management issues',
    'Narcissistic patterns',
    'Codependency signs',
    'Emotional unavailability',
    'Past relationship patterns'
  ];

  const systemPrompt = `You are a relationship safety expert trained to identify concerning patterns in dating conversations. Your goal is to help users recognize red flags early while avoiding false alarms.

Red flag categories to assess:
${redFlagDatabase.join(', ')}

Provide specific, actionable guidance based on established psychology research. Be thorough but balanced - not every concerning behavior is a dealbreaker, but users should be informed.`;

  const conversationHistory = context.conversationHistory?.slice(-10).map(msg => 
    `${msg.sender_id === context.userId ? 'You' : 'Them'}: ${msg.content}`
  ).join('\n') || '';

  const userPrompt = `
Conversation history:
${conversationHistory}

Please analyze this conversation for potential red flags. For each concern identified:
1. Specific behavior or pattern observed
2. Why this is concerning (psychological basis)
3. Severity level (minor concern, moderate caution, major red flag)
4. What to watch for going forward
5. How to address this if appropriate
6. When to consider ending contact

Also identify any green flags (positive indicators) to provide balanced perspective.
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
      max_completion_tokens: 1000,
    }),
  });

  const data = await response.json();
  const analysis = data.choices[0].message.content;

  return {
    redFlags: extractRedFlags(analysis),
    greenFlags: extractGreenFlags(analysis),
    safetyRecommendations: extractSafetyRecommendations(analysis),
    overallAssessment: extractOverallAssessment(analysis)
  };
}

async function provideRelationshipEducation(request: RelationshipIntelligenceRequest, openaiKey: string) {
  const { context } = request;
  
  const educationalTopics = {
    getting_to_know: [
      'Healthy vs. unhealthy attachment styles',
      'Green flags in early dating',
      'Building trust gradually',
      'Communication red flags'
    ],
    building_trust: [
      'Emotional availability signs',
      'Conflict resolution styles',
      'Boundary setting and respect',
      'Past relationship patterns'
    ],
    deepening_connection: [
      'Intimacy building stages',
      'Values alignment importance',
      'Future planning discussions',
      'Family dynamics and influence'
    ],
    assessing_compatibility: [
      'Long-term compatibility factors',
      'Deal breakers vs. compromises',
      'Relationship timeline discussions',
      'Life goal alignment'
    ]
  };

  const systemPrompt = `You are a relationship educator providing evidence-based guidance on healthy relationship development. Use research from leading relationship psychologists to educate users about building strong, lasting connections.

Current focus: ${context.currentStage}
Educational topics: ${educationalTopics[context.currentStage]?.join(', ')}

Provide practical, actionable education that helps users:
- Recognize healthy relationship patterns
- Understand relationship psychology
- Make informed dating decisions
- Build stronger connections
- Avoid common relationship pitfalls`;

  const userPrompt = `
Please provide educational content for someone in the "${context.currentStage}" stage of dating. Include:

1. Key relationship psychology concepts for this stage
2. What healthy progression looks like
3. Common mistakes to avoid
4. Signs of a secure, healthy connection
5. Warning signs to watch for
6. Practical tips for building stronger bonds
7. Research-backed insights about this stage

Make it practical and actionable for someone actively dating.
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
      max_completion_tokens: 1200,
    }),
  });

  const data = await response.json();
  const education = data.choices[0].message.content;

  return {
    educationalContent: parseEducationalContent(education),
    keyInsights: extractKeyInsights(education),
    actionableSteps: extractActionableSteps(education),
    researchBasis: extractResearchBasis(education)
  };
}

async function assessCompatibility(request: RelationshipIntelligenceRequest, supabase: any, openaiKey: string) {
  const { context } = request;
  
  // Get user's profile and preferences for comprehensive analysis
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', context.userId)
    .single();

  const { data: matchingPrefs } = await supabase
    .from('user_matching_preferences')
    .select('*')
    .eq('user_id', context.userId)
    .single();

  const systemPrompt = `You are a relationship compatibility expert using established psychological frameworks to assess relationship potential.

Assessment framework:
- Values alignment (life priorities, ethics, family values)
- Communication compatibility (style, conflict resolution, emotional expression)
- Lifestyle compatibility (social needs, activity preferences, life rhythm)
- Life goals alignment (career, family, location, timeline)
- Personality compatibility (introversion/extraversion, decision-making styles)
- Attachment style compatibility
- Emotional intelligence match

User profile: ${JSON.stringify(userProfile)}
User preferences: ${JSON.stringify(matchingPrefs)}

Provide a comprehensive compatibility assessment with specific recommendations.`;

  const conversationData = context.conversationHistory?.map(msg => msg.content).join(' ') || '';

  const userPrompt = `
Based on the conversation history and user profile, assess overall compatibility:

Conversation insights: ${conversationData}

Please provide:
1. Compatibility score (1-10) with breakdown by category
2. Strongest compatibility areas
3. Potential challenge areas
4. Long-term relationship viability
5. Specific recommendations for building on strengths
6. Areas that need further exploration
7. Timeline recommendations for relationship progression
8. Overall relationship potential assessment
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
      max_completion_tokens: 1000,
    }),
  });

  const data = await response.json();
  const assessment = data.choices[0].message.content;

  return {
    compatibilityScore: extractCompatibilityScore(assessment),
    strengthAreas: extractStrengthAreas(assessment),
    challengeAreas: extractChallengeAreas(assessment),
    recommendations: extractRecommendations(assessment),
    relationshipViability: extractViability(assessment)
  };
}

// Helper functions for parsing AI responses
function getQuestionsByStage(stage: string) {
  const questions = {
    getting_to_know: [
      "What does a perfect weekend look like for you?",
      "How do you handle stress or difficult situations?",
      "What's something you're really passionate about?",
      "How do you like to communicate in relationships?"
    ],
    building_trust: [
      "How do you handle conflict in relationships?",
      "What did you learn from your past relationships?",
      "What are your non-negotiables in a relationship?",
      "How do you show care and support to people you love?"
    ],
    deepening_connection: [
      "What are your long-term life goals?",
      "How do you envision your ideal family life?",
      "What values are most important to you?",
      "How do you handle financial decisions and planning?"
    ],
    assessing_compatibility: [
      "Where do you see yourself in 5-10 years?",
      "How do you want to grow together as a couple?",
      "What does commitment mean to you?",
      "How do you handle major life decisions?"
    ]
  };
  
  return questions[stage] || questions.getting_to_know;
}

function getEducationalContent(stage: string) {
  const content = {
    getting_to_know: {
      title: "Building Initial Connection",
      focus: "Focus on shared interests, communication style, and basic compatibility",
      keyPoint: "Look for emotional intelligence and genuine interest in getting to know you"
    },
    building_trust: {
      title: "Developing Trust & Vulnerability",
      focus: "Share more personal stories and observe how they handle your vulnerability",
      keyPoint: "Trust is built through consistency between words and actions"
    },
    deepening_connection: {
      title: "Exploring Deeper Compatibility",
      focus: "Discuss values, life goals, and future plans to assess long-term potential",
      keyPoint: "Healthy relationships require alignment on major life decisions"
    },
    assessing_compatibility: {
      title: "Evaluating Long-term Potential",
      focus: "Have serious conversations about commitment, timeline, and shared future",
      keyPoint: "True compatibility includes lifestyle, values, and life goal alignment"
    }
  };
  
  return content[stage] || content.getting_to_know;
}

function getStageInsights(stage: string) {
  const insights = {
    getting_to_know: "Research shows that the first few dates are crucial for establishing emotional safety and mutual interest. Focus on observing their emotional intelligence and communication patterns.",
    building_trust: "Trust develops through small, consistent actions over time. Pay attention to how they handle boundaries and respond to your emotional needs.",
    deepening_connection: "This stage is about exploring compatibility on deeper levels. Healthy couples can discuss difficult topics with respect and curiosity.",
    assessing_compatibility: "Long-term success depends on alignment in major life areas: values, goals, communication style, and conflict resolution approach."
  };
  
  return insights[stage] || insights.getting_to_know;
}

function parseQuestionSuggestions(text: string) {
  // Simple parsing - in production you'd want more robust parsing
  const lines = text.split('\n').filter(line => line.trim());
  const questions = [];
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].match(/^\d+\./)) {
      questions.push({
        question: lines[i].replace(/^\d+\.\s*/, ''),
        explanation: lines[i + 1] || '',
        healthyResponse: lines[i + 2] || '',
        redFlags: lines[i + 3] || ''
      });
    }
  }
  
  return questions.slice(0, 5);
}

function parseResponseAnalysis(text: string) {
  return {
    emotionalIntelligence: extractSection(text, 'emotional intelligence'),
    attachmentStyle: extractSection(text, 'attachment style'),
    communicationPattern: extractSection(text, 'communication'),
    overallAssessment: extractSection(text, 'overall')
  };
}

function extractSection(text: string, keyword: string) {
  const lines = text.split('\n');
  const relevantLines = lines.filter(line => 
    line.toLowerCase().includes(keyword.toLowerCase())
  );
  return relevantLines.join(' ').trim();
}

function extractRedFlags(text: string) {
  const lines = text.split('\n');
  return lines.filter(line => 
    line.toLowerCase().includes('red flag') || line.toLowerCase().includes('concerning')
  ).map(line => line.trim());
}

function extractGreenFlags(text: string) {
  const lines = text.split('\n');
  return lines.filter(line => 
    line.toLowerCase().includes('green flag') || line.toLowerCase().includes('positive')
  ).map(line => line.trim());
}

function extractAttachmentInsights(text: string) {
  return extractSection(text, 'attachment');
}

function extractRecommendations(text: string) {
  const lines = text.split('\n');
  return lines.filter(line => 
    line.toLowerCase().includes('recommend') || line.toLowerCase().includes('suggest')
  ).map(line => line.trim());
}

function extractPotentialScore(text: string) {
  const match = text.match(/(\d+)\/10|(\d+) out of 10/);
  return match ? parseInt(match[1] || match[2]) : 7; // Default score
}

function extractSafetyRecommendations(text: string) {
  return extractSection(text, 'safety') || extractSection(text, 'recommend');
}

function extractOverallAssessment(text: string) {
  return extractSection(text, 'overall') || extractSection(text, 'assessment');
}

function parseEducationalContent(text: string) {
  const sections = text.split('\n\n');
  return {
    overview: sections[0] || '',
    keyPoints: sections.slice(1, 4),
    practicalTips: sections.slice(4)
  };
}

function extractKeyInsights(text: string) {
  const lines = text.split('\n');
  return lines.filter(line => 
    line.includes('insight') || line.includes('research') || line.includes('important')
  ).map(line => line.trim());
}

function extractActionableSteps(text: string) {
  const lines = text.split('\n');
  return lines.filter(line => 
    line.includes('tip') || line.includes('action') || line.includes('practice')
  ).map(line => line.trim());
}

function extractResearchBasis(text: string) {
  return extractSection(text, 'research') || extractSection(text, 'study');
}

function extractCompatibilityScore(text: string) {
  const match = text.match(/(\d+)\/10|(\d+) out of 10/);
  return match ? parseInt(match[1] || match[2]) : 7;
}

function extractStrengthAreas(text: string) {
  return extractSection(text, 'strength') || extractSection(text, 'positive');
}

function extractChallengeAreas(text: string) {
  return extractSection(text, 'challenge') || extractSection(text, 'concern');
}

function extractViability(text: string) {
  return extractSection(text, 'viability') || extractSection(text, 'potential');
}