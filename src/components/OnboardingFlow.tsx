import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Circle, ArrowRight, User, Heart, Crown, CreditCard, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  completed: boolean;
  current?: boolean;
}

interface OnboardingProgress {
  current_step: string;
  completed_steps: string[];
  profile_completion_score: number;
  has_selected_concierge: boolean;
  has_uploaded_photos: boolean;
}

export default function OnboardingFlow() {
  const [progress, setProgress] = useState<OnboardingProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchOnboardingProgress();
    }
  }, [user]);

  const fetchOnboardingProgress = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('onboarding_progress')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (!data) {
        // Create initial progress record
        const { data: newProgress, error: createError } = await supabase
          .from('onboarding_progress')
          .insert({
            user_id: user.id,
            current_step: 'profile',
            completed_steps: ['signup']
          })
          .select()
          .single();

        if (createError) throw createError;
        setProgress(newProgress);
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

  const updateProgress = async (step: string, completed: string[]) => {
    if (!user) return;

    try {
      await supabase
        .from('onboarding_progress')
        .upsert({
          user_id: user.id,
          current_step: step,
          completed_steps: completed,
          updated_at: new Date().toISOString()
        }, { onConflict: 'user_id' });

      fetchOnboardingProgress();
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const getSteps = (): OnboardingStep[] => {
    const completedSteps = progress?.completed_steps || [];
    const currentStep = progress?.current_step || 'profile';

    return [
      {
        id: 'profile',
        title: 'Create Profile',
        description: 'Add photos and basic information',
        icon: <User className="w-5 h-5" />,
        route: '/profile-creation',
        completed: completedSteps.includes('profile'),
        current: currentStep === 'profile'
      },
      {
        id: 'visual-preferences',
        title: 'Visual Preferences',
        description: 'Help AI understand your type through your dating history',
        icon: <Eye className="w-5 h-5" />,
        route: '/ex-photo-analysis',
        completed: completedSteps.includes('visual-preferences') || false,
        current: currentStep === 'visual-preferences'
      },
      {
        id: 'subscription',
        title: 'Choose Plan',
        description: 'Select your subscription tier',
        icon: <Crown className="w-5 h-5" />,
        route: '/subscription',
        completed: completedSteps.includes('subscription'),
        current: currentStep === 'subscription'
      },
      {
        id: 'complete',
        title: 'Start Matching',
        description: 'Begin finding connections',
        icon: <CreditCard className="w-5 h-5" />,
        route: '/matches',
        completed: completedSteps.includes('complete'),
        current: currentStep === 'complete'
      }
    ];
  };

  const calculateProgress = () => {
    const steps = getSteps();
    const completedCount = steps.filter(step => step.completed).length;
    return (completedCount / steps.length) * 100;
  };

  const handleStepClick = (step: OnboardingStep) => {
    navigate(step.route);
  };

  const getNextStep = () => {
    const steps = getSteps();
    const currentIndex = steps.findIndex(step => step.current);
    return steps[currentIndex + 1] || null;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold mb-4">Sign in to continue</h2>
        <Button onClick={() => navigate('/signup')}>
          Get Started
        </Button>
      </div>
    );
  }

  const steps = getSteps();
  const progressPercentage = calculateProgress();
  const nextStep = getNextStep();

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Welcome to AmorifyAI</CardTitle>
          <CardDescription>Let's get you set up to find meaningful connections</CardDescription>
          
          <div className="mt-6">
            <Progress value={progressPercentage} className="w-full" />
            <p className="text-sm text-muted-foreground mt-2">
              {Math.round(progressPercentage)}% complete
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`flex items-center p-4 rounded-lg border transition-all cursor-pointer hover:shadow-md ${
                step.current ? 'border-primary bg-primary/5' : 
                step.completed ? 'border-green-200 bg-green-50/50' : 
                'border-muted hover:border-muted-foreground/50'
              }`}
              onClick={() => handleStepClick(step)}
            >
              <div className="flex-shrink-0 mr-4">
                {step.completed ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : step.current ? (
                  <div className="w-6 h-6 rounded-full border-2 border-primary bg-primary/20 flex items-center justify-center">
                    <Circle className="w-3 h-3 text-primary fill-primary" />
                  </div>
                ) : (
                  <Circle className="w-6 h-6 text-muted-foreground" />
                )}
              </div>

              <div className="flex-grow">
                <div className="flex items-center gap-2">
                  {step.icon}
                  <h3 className={`font-semibold ${step.current ? 'text-primary' : ''}`}>
                    {step.title}
                  </h3>
                  {step.current && (
                    <Badge variant="default" className="text-xs">Current</Badge>
                  )}
                  {step.completed && (
                    <Badge variant="secondary" className="text-xs">Complete</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {step.description}
                </p>
              </div>

              <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            </div>
          ))}

          {nextStep && (
            <div className="mt-6 text-center">
              <Button 
                onClick={() => handleStepClick(nextStep)}
                className="w-full"
                size="lg"
              >
                Continue to {nextStep.title}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}

          {progressPercentage === 100 && (
            <div className="mt-6 text-center">
              <div className="text-green-600 mb-4">
                <CheckCircle className="w-12 h-12 mx-auto mb-2" />
                <h3 className="text-lg font-semibold">Setup Complete!</h3>
                <p className="text-sm text-muted-foreground">
                  You're ready to start finding connections
                </p>
              </div>
              <Button 
                onClick={() => navigate('/matches')}
                className="w-full"
                size="lg"
              >
                Start Matching
                <Heart className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}