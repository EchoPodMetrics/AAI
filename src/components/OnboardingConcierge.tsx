import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { X, ChevronRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate, useLocation } from 'react-router-dom';
import { usePersonalityVoice } from '@/hooks/usePersonalityVoice';

interface OnboardingConciergeProps {
  userId?: string;
  onDismiss?: () => void;
}

const PERSONALITIES = [
  {
    id: 'energetic',
    name: 'Alex Energy',
    emoji: '⚡',
    style: 'Energetic & Enthusiastic',
    voiceType: 'energetic',
    greeting: "Hey there! Welcome to AmorifyAI! I'm Alex, and I'm SO excited to help you find love! Let me show you around this amazing platform!",
    shortGreeting: "Ready to explore? Let's go!"
  },
  {
    id: 'supportive',
    name: 'Sofia Support',
    emoji: '💜',
    style: 'Warm & Supportive',
    voiceType: 'supportive',
    greeting: "Hello and welcome! I'm Sofia, your caring guide at AmorifyAI. I'm here to support you every step of the way on your journey to finding meaningful love.",
    shortGreeting: "I'm here to help you feel confident!"
  },
  {
    id: 'professional',
    name: 'Dr. Wise',
    emoji: '🎯',
    style: 'Professional & Strategic',
    voiceType: 'professional',
    greeting: "Welcome to AmorifyAI. I'm Dr. Wise, your strategic dating consultant. I'll help you navigate this platform efficiently and maximize your success.",
    shortGreeting: "Let's optimize your dating strategy."
  },
  {
    id: 'playful',
    name: 'Riley Fun',
    emoji: '🎭',
    style: 'Playful & Creative',
    voiceType: 'playful',
    greeting: "Welcome to the love revolution! I'm Riley, your playful companion at AmorifyAI! Let's make finding love fun and exciting together!",
    shortGreeting: "Time to make some magic happen!"
  },
  {
    id: 'minimalist',
    name: 'Zen',
    emoji: '🧘',
    style: 'Minimalist & Quiet',
    voiceType: 'minimalist',
    greeting: "Welcome. I'm Zen. I'll only speak when you need me. Browse at your own pace.",
    shortGreeting: "Here when you need me."
  }
];

const ONBOARDING_STEPS = [
  {
    path: '/',
    title: 'Welcome Home',
    description: 'Discover what makes AmorifyAI different',
    action: 'Explore Features'
  },
  {
    path: '/how-it-works',
    title: 'How It Works',
    description: 'See the science behind our matching',
    action: 'Learn More'
  },
  {
    path: '/landing-selector',
    title: 'Choose Your Experience',
    description: 'Find your perfect path to love',
    action: 'Select Experience'
  },
  {
    path: '/subscription',
    title: 'Select Your Plan',
    description: 'Choose the package that fits you',
    action: 'View Plans'
  },
  {
    path: '/verification',
    title: 'Verify Your Identity',
    description: 'Join our trusted community',
    action: 'Start Verification'
  },
  {
    path: '/profile-creation',
    title: 'Create Your Profile',
    description: 'Show your authentic self',
    action: 'Build Profile'
  }
];

export default function OnboardingConcierge({ userId, onDismiss }: OnboardingConciergeProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [currentPersonality, setCurrentPersonality] = useState(PERSONALITIES[0]);
  const [hasBeenDismissed, setHasBeenDismissed] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isExpanded, setIsExpanded] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { speakText, stopSpeaking, isPlaying, getVoiceConfig } = usePersonalityVoice();

  // Auto-rotate personalities every 30 seconds to showcase variety
  useEffect(() => {
    if (!autoRotate || hasBeenDismissed) return;
    
    const interval = setInterval(() => {
      setCurrentPersonality(prev => {
        const currentIndex = PERSONALITIES.findIndex(p => p.id === prev.id);
        const nextIndex = (currentIndex + 1) % PERSONALITIES.length;
        return PERSONALITIES[nextIndex];
      });
    }, 30000);

    return () => clearInterval(interval);
  }, [autoRotate, hasBeenDismissed]);

  // Show concierge on page load with delay
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasBeenDismissed) {
        setIsVisible(true);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [hasBeenDismissed]);

  // Update current step based on location
  useEffect(() => {
    const stepIndex = ONBOARDING_STEPS.findIndex(step => step.path === location.pathname);
    if (stepIndex !== -1) {
      setCurrentStep(stepIndex);
    }
  }, [location.pathname]);

  // Check if user has dismissed the onboarding
  useEffect(() => {
    const dismissed = localStorage.getItem('onboarding-dismissed');
    if (dismissed === 'true') {
      setHasBeenDismissed(true);
      setIsVisible(false);
    }
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    setHasBeenDismissed(true);
    localStorage.setItem('onboarding-dismissed', 'true');
    onDismiss?.();
  };

  const handleOptOut = () => {
    setCurrentPersonality(PERSONALITIES[4]); // Zen minimalist
    setAutoRotate(false);
    setIsExpanded(false);
  };

  const speakMessage = async (text: string) => {
    if (isPlaying) {
      stopSpeaking();
      return;
    }

    try {
      await speakText(text, currentPersonality.voiceType);
    } catch (error) {
      console.error('Failed to speak message:', error);
    }
  };

  const getCurrentStepInfo = () => {
    return ONBOARDING_STEPS[currentStep] || ONBOARDING_STEPS[0];
  };

  const getPersonalityMessage = () => {
    const stepInfo = getCurrentStepInfo();
    const isMinimalist = currentPersonality.id === 'minimalist';
    
    if (isMinimalist) {
      return currentPersonality.shortGreeting;
    }

    const messages = {
      energetic: `This is ${stepInfo.title}! ${stepInfo.description} Ready to ${stepInfo.action.toLowerCase()}? I'll guide you through everything!`,
      supportive: `You're doing great! We're at ${stepInfo.title}. ${stepInfo.description} Take your time, I'm here to support you.`,
      professional: `Current objective: ${stepInfo.title}. ${stepInfo.description} I recommend you ${stepInfo.action.toLowerCase()} to proceed efficiently.`,
      playful: `Welcome to ${stepInfo.title}! This is where the magic happens! ${stepInfo.description} Let's ${stepInfo.action.toLowerCase()} together!`
    };

    return messages[currentPersonality.id as keyof typeof messages] || stepInfo.description;
  };

  if (!isVisible || hasBeenDismissed) return null;

  return (
    <div className={cn(
      "fixed bottom-6 left-6 z-50 transition-all duration-500",
      isExpanded ? "w-80" : "w-16"
    )}>
      <Card className="shadow-2xl border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
        <CardContent className="p-4">
          {isExpanded ? (
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 bg-gradient-to-r from-primary to-secondary">
                    <AvatarFallback className="text-white text-lg">
                      {currentPersonality.emoji}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-sm">{currentPersonality.name}</h3>
                    <Badge variant="outline" className="text-xs">
                      Site Guide
                    </Badge>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  {isPlaying ? (
                    <Button variant="ghost" size="sm" onClick={() => stopSpeaking()}>
                      <VolumeX className="h-3 w-3" />
                    </Button>
                  ) : (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => speakMessage(getPersonalityMessage())}
                    >
                      <Volume2 className="h-3 w-3" />
                    </Button>
                  )}
                  
                  <Button variant="ghost" size="sm" onClick={() => setIsExpanded(false)}>
                    <ChevronRight className="h-3 w-3" />
                  </Button>
                  
                  <Button variant="ghost" size="sm" onClick={handleDismiss}>
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Message */}
              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-sm text-muted-foreground">
                  {getPersonalityMessage()}
                </p>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Journey Progress</span>
                  <span className="text-xs font-medium">{currentStep + 1}/{ONBOARDING_STEPS.length}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-500"
                    style={{ width: `${((currentStep + 1) / ONBOARDING_STEPS.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                {currentStep < ONBOARDING_STEPS.length - 1 && (
                  <Button 
                    onClick={() => navigate(ONBOARDING_STEPS[currentStep + 1].path)}
                    className="w-full text-sm"
                    size="sm"
                  >
                    <Sparkles className="h-3 w-3 mr-2" />
                    {getCurrentStepInfo().action}
                  </Button>
                )}
                
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleOptOut}
                    className="flex-1 text-xs"
                  >
                    Browse Alone
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => navigate('/subscription')}
                    className="flex-1 text-xs"
                  >
                    Select AI
                  </Button>
                </div>
              </div>

              {/* Personality Selector */}
              {currentPersonality.id !== 'minimalist' && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Try different guide styles:</p>
                  <div className="flex gap-1 flex-wrap">
                    {PERSONALITIES.slice(0, 4).map((personality) => (
                      <Button
                        key={personality.id}
                        variant={currentPersonality.id === personality.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          setCurrentPersonality(personality);
                          setAutoRotate(false);
                          // Optionally speak a sample message when switching
                          if (personality.id !== 'minimalist') {
                            speakMessage(personality.shortGreeting);
                          }
                        }}
                        className="text-xs h-6 px-2"
                        title={`${personality.name} - ${getVoiceConfig(personality.voiceType).voice_name} voice`}
                      >
                        {personality.emoji}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Minimized view
            <div className="flex flex-col items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(true)}
                className="p-2"
              >
                <span className="text-lg">{currentPersonality.emoji}</span>
              </Button>
              <div className="w-8 bg-muted rounded-full h-1">
                <div 
                  className="bg-primary h-1 rounded-full transition-all duration-500"
                  style={{ width: `${((currentStep + 1) / ONBOARDING_STEPS.length) * 100}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}