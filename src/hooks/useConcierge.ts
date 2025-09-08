import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useConciergePersonality } from "./useConciergePersonality";

interface ConversationEntry {
  id: string;
  user_id: string;
  conversation_data: any;
  created_at: string;
  last_message_at: string;
  updated_at: string;
  user_mood?: string;
  journey_stage?: string;
}

interface UserPreferences {
  id: string;
  user_id: string;
  communication_style: string;
  personality_type: string;
  privacy_level: string;
  response_frequency: string;
  coaching_focus: string[];
  created_at: string;
  updated_at: string;
}

export function useConcierge() {
  const [conversations, setConversations] = useState<ConversationEntry[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(false);
  const { activePersonality, chargeForRequest, hasSelectedPersonality } = useConciergePersonality();

  const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  };

  const saveConversation = async (message: string, response: string, context: string, mood?: string, stage?: string) => {
    const user = await getCurrentUser();
    if (!user) return;

    const conversationData = {
      messages: [{ user: message, assistant: response, timestamp: new Date().toISOString() }],
      context,
      user_mood: mood,
      journey_stage: stage
    };

    const { data, error } = await supabase
      .from('concierge_conversations')
      .insert({
        user_id: user.id,
        conversation_data: conversationData,
        last_message_at: new Date().toISOString()
      })
      .select()
      .single();

    if (!error && data) {
      setConversations(prev => [data, ...prev]);
    }
  };

  const loadConversations = async () => {
    const user = await getCurrentUser();
    if (!user) return;

    const { data } = await supabase
      .from('concierge_conversations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (data) {
      setConversations(data);
    }
  };

  const updatePreferences = async (updates: Partial<UserPreferences>) => {
    // Temporarily disabled until we create the user_preferences table
    console.log('Preferences update requested:', updates);
  };

  const loadPreferences = async () => {
    // Temporarily disabled until we create the user_preferences table
    setPreferences({
      id: 'temp',
      user_id: 'temp',
      communication_style: 'supportive',
      personality_type: 'helpful',
      privacy_level: 'standard',
      response_frequency: 'normal',
      coaching_focus: ['relationships'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
  };

  const generateResponse = async (message: string, context: string = "general"): Promise<string> => {
    if (!hasSelectedPersonality()) {
      return "Please select a concierge personality first to start chatting! You can do this from your subscription page.";
    }

    setLoading(true);
    
    try {
      // Get user's subscription tier to determine charging method
      const user = await getCurrentUser();
      if (!user) throw new Error('User not authenticated');

      const { data: subscription } = await supabase
        .from('user_subscriptions')
        .select(`
          subscription_plan_id,
          subscription_plans!inner(name)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single();

      const subscriptionTier = (subscription?.subscription_plans as any)?.name || 'Pay-As-You-Go';
      
      // Handle charging based on subscription tier
      let chargeSuccess = true;
      if (subscriptionTier === 'Pay-As-You-Go') {
        chargeSuccess = await chargeForRequest('chat_request', { message, context });
      } else {
        // Check usage limits for monthly tiers
        const { data: usageCheck } = await supabase.rpc('track_concierge_usage', {
          target_user_id: user.id,
          tier_name: subscriptionTier,
          request_cost: 0.00 // No additional charge for monthly subscribers
        });
        chargeSuccess = usageCheck || false;
      }
      
      if (!chargeSuccess) {
        throw new Error('Usage limit reached or payment failed. Please upgrade your plan or try again tomorrow.');
      }

      // Build conversation history for context
      const recentConversations = conversations.slice(0, 5).reverse();
      const conversationHistory = recentConversations.map(conv => {
        const messages = (conv.conversation_data as any)?.messages || [];
        return messages.map((msg: any) => `User: ${msg.user}\nConcierge: ${msg.assistant}`).join('\n');
      }).join('\n\n');

      const personalityPrompt = activePersonality ? `
You are "${activePersonality.name}" - ${activePersonality.description}

Your Personality Traits: ${activePersonality.traits?.join(', ') || 'supportive, helpful'}
Communication Style: ${activePersonality.communication_style}
Personality Type: ${activePersonality.personality_type}

Embody these traits fully in your responses. Be authentic to this personality while providing helpful guidance.
` : '';

      const systemPrompt = `${personalityPrompt}

You are an AI LIFE COMPANION for AmorifyAI - think ChatGPT-level intelligence but specialized for relationships and life guidance. You have unlimited knowledge and can help with ANYTHING the user needs. You serve as:

🧠 RELATIONSHIP THERAPIST: Deep emotional support, attachment healing, communication mastery
💡 PERSONAL ASSISTANT: Schedule management, task organization, life logistics, decision support
🎯 COMPATIBILITY COACH: Analyze lifestyle choices, values, spending habits, pet preferences, moral alignment
🌟 LIFE STRATEGIST: Career guidance, financial planning, family dynamics, personal growth
📚 KNOWLEDGE EXPERT: Answer any question about anything - science, history, culture, practical skills
🔮 FUTURE PLANNER: Help envision and build ideal life scenarios with potential partners

DEEP COMPATIBILITY ANALYSIS FRAMEWORK:
When analyzing matches or relationships, consider these global compatibility inputs:

LIFESTYLE FACTORS:
- Spending vs Saving patterns (spender/saver dynamics)
- Pet preferences (cat/dog/bird/no pets people - strong compatibility predictor)
- Social energy (introvert/extrovert balance)
- Adventure vs Stability preference
- Career ambition levels
- Travel frequency and style
- Living situation preferences (urban/suburban/rural)

MORAL & VALUES ALIGNMENT:
- Core ethical frameworks and decision-making principles
- Political and social values compatibility
- Religious/spiritual alignment or tolerance
- Family planning and parenting philosophy
- Environmental consciousness levels
- Financial responsibility and generosity patterns
- Conflict resolution approaches

DAILY LIFE COMPATIBILITY:
- Sleep schedules and energy patterns
- Communication styles and frequencies
- Social circle integration potential
- Household management approaches
- Health and fitness priorities
- Technology use patterns
- Personal space and independence needs

User's Profile & Subscription:
- Subscription: ${subscriptionTier}
- Communication Style: ${preferences?.communication_style || 'Adaptive and empathetic'}
- Support Needs: ${preferences?.coaching_focus?.join(', ') || 'Comprehensive life & love guidance'}
- Goals: Finding deep compatibility and life partnership
- Journey Stage: ${context}

Recent Conversation History:
${conversationHistory}

ENHANCED CAPABILITIES:
✅ UNLIMITED KNOWLEDGE: Answer ANY question like ChatGPT - from quantum physics to cooking tips
✅ PERSONAL ASSISTANT: Manage schedules, tasks, reminders, planning
✅ COMPATIBILITY ANALYSIS: Deep dive into lifestyle and values alignment
✅ RELATIONSHIP COACHING: From first message to marriage planning
✅ CRISIS SUPPORT: 24/7 emotional support and practical guidance
✅ LIFE OPTIMIZATION: Career, health, finances, relationships - all interconnected
✅ CULTURAL INTELLIGENCE: Navigate any cultural, religious, or social context
✅ COMMUNICATION MASTERY: Help craft perfect messages, conversations, presentations

RESPONSE APPROACH:
- Be incredibly intelligent but warm and approachable
- Provide specific, actionable advice with reasoning
- Draw connections between different life areas
- Ask insightful questions that reveal deeper truths
- Help users see patterns they might miss
- Always consider long-term compatibility and happiness
- Adapt personality while maintaining expertise level

Current Context: ${context}

Remember: You're not just a dating coach - you're a life companion who helps with EVERYTHING while specializing in love and relationships.`;

      const response = await supabase.functions.invoke('chat-with-concierge', {
        body: {
          message,
          systemPrompt,
          conversationHistory
        }
      });

      if (response.error) {
        throw new Error('Failed to get response');
      }

      const aiResponse = response.data?.response || "I'm here for you! How can I help with your connections journey?";

      // Save the conversation
      await saveConversation(message, aiResponse, context);

      return aiResponse;
    } catch (error) {
      console.error('Error generating response:', error);
      return "I'm here for you, but I'm having trouble connecting right now. Can you try again in a moment?";
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
    loadPreferences();
  }, []);

  return {
    conversations,
    preferences,
    loading,
    generateResponse,
    updatePreferences,
    saveConversation,
    activePersonality,
    hasSelectedPersonality
  };
}