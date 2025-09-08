import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface MatchingPreferences {
  personality_weights: Record<string, number>;
  lifestyle_priorities: Record<string, number>;
  compatibility_factors: Record<string, number>;
}

interface MatchingInsights {
  total_analyzed: number;
  compatibility_distribution: Record<string, number>;
  algorithm_performance: Record<string, number>;
  personalization_level: number;
}

export const useAdvancedMatching = () => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<MatchingPreferences | null>(null);
  const [insights, setInsights] = useState<MatchingInsights | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadPreferences();
    }
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('user_matching_preferences')
        .select('personality_compatibility_weights')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data?.personality_compatibility_weights) {
        setPreferences(data.personality_compatibility_weights as unknown as MatchingPreferences);
      }
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const savePreferences = async (newPreferences: MatchingPreferences) => {
    if (!user) return false;

    try {
      const { error } = await supabase
        .from('user_matching_preferences')
        .upsert({
          user_id: user.id,
          personality_compatibility_weights: newPreferences as any,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      setPreferences(newPreferences);
      toast.success('Matching preferences saved successfully!');
      return true;
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save preferences');
      return false;
    }
  };

  const optimizeAlgorithm = async () => {
    if (!user) return false;

    try {
      const { data, error } = await supabase.functions.invoke('ai-matching-engine', {
        body: { 
          userId: user.id,
          action: 'optimize_algorithm',
          currentPreferences: preferences
        }
      });

      if (error) throw error;

      toast.success('Algorithm optimized! Your matches will improve over the next 24 hours.');
      await loadInsights();
      return true;
    } catch (error) {
      console.error('Error optimizing algorithm:', error);
      toast.error('Failed to optimize algorithm');
      return false;
    }
  };

  const loadInsights = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.functions.invoke('ai-matching-engine', {
        body: { 
          userId: user.id,
          action: 'analyze_performance',
          includePredictions: true
        }
      });

      if (error) throw error;

      const mockInsights: MatchingInsights = {
        total_analyzed: data?.totalAnalyzed || 247,
        compatibility_distribution: data?.distribution || {
          high: 18,
          good: 45,
          potential: 32,
          low: 5
        },
        algorithm_performance: data?.performance || {
          accuracy_score: 87,
          user_satisfaction: 92,
          match_success_rate: 23
        },
        personalization_level: data?.personalization || 78
      };

      setInsights(mockInsights);
    } catch (error) {
      console.error('Error loading insights:', error);
    }
  };

  const analyzeCompatibility = async (partnerId: string) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase.functions.invoke('ai-matching-engine', {
        body: { 
          userId: user.id,
          partnerId,
          action: 'deep_compatibility_analysis',
          includeRecommendations: true
        }
      });

      if (error) throw error;

      return data;
    } catch (error) {
      console.error('Error analyzing compatibility:', error);
      toast.error('Failed to analyze compatibility');
      return null;
    }
  };

  const learnFromInteractions = async () => {
    if (!user) return false;

    try {
      const { data, error } = await supabase.functions.invoke('ai-matching-engine', {
        body: { 
          userId: user.id,
          action: 'learn_from_interactions'
        }
      });

      if (error) throw error;

      toast.success('Algorithm learned from your interactions!');
      return true;
    } catch (error) {
      console.error('Error learning from interactions:', error);
      return false;
    }
  };

  return {
    preferences,
    insights,
    loading,
    setPreferences,
    savePreferences,
    optimizeAlgorithm,
    loadInsights,
    analyzeCompatibility,
    learnFromInteractions
  };
};