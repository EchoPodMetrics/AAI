import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, Star, Sparkles, Users, Calendar, Crown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";

// AI Profile Creation price constant
const AI_PROFILE_CREATION_PRICE_CENTS = 1000; // $10.00

interface AssistanceOption {
  id: string;
  title: string;
  description: string;
  price: number;
  duration: string;
  features: string[];
  icon: React.ReactNode;
  popular?: boolean;
  type: 'free_manual' | 'ai_assisted' | 'concierge_guided';
}

const assistanceOptions: AssistanceOption[] = [
  {
    id: 'free_manual',
    title: 'Manual Setup',
    description: 'Fill out your profile yourself with our guided forms',
    price: 0,
    duration: '30-60 mins',
    features: [
      'Step-by-step profile forms',
      'Basic profile completion tips',
      'Manual photo upload',
      'Standard matching preferences'
    ],
    icon: <Users className="w-6 h-6" />,
    type: 'free_manual'
  },
  {
    id: 'ai_assisted',
    title: 'AI Profile Creation',
    description: 'Let our AI analyze your social media to create your perfect profile',
    price: AI_PROFILE_CREATION_PRICE_CENTS,
    duration: '10-15 mins',
    features: [
      'Social media analysis',
      'AI-generated bio and interests',
      'Personality trait extraction',
      'Lifestyle preference detection',
      'Smart photo selection',
      'Premium matching algorithm'
    ],
    icon: <Sparkles className="w-6 h-6" />,
    popular: true,
    type: 'ai_assisted'
  },
  {
    id: 'concierge_guided',
    title: 'Personal Concierge',
    description: 'One-on-one guidance from your chosen concierge personality',
    price: 0,
    duration: '20-30 mins',
    features: [
      'Personalized conversation',
      'Expert dating advice',
      'Custom profile optimization',
      'Match strategy planning',
      'Ongoing support included'
    ],
    icon: <Crown className="w-6 h-6" />,
    type: 'concierge_guided'
  }
];

export default function ProfileAssistanceSelector() {
  const [loading, setLoading] = useState(false);
  const [activeSession, setActiveSession] = useState<any>(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { hasSelectedPersonality } = useConciergePersonality();
  
  const formatPrice = (cents: number) => `A$${(cents / 100).toFixed(2)}`;

  useEffect(() => {
    if (user) {
      checkActiveSession();
    }
  }, [user]);

  const checkActiveSession = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profile_assistance_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (data) {
        setActiveSession(data);
      }
    } catch (error) {
      // No active session found
    }
  };

  const createSession = async (optionType: string, price: number = 0) => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profile_assistance_sessions')
        .insert({
          user_id: user.id,
          session_type: optionType,
          price_paid: price,
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;

      setActiveSession(data);
      toast({
        title: "Session Started!",
        description: "Let's create your amazing profile together"
      });

      // Redirect all options to subscription page to choose subscription plan
      navigate('/subscription');
    } catch (error) {
      console.error('Error creating session:', error);
      toast({
        title: "Error",
        description: "Failed to start profile assistance session",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseNow = async () => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to purchase AI Profile Creation",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-one-time-checkout', {
        body: {
          productSlug: 'ai_profile_creation'
        }
      });
      
      if (error) throw error;
      
      // Redirect to PayPal checkout
      window.location.href = data.approval_url;
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast({
        title: "Payment Error",
        description: "There was an issue creating the checkout session",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (activeSession) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Profile Setup In Progress</CardTitle>
            <CardDescription>Continue where you left off</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Progress</span>
                  <span className="text-sm text-muted-foreground">{activeSession.completion_percentage}%</span>
                </div>
                <Progress value={activeSession.completion_percentage} className="w-full" />
              </div>
              
              <div className="flex justify-center">
                <Button 
                  onClick={() => navigate('/subscription')}
                  variant="hero"
                  className="font-semibold"
                >
                  Continue to Subscription
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
          How would you like to create your profile?
        </h1>
        <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
          Choose the setup method that works best for you. Our AI can analyze your social media to create a perfect profile, 
          or get personalized guidance from your concierge.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {assistanceOptions.map((option) => {
          const isConciergeOption = option.type === 'concierge_guided';
          const canUseConcierge = hasSelectedPersonality();
          const isDisabled = isConciergeOption && !canUseConcierge;
          
          return (
            <Card 
              key={option.id}
              className={`relative transition-all duration-300 hover:shadow-xl border-3 ${
                option.popular 
                  ? 'border-primary shadow-primary/40 scale-105 bg-gradient-to-br from-primary/10 to-primary/20' 
                  : 'border-border hover:border-primary/60 bg-gradient-to-br from-background to-muted/30'
              } ${isDisabled ? 'border-destructive/50 bg-gradient-to-br from-destructive/10 to-destructive/20 shadow-lg shadow-destructive/20' : ''}`}
            >
              {option.popular && (
                <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-primary to-primary/80">
                  <Star className="w-3 h-3 mr-1" />
                  Most Popular
                </Badge>
              )}
              
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  <div className={`p-5 rounded-full border-2 shadow-lg ${
                    isDisabled
                      ? 'bg-destructive/25 text-destructive border-destructive shadow-destructive/30'
                      : option.popular 
                        ? 'bg-primary/25 text-primary border-primary shadow-primary/30' 
                        : 'bg-primary/15 text-primary border-primary/60 shadow-primary/20'
                  }`}>
                    {option.icon}
                  </div>
                </div>
                <CardTitle className={`text-xl font-bold ${isDisabled ? 'text-destructive' : 'text-foreground'}`}>{option.title}</CardTitle>
                <CardDescription className={`text-sm font-semibold ${isDisabled ? 'text-destructive/90' : 'text-foreground/90'}`}>{option.description}</CardDescription>
                
                <div className="mt-4">
                  <div className={`text-3xl font-bold ${isDisabled ? 'text-destructive' : 'text-primary'}`}>
                    {option.price === 0 ? 'Free' : formatPrice(option.price)}
                    {isConciergeOption && !canUseConcierge && (
                      <div className="text-xs text-destructive font-bold mt-2 p-3 bg-destructive/20 rounded-lg border-2 border-destructive/40 shadow-lg">
                        ⚠️ Select a Concierge First
                      </div>
                    )}
                  </div>
                  <div className={`text-sm font-semibold mt-1 flex items-center justify-center gap-1 ${isDisabled ? 'text-destructive/80' : 'text-foreground/80'}`}>
                    <Calendar className="w-4 h-4" />
                    {option.duration}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {option.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <Check className="w-5 h-5 text-primary flex-shrink-0 font-bold" />
                      <span className="text-foreground font-semibold">{feature}</span>
                    </div>
                  ))}
                </div>

                {isDisabled ? (
                  <Button 
                    disabled 
                    className="w-full"
                  >
                    Select a Concierge First
                  </Button>
                ) : option.price === 0 ? (
                  <Button 
                    onClick={() => createSession(option.type)}
                    disabled={loading}
                    variant={option.popular ? "hero" : "default"}
                    className="w-full font-semibold"
                  >
                    {loading ? "Starting..." : "Get Started"}
                  </Button>
                ) : (
                  <Button 
                    onClick={handlePurchaseNow}
                    disabled={loading}
                    variant={option.popular ? "hero" : "default"}
                    className="w-full font-semibold"
                  >
                    {loading ? "Processing..." : `Purchase Now – ${formatPrice(option.price)}`}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground">
          All methods include our advanced matching algorithm and profile optimization tips
        </p>
      </div>
    </div>
  );
}