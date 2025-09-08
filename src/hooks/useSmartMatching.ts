import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface MatchResult {
  profile: any;
  compatibility_score: number;
  factors: string[];
  ai_insights: {
    analysis: string;
    conversation_starters: string[];
  };
}

export interface CompatibilityAnalysis {
  compatibility_score: number;
  analysis: string;
  analysis_type: string;
  recommendations: string[];
}

export const useSmartMatching = () => {
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [analysis, setAnalysis] = useState<CompatibilityAnalysis | null>(null);
  const { toast } = useToast();

  const findMatches = async (algorithmType: string, preferences?: any, limit?: number) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('advanced-matching-algorithm', {
        body: { 
          algorithm_type: algorithmType, 
          preferences: preferences || {},
          limit: limit || 10
        }
      });

      if (error) throw error;

      setMatches(data.matches || []);
      toast({
        title: "Matches Found! 💕",
        description: `Found ${data.matches?.length || 0} compatible matches using ${algorithmType} algorithm.`,
      });

      return data;
    } catch (error) {
      toast({
        title: "Matching Error",
        description: "Unable to find matches. Please try again.",
        variant: "destructive",
      });
      console.error("Advanced matching error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const analyzeCompatibility = async (matchedUserId: string, analysisType: string = "general") => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('compatibility-analysis', {
        body: { 
          matched_user_id: matchedUserId,
          analysis_type: analysisType
        }
      });

      if (error) throw error;

      setAnalysis(data.analysis);
      toast({
        title: "Compatibility Analysis Complete 🎯",
        description: `Analysis shows ${data.analysis?.compatibility_score || 75}% compatibility!`,
      });

      return data;
    } catch (error) {
      toast({
        title: "Analysis Error", 
        description: "Unable to analyze compatibility.",
        variant: "destructive",
      });
      console.error("Compatibility analysis error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const recordInteraction = async (matchId: string, interactionType: string, data?: any) => {
    try {
      const { error } = await supabase
        .from('match_interactions')
        .insert({
          match_id: matchId,
          interaction_type: interactionType,
          interaction_data: data || {}
        });

      if (error) throw error;
    } catch (error) {
      console.error("Error recording interaction:", error);
    }
  };

  const getMatchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('matches')
        .select(`
          *,
          profile:matched_user_id(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error fetching match history:", error);
      return [];
    }
  };

  const updateMatchPreferences = async (preferences: any) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase
        .from('user_matching_preferences')
        .upsert({
          user_id: user.id,
          ...preferences,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      toast({
        title: "Preferences Updated 🎛️",
        description: "Your matching preferences have been saved.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to update preferences.",
        variant: "destructive",
      });
      console.error("Error updating preferences:", error);
    }
  };

  const clearMatches = () => {
    setMatches([]);
  };

  const clearAnalysis = () => {
    setAnalysis(null);
  };

  return {
    loading,
    matches,
    analysis,
    findMatches,
    analyzeCompatibility,
    recordInteraction,
    getMatchHistory,
    updateMatchPreferences,
    clearMatches,
    clearAnalysis,
  };
};