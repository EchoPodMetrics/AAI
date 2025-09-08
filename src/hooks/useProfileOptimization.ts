import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface ProfileAnalysis {
  completion_score: number;
  strength_score: number;
  overall_score: number;
  strengths: string[];
  improvements: string[];
  missing_fields: string[];
  ai_insights: {
    personality_assessment: string;
    photo_suggestions: string[];
    bio_improvement: string[];
    interest_optimization: string[];
  };
  optimization_priority: string[];
  estimated_match_increase: number;
}

export interface ProfileAnalytics {
  profile_views: {
    total: number;
    daily_average: number;
    trend: string;
  };
  match_performance: {
    total_matches: number;
    likes_given: number;
    matches_received: number;
    success_rate: number;
  };
}

export interface OptimizationTips {
  photo_tips: string[];
  bio_tips: string[];
  matching_tips: string[];
}

export const useProfileOptimization = () => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ProfileAnalysis | null>(null);
  const [analytics, setAnalytics] = useState<ProfileAnalytics | null>(null);
  const [tips, setTips] = useState<OptimizationTips | null>(null);
  const { toast } = useToast();

  const analyzeProfile = async (profileData?: any) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('profile-optimization-engine', {
        body: {
          action: 'analyze_profile',
          profile_data: profileData,
          optimization_type: 'comprehensive'
        }
      });

      if (error) throw error;

      setAnalysis(data.analysis);
      
      toast({
        title: "Profile Analysis Complete! 📊",
        description: `Overall score: ${data.analysis.overall_score}% - ${data.analysis.improvements.length} improvements suggested.`,
      });

      return data.analysis;
    } catch (error) {
      toast({
        title: "Analysis Error",
        description: "Unable to analyze profile. Please try again.",
        variant: "destructive",
      });
      console.error("Profile analysis error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getProfileAnalytics = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('profile-optimization-engine', {
        body: { action: 'get_profile_analytics' }
      });

      if (error) throw error;

      setAnalytics(data.analytics);
      return data.analytics;
    } catch (error) {
      console.error("Analytics error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getOptimizationTips = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('profile-optimization-engine', {
        body: { action: 'get_optimization_tips' }
      });

      if (error) throw error;

      setTips(data.tips);
      return data.tips;
    } catch (error) {
      console.error("Tips error:", error);
      return null;
    }
  };

  const trackProfileView = async (viewedProfileId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('profile-optimization-engine', {
        body: {
          action: 'track_profile_views',
          profile_data: { viewed_profile_id: viewedProfileId }
        }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Track view error:", error);
      return null;
    }
  };

  const getOptimizationScore = (analysis: ProfileAnalysis | null) => {
    if (!analysis) return 0;
    return analysis.overall_score;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent";
    if (score >= 80) return "Great";
    if (score >= 70) return "Good";
    if (score >= 60) return "Fair";
    return "Needs Work";
  };

  const getPriorityImprovements = (analysis: ProfileAnalysis | null) => {
    return analysis?.optimization_priority || [];
  };

  const getMatchBoostPotential = (analysis: ProfileAnalysis | null) => {
    return analysis?.estimated_match_increase || 0;
  };

  const clearAnalysis = () => {
    setAnalysis(null);
  };

  const clearAnalytics = () => {
    setAnalytics(null);
  };

  return {
    loading,
    analysis,
    analytics,
    tips,
    analyzeProfile,
    getProfileAnalytics,
    getOptimizationTips,
    trackProfileView,
    // Utility methods
    getOptimizationScore,
    getScoreColor,
    getScoreLabel,
    getPriorityImprovements,
    getMatchBoostPotential,
    clearAnalysis,
    clearAnalytics,
  };
};