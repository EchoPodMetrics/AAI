import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Crown, 
  Sparkles, 
  Lock, 
  Zap, 
  Heart, 
  MessageSquare,
  Star,
  CheckCircle,
  X
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface PremiumFeatureGateProps {
  feature: string;
  featureName: string;
  description: string;
  requiredTier: 'Basic' | 'Premium' | 'Enterprise';
  children?: React.ReactNode;
  showUpgradeModal?: boolean;
  onUpgradeModalClose?: () => void;
}

interface Subscription {
  subscribed: boolean;
  subscription_tier?: string;
  subscription_end?: string;
}

const tierFeatures = {
  Basic: [
    "5 daily matches",
    "Basic messaging",
    "Standard search filters",
    "Profile verification badge"
  ],
  Premium: [
    "Unlimited matches",
    "AI message composer",
    "Advanced search filters",
    "Read receipts",
    "Boost profile visibility",
    "See who liked you",
    "Rewind last swipe"
  ],
  Enterprise: [
    "Personal dating concierge",
    "Advanced compatibility analysis", 
    "Priority customer support",
    "Exclusive events access",
    "Personal dating coach",
    "Profile optimization consulting"
  ]
};

const tierPricing = {
  Basic: { monthly: 9.99, features: tierFeatures.Basic },
  Premium: { monthly: 19.99, features: [...tierFeatures.Basic, ...tierFeatures.Premium] },
  Enterprise: { monthly: 49.99, features: [...tierFeatures.Basic, ...tierFeatures.Premium, ...tierFeatures.Enterprise] }
};

export default function PremiumFeatureGate({ 
  feature, 
  featureName, 
  description, 
  requiredTier,
  children,
  showUpgradeModal = false,
  onUpgradeModalClose
}: PremiumFeatureGateProps) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [modalOpen, setModalOpen] = useState(showUpgradeModal);

  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      checkSubscription();
    }
  }, [user]);

  useEffect(() => {
    setModalOpen(showUpgradeModal);
  }, [showUpgradeModal]);

  const checkSubscription = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription-with-tester', {
        headers: {
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        }
      });

      if (error) throw error;
      setSubscription(data);
    } catch (error) {
      console.error('Error checking subscription:', error);
      setSubscription({ subscribed: false });
    } finally {
      setLoading(false);
    }
  };

  const hasAccess = () => {
    if (!subscription?.subscribed) return requiredTier === 'Basic' ? false : false;
    
    const currentTier = subscription.subscription_tier;
    
    if (requiredTier === 'Basic') return true;
    if (requiredTier === 'Premium') return ['Premium', 'Enterprise'].includes(currentTier || '');
    if (requiredTier === 'Enterprise') return currentTier === 'Enterprise';
    
    return false;
  };

  const createCheckoutSession = async (tier: string) => {
    if (!user) return;

    setUpgrading(true);
    try {
      const { data, error } = await supabase.functions.invoke('subscription-manager', {
        body: {
          action: 'create_checkout',
          plan_name: tier,
          user_id: user.id
        }
      });

      if (error) throw error;

      if (data.url) {
        window.open(data.url, '_blank');
        toast({
          title: "Redirecting to Checkout",
          description: "Complete your upgrade in the new tab",
        });
      }
    } catch (error) {
      console.error('Error creating checkout session:', error);
      toast({
        title: "Upgrade Failed", 
        description: "Failed to start upgrade process",
        variant: "destructive"
      });
    } finally {
      setUpgrading(false);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    onUpgradeModalClose?.();
  };

  const getFeatureIcon = (feature: string) => {
    switch (feature) {
      case 'ai_composer': return <MessageSquare className="w-5 h-5" />;
      case 'advanced_search': return <Zap className="w-5 h-5" />;
      case 'unlimited_matches': return <Heart className="w-5 h-5" />;
      case 'concierge': return <Crown className="w-5 h-5" />;
      default: return <Sparkles className="w-5 h-5" />;
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Basic': return 'text-blue-600 border-blue-200 bg-blue-50';
      case 'Premium': return 'text-purple-600 border-purple-200 bg-purple-50';
      case 'Enterprise': return 'text-gold-600 border-gold-200 bg-gold-50';
      default: return 'text-gray-600 border-gray-200 bg-gray-50';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    );
  }

  // If user has access, render the children
  if (hasAccess()) {
    return <>{children}</>;
  }

  // Otherwise show the feature gate
  return (
    <>
      <Card className="border-dashed border-2 border-primary/30">
        <CardContent className="text-center p-8">
          <div className="space-y-4">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            
            <div>
              <h3 className="text-xl font-semibold mb-2">{featureName}</h3>
              <p className="text-muted-foreground mb-4">{description}</p>
              
              <Badge variant="outline" className={getTierColor(requiredTier)}>
                <Crown className="w-3 h-3 mr-1" />
                {requiredTier} Required
              </Badge>
            </div>

            <div className="flex gap-3 justify-center">
              <Button onClick={() => setModalOpen(true)}>
                <Sparkles className="w-4 h-4 mr-2" />
                Upgrade Now
              </Button>
              <Button variant="outline" onClick={() => navigate('/subscription')}>
                View Plans
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Modal */}
      <Dialog open={modalOpen} onOpenChange={handleModalClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Crown className="w-6 h-6 text-primary" />
              Upgrade to Access {featureName}
            </DialogTitle>
            <DialogDescription>
              Choose the perfect plan for your dating journey
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            {Object.entries(tierPricing).map(([tier, info]) => {
              const isCurrentTier = subscription?.subscription_tier === tier;
              const isRequired = tier === requiredTier;
              const canUpgrade = !subscription?.subscribed || 
                (tier === 'Premium' && subscription?.subscription_tier === 'Basic') ||
                (tier === 'Enterprise' && ['Basic', 'Premium'].includes(subscription?.subscription_tier || ''));

              return (
                <Card 
                  key={tier}
                  className={`relative ${isRequired ? 'border-primary border-2' : ''} ${
                    isCurrentTier ? 'bg-primary/5' : ''
                  }`}
                >
                  {isRequired && (
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                      <Badge className="bg-primary text-white">
                        <Star className="w-3 h-3 mr-1" />
                        Required for {featureName}
                      </Badge>
                    </div>
                  )}

                  <CardHeader className="text-center">
                    <CardTitle className="flex items-center justify-center gap-2">
                      <Crown className={`w-5 h-5 ${getTierColor(tier).split(' ')[0]}`} />
                      {tier}
                    </CardTitle>
                    <div className="text-3xl font-bold">
                      ${info.monthly}
                      <span className="text-sm text-muted-foreground">/month</span>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {info.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4">
                      {isCurrentTier ? (
                        <Button disabled className="w-full">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Current Plan
                        </Button>
                      ) : canUpgrade ? (
                        <Button 
                          onClick={() => createCheckoutSession(tier)}
                          disabled={upgrading}
                          className="w-full"
                          variant={isRequired ? "default" : "outline"}
                        >
                          {upgrading ? (
                            <>
                              <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-current border-t-transparent" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 mr-2" />
                              Upgrade to {tier}
                            </>
                          )}
                        </Button>
                      ) : (
                        <Button disabled variant="outline" className="w-full">
                          Not Available
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
            <Button variant="outline" onClick={handleModalClose}>
              <X className="w-4 h-4 mr-2" />
              Maybe Later
            </Button>
            <Button onClick={() => navigate('/subscription')}>
              View All Plans
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
