import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, Check, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { PayPalButtons } from "@paypal/react-paypal-js";
import PayPalProvider from "./PayPalProvider";
import { formatCents, getUserCurrency, type Currency } from "@/utils/currency";

interface ConciergePersonality {
  id: string;
  name: string;
  description: string;
  price: number;
  is_active: boolean;
  service_type?: string;
  avatar_url?: string;
  personality_type?: string;
  communication_style?: string;
  traits?: any;
  avatar_emoji?: string;
}

interface UserSelection {
  id: string;
  personality_id: string;
  is_active: boolean;
  selected_at: string;
}

export default function ConciergePersonalitySelector() {
  const [personalities, setPersonalities] = useState<ConciergePersonality[]>([]);
  const [userSelections, setUserSelections] = useState<UserSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [currency] = useState<Currency>(getUserCurrency());
  
  const formatPrice = (cents: number) => formatCents(cents, currency);
  const getPayPalAmount = (cents: number) => cents / 100;

  useEffect(() => {
    if (user) {
      fetchPersonalities();
      fetchUserSelections();
    }
  }, [user]);

  const fetchPersonalities = async () => {
    try {
      const { data, error } = await supabase
        .from('concierge_personalities_public')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });

      if (error) throw error;
      setPersonalities((data as any) || []);
    } catch (error) {
      console.error('Error fetching personalities:', error);
      toast({
        title: "Error",
        description: "Failed to load concierge personalities",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUserSelections = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_concierge_selections')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;
      setUserSelections(data || []);
    } catch (error) {
      console.error('Error fetching selections:', error);
    }
  };

  const hasSelectedPersonality = (personalityId: string) => {
    return userSelections.some(selection => 
      selection.personality_id === personalityId && selection.is_active
    );
  };

  const createPayPalOrder = async (personalityId: string, amount: number) => {
    try {
      const converted = getPayPalAmount(amount);
      const { data, error } = await supabase.functions.invoke('paypal-create-order', {
        body: {
          plan_id: personalityId,
          amount: converted,
          currency_code: currency,
        }
      });
      
      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Error creating PayPal order:', error);
      throw error;
    }
  };

  const onPayPalApprove = async (data: any, personalityId: string) => {
    try {
      const { data: result, error } = await supabase.functions.invoke('select-concierge-personality', {
        body: {
          order_id: data.orderID,
          personality_id: personalityId,
          user_id: user?.id
        }
      });

      if (error) throw error;
      
      if (result.success) {
        toast({
          title: "Success!",
          description: "Your concierge personality has been selected"
        });
        fetchUserSelections();
        // Redirect to onboarding after successful selection
        setTimeout(() => {
          navigate('/onboarding');
        }, 1500);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error selecting personality:', error);
      toast({
        title: "Selection Error",
        description: "There was an issue selecting your concierge",
        variant: "destructive"
      });
    }
  };

const groupedPersonalities = personalities.reduce((acc, personality) => {
  const key = personality.service_type || 'General';
  if (!acc[key]) {
    acc[key] = [];
  }
  acc[key].push(personality);
  return acc;
}, {} as Record<string, ConciergePersonality[]>);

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
        <h2 className="text-2xl font-bold mb-4">Sign in to select your concierge</h2>
        <Button onClick={() => navigate('/signup')}>
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <PayPalProvider>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
            Select Your AI Personas
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Select a concierge personality that matches your style for just {formatPrice(1)}. Each request costs {formatPrice(1)}, charged at midnight.
          </p>
        </div>

        {Object.entries(groupedPersonalities).map(([type, typePersonalities]) => (
          <div key={type} className="mb-8">
            <h2 className="text-2xl font-bold mb-4 text-center">{type}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {typePersonalities.map((personality) => {
                const isSelected = hasSelectedPersonality(personality.id);
                const isPopular = personality.name === "The Best Friend";
                
                return (
                  <Card 
                    key={personality.id} 
                    className={`relative transition-all duration-300 hover:shadow-lg ${
                      isPopular ? 'border-primary shadow-primary/20' : ''
                    } ${isSelected ? 'ring-2 ring-primary bg-primary/5' : ''}`}
                  >
                    {isPopular && (
                      <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-primary to-primary/80">
                        <Star className="w-3 h-3 mr-1" />
                        Popular
                      </Badge>
                    )}
                    
                    <CardHeader className="text-center pb-4">
                      <div className="flex justify-center mb-2">
                        <div className="text-4xl">{personality.avatar_emoji || '🎭'}</div>
                      </div>
                      <CardTitle className="text-xl font-bold">{personality.name}</CardTitle>
                      <CardDescription className="text-sm">{personality.description}</CardDescription>
                      
                      <div className="mt-4">
                        <div className="text-2xl font-bold text-primary">
                          $1<span className="text-sm font-normal text-muted-foreground">/month</span>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Billed monthly per personality
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="text-sm">
                          <span className="font-medium">Style:</span> {personality.communication_style}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {personality.traits.map((trait, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {trait}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {isSelected ? (
                        <Button disabled className="w-full bg-primary/20 text-primary">
                          <Check className="w-4 h-4 mr-2" />
                          Selected
                        </Button>
                      ) : (
                        <div className="w-full">
                          <PayPalButtons
                            style={{
                              layout: "vertical",
                              color: "blue",
                              shape: "rect",
                              label: "pay"
                            }}
                            createOrder={() => createPayPalOrder(personality.id, personality.price)}
                            onApprove={(data) => onPayPalApprove(data, personality.id)}
                            onError={(err) => {
                              console.error('PayPal error:', err);
                              toast({
                                title: "Payment Error",
                                description: "There was an issue with PayPal",
                                variant: "destructive"
                              });
                            }}
                          />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}

        {userSelections.length > 0 && (
          <div className="mt-8 text-center">
            <Card className="max-w-md mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">
                  <Heart className="w-5 h-5 text-primary" />
                  Your Concierge Team
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  You have {userSelections.filter(s => s.is_active).length} concierge{userSelections.filter(s => s.is_active).length !== 1 ? 's' : ''} ready to help
                </p>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => navigate('/onboarding')}
                >
                          Start Creating Profile
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </PayPalProvider>
  );
}