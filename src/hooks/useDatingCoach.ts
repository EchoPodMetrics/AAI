import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

interface CoachingSession {
  id: string;
  user_id: string;
  coach_personality: string;
  session_type: 'profile_review' | 'conversation_tips' | 'date_prep' | 'confidence_building';
  messages: CoachMessage[];
  status: 'active' | 'completed';
  created_at: string;
}

interface CoachMessage {
  id: string;
  role: 'coach' | 'user';
  content: string;
  timestamp: string;
  insights?: string[];
}

interface ProfileAnalysis {
  overall_score: number;
  strengths: string[];
  improvement_areas: string[];
  photo_feedback: string[];
  bio_suggestions: string[];
  compatibility_insights: string[];
}

export const useDatingCoach = () => {
  const [sessions, setSessions] = useState<CoachingSession[]>([]);
  const [activeSession, setActiveSession] = useState<CoachingSession | null>(null);
  const [profileAnalysis, setProfileAnalysis] = useState<ProfileAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [coachPersonality, setCoachPersonality] = useState<string>('supportive');
  
  const { user } = useAuth();
  const { toast } = useToast();

  const startCoachingSession = async (sessionType: CoachingSession['session_type']) => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('dating-coaching-hub', {
        body: {
          action: 'start_session',
          user_id: user.id,
          session_type: sessionType,
          coach_personality: coachPersonality
        }
      });

      if (error) throw error;
      
      setActiveSession(data.session);
      toast({
        title: "Coaching Session Started",
        description: `Your ${sessionType.replace('_', ' ')} session has begun!`
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start coaching session",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const sendMessageToCoach = async (message: string) => {
    if (!activeSession || !user) return;
    
    try {
      const { data, error } = await supabase.functions.invoke('dating-coaching-hub', {
        body: {
          action: 'send_message',
          session_id: activeSession.id,
          message,
          user_id: user.id
        }
      });

      if (error) throw error;
      
      setActiveSession(prev => prev ? {
        ...prev,
        messages: [...prev.messages, ...data.messages]
      } : null);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive"
      });
    }
  };

  const getProfileAnalysis = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('profile-optimization-engine', {
        body: {
          action: 'analyze_profile',
          user_id: user.id
        }
      });

      if (error) throw error;
      setProfileAnalysis(data.analysis);
    } catch (error) {
      toast({
        title: "Error", 
        description: "Failed to analyze profile",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getPersonalizedAdvice = async (context: string) => {
    if (!user) return null;
    
    try {
      const { data, error } = await supabase.functions.invoke('dating-coaching-hub', {
        body: {
          action: 'get_advice',
          user_id: user.id,
          context,
          coach_personality: coachPersonality
        }
      });

      if (error) throw error;
      return data.advice;
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get personalized advice",
        variant: "destructive"
      });
      return null;
    }
  };

  const endSession = () => {
    setActiveSession(null);
  };

  useEffect(() => {
    if (user) {
      // Load user's coaching sessions
      const loadSessions = async () => {
        const { data } = await supabase
          .from('concierge_activity_log')
          .select('*')
          .eq('user_id', user.id)
          .eq('activity_type', 'coaching_session')
          .order('created_at', { ascending: false });
        
        if (data) {
          setSessions(data.map(d => ({
            id: d.id,
            user_id: d.user_id,
            coach_personality: d.metadata?.coach_personality || 'supportive',
            session_type: d.metadata?.session_type || 'profile_review',
            messages: d.metadata?.messages || [],
            status: d.metadata?.status || 'active',
            created_at: d.created_at
          })));
        }
      };
      
      loadSessions();
    }
  }, [user]);

  return {
    sessions,
    activeSession,
    profileAnalysis,
    loading,
    coachPersonality,
    setCoachPersonality,
    startCoachingSession,
    sendMessageToCoach,
    getProfileAnalysis,
    getPersonalizedAdvice,
    endSession
  };
};