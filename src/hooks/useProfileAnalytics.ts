import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface ProfileAnalysis {
  analysis: string;
  analysisType: string;
  timestamp: string;
}

export interface SuccessMetrics {
  metrics: any;
  trendData: Array<{ date: string; value: number }>;
  metricType: string;
  timeframe: string;
}

export const useProfileAnalytics = () => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ProfileAnalysis | null>(null);
  const [metrics, setMetrics] = useState<SuccessMetrics | null>(null);
  const { toast } = useToast();

  const analyzeProfile = async (profileData: any, analysisType: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('profile-analytics', {
        body: { profileData, analysisType }
      });

      if (error) throw error;

      setAnalysis(data);
      toast({
        title: "Profile Analysis Complete",
        description: "Your profile has been analyzed successfully.",
      });

      return data;
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze profile. Please try again.",
        variant: "destructive",
      });
      console.error("Profile analysis error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getSuccessMetrics = async (metricType: string, timeframe: string = "30d") => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('success-metrics', {
        body: { metricType, timeframe }
      });

      if (error) throw error;

      setMetrics(data);
      return data;
    } catch (error) {
      toast({
        title: "Metrics Error",
        description: "Unable to fetch success metrics.",
        variant: "destructive",
      });
      console.error("Success metrics error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearAnalysis = () => {
    setAnalysis(null);
  };

  const clearMetrics = () => {
    setMetrics(null);
  };

  return {
    loading,
    analysis,
    metrics,
    analyzeProfile,
    getSuccessMetrics,
    clearAnalysis,
    clearMetrics,
  };
};