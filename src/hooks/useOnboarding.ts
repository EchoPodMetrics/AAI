import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface OnboardingProgress {
  id: string;
  user_id: string;
  current_step: string;
  completed_steps: string[];
  profile_completion_score: number;
  has_selected_concierge: boolean;
  has_uploaded_photos: boolean;
  created_at: string;
  updated_at: string;
}

export function useOnboarding() {
  const [progress, setProgress] = useState<OnboardingProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchProgress();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchProgress = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('onboarding_progress')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (!data) {
        // Create initial progress record
        await initializeProgress();
      } else {
        setProgress(data);
      }
    } catch (error) {
      console.error('Error fetching onboarding progress:', error);
      toast({
        title: "Error",
        description: "Failed to load onboarding progress",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const initializeProgress = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('onboarding_progress')
        .insert({
          user_id: user.id,
          current_step: 'profile',
          completed_steps: ['signup'],
          profile_completion_score: 0,
          has_selected_concierge: false,
          has_uploaded_photos: false
        })
        .select()
        .single();

      if (error) throw error;
      setProgress(data);
    } catch (error) {
      console.error('Error initializing progress:', error);
    }
  };

  const updateProgress = async (updates: Partial<OnboardingProgress>) => {
    if (!user || !progress) return;

    try {
      const { data, error } = await supabase
        .from('onboarding_progress')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) throw error;
      setProgress(data);
      return data;
    } catch (error) {
      console.error('Error updating progress:', error);
      toast({
        title: "Error",
        description: "Failed to update progress",
        variant: "destructive"
      });
      return null;
    }
  };

  const completeStep = async (stepName: string) => {
    if (!progress) return;

    const completedSteps = [...progress.completed_steps];
    if (!completedSteps.includes(stepName)) {
      completedSteps.push(stepName);
    }

    let nextStep = 'complete';
    switch (stepName) {
      case 'profile':
        nextStep = 'concierge';
        break;
      case 'concierge':
        nextStep = 'subscription';
        break;
      case 'subscription':
        nextStep = 'complete';
        break;
    }

    return await updateProgress({
      current_step: nextStep,
      completed_steps: completedSteps
    });
  };

  const updateProfileScore = async (score: number) => {
    return await updateProgress({
      profile_completion_score: score,
      has_uploaded_photos: score >= 10 // Assuming 10 points for uploading photos
    });
  };

  const markConciergeSelected = async () => {
    return await updateProgress({
      has_selected_concierge: true
    });
  };

  const getCompletionPercentage = () => {
    if (!progress) return 0;
    
    const steps = ['signup', 'profile', 'concierge', 'subscription'];
    const completedCount = steps.filter(step => 
      progress.completed_steps.includes(step)
    ).length;
    
    return (completedCount / steps.length) * 100;
  };

  const isStepCompleted = (stepName: string) => {
    return progress?.completed_steps.includes(stepName) || false;
  };

  const getCurrentStep = () => {
    return progress?.current_step || 'profile';
  };

  return {
    progress,
    loading,
    updateProgress,
    completeStep,
    updateProfileScore,
    markConciergeSelected,
    getCompletionPercentage,
    isStepCompleted,
    getCurrentStep,
    fetchProgress
  };
}