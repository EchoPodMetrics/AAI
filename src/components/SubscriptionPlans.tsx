import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";
import PayPalProvider from "./PayPalProvider";
import SubscriptionStatus from "./subscription/SubscriptionStatus";
import PlanGrid from "./subscription/PlanGrid";
import CurrencySelector from "./CurrencySelector";
import ConciergePayAsYouGo from "./ConciergePayAsYouGo";
import { getUserCurrency, type Currency } from "@/utils/currency";

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  total_monthly_price: number;
  total_monthly_price_cents: number;
  per_request_price_cents?: number;
  features: any;
  is_active: boolean;
  stripe_price_id?: string | null;
  currency?: string;
}

interface UserSubscription {
  id: string;
  subscription_plan_id: string;
  status: string;
  current_period_end: string;
}

export default function SubscriptionPlans() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<UserSubscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [subscriptionStatus, setSubscriptionStatus] = useState<{
    subscribed: boolean;
    subscription_tier?: string;
    subscription_end?: string;
    hasTesterAccess?: boolean;
    testerExpires?: string;
  }>({ subscribed: false });
  const [currency, setCurrency] = useState<Currency>('USD');
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    console.log('🔍 Plans state updated:', plans);
  }, [plans]);

  useEffect(() => {
    // Initialize currency from localStorage
    setCurrency(getUserCurrency());
    fetchPlans();
  }, []);

  useEffect(() => {
    if (user && !authLoading) {
      checkSubscriptionStatus();
      fetchCurrentSubscription(user.id);
    }
  }, [user, authLoading]);

  const checkSubscriptionStatus = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase.functions.invoke('check-subscription-with-tester');
      if (error) throw error;
      setSubscriptionStatus(data);
    } catch (error) {
      console.error('Error checking subscription status:', error);
      // Retry once
      try {
        const { data, error } = await supabase.functions.invoke('check-subscription-with-tester');
        if (error) throw error;
        setSubscriptionStatus(data);
      } catch (fallbackError) {
        console.error('Error with fallback subscription check:', fallbackError);
      }
    }
  };

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('id,name,description,total_monthly_price,total_monthly_price_cents,per_request_price_cents,features,stripe_price_id,currency,is_active,billing_interval,sort_order')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      
      const normalizeFeatures = (f: any): string[] => {
        if (!f) return [];
        if (Array.isArray(f)) return f as string[];
        if (typeof f === 'string') {
          try {
            const parsed = JSON.parse(f);
            return Array.isArray(parsed) ? parsed : Object.values(parsed ?? {});
          } catch {
            return [];
          }
        }
        if (typeof f === 'object') {
          return Array.isArray(f) ? (f as string[]) : Object.values(f ?? {});
        }
        return [];
      };

      const processedPlans = (data || []).map(plan => ({
        ...plan,
        features: normalizeFeatures(plan.features)
      }));

      // Fallback plans if none exist
      const fallback = [
        { id:'free', name:'Free', description:'Basic features to get started', total_monthly_price:0, total_monthly_price_cents:0, features:['Create profile', 'Basic matching', 'Limited messages'], stripe_price_id:null, currency:'USD', is_active: true, billing_interval: 'month' },
        { id:'payg', name:'Pay-As-You-Go', description:'Pay only for what you use', total_monthly_price:0, total_monthly_price_cents:0, per_request_price_cents:100, features:['Everything in Free', 'AI dating coach per request', 'No monthly commitment'], stripe_price_id:null, currency:'USD', is_active: true, billing_interval: 'month' },
        { id:'essential', name:'Essential Concierge', description:'AI-powered dating assistance', total_monthly_price:5, total_monthly_price_cents:500, features:['Everything in Free', 'AI dating coach', 'Profile optimization', 'Match insights'], stripe_price_id:null, currency:'USD', is_active: true, billing_interval: 'month' },
        { id:'premium', name:'Premium Concierge', description:'Premium AI dating experience', total_monthly_price:49, total_monthly_price_cents:4900, features:['Everything in Essential', 'Priority matching', 'Advanced AI insights', 'Unlimited messages', 'Premium support'], stripe_price_id:null, currency:'USD', is_active: true, billing_interval: 'month' },
      ];

      const items = processedPlans.length ? processedPlans : fallback;
      setPlans(items);

      // Log warning for missing Stripe price IDs
      if (items.some(p => !p.stripe_price_id)) {
        console.warn('One or more plans missing Stripe price IDs.');
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
      
      // Show fallback on error
      const fallback = [
        { id:'free', name:'Free', description:'Basic features to get started', total_monthly_price:0, total_monthly_price_cents:0, features:['Create profile', 'Basic matching', 'Limited messages'], stripe_price_id:null, currency:'USD', is_active: true, billing_interval: 'month' },
        { id:'payg', name:'Pay-As-You-Go', description:'Pay only for what you use', total_monthly_price:0, total_monthly_price_cents:0, per_request_price_cents:100, features:['Everything in Free', 'AI dating coach per request', 'No monthly commitment'], stripe_price_id:null, currency:'USD', is_active: true, billing_interval: 'month' },
        { id:'essential', name:'Essential Concierge', description:'AI-powered dating assistance', total_monthly_price:5, total_monthly_price_cents:500, features:['Everything in Free', 'AI dating coach', 'Profile optimization', 'Match insights'], stripe_price_id:null, currency:'USD', is_active: true, billing_interval: 'month' },
        { id:'premium', name:'Premium Concierge', description:'Premium AI dating experience', total_monthly_price:49, total_monthly_price_cents:4900, features:['Everything in Essential', 'Priority matching', 'Advanced AI insights', 'Unlimited messages', 'Premium support'], stripe_price_id:null, currency:'USD', is_active: true, billing_interval: 'month' },
      ];
      setPlans(fallback);
      
      toast({
        title: "Error",
        description: "Failed to load subscription plans, showing fallback options",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentSubscription = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .eq('status', 'active')
        .maybeSingle();

      if (error) throw error;
      setCurrentSubscription(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const handleManageSubscription = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('create-portal-session');
      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, '_blank');
      } else {
        throw new Error("No portal URL received");
      }
    } catch (error) {
      console.error('Error creating portal session:', error);
      toast({
        title: "Error",
        description: "Failed to open billing portal. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <PayPalProvider>
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Header Section */}
          <div className="text-center pt-12 pb-8">
            <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Choose Your Plan
            </h1>
            <p className="text-xl text-muted-foreground mb-6">
              Find the perfect plan for your dating journey
            </p>
          </div>

          {/* Subscription Status */}
          <SubscriptionStatus 
            subscriptionStatus={subscriptionStatus}
            onManageSubscription={handleManageSubscription}
            onRefreshStatus={checkSubscriptionStatus}
          />

          {/* NO CATFISHING ZONE Section */}
          <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 rounded-lg p-6 mb-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-3">🚫 NO CATFISHING ZONE 🚫</h2>
              <p className="text-muted-foreground mb-4">
                Verified members only. AI-powered verification and human moderation ensure authentic connections.
              </p>
              <div className="flex justify-center items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  Verified Members
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  AI Verification
                </span>
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  Human Moderation
                </span>
              </div>
            </div>
          </div>

          {/* Subscription Plans */}
          <PlanGrid
            plans={plans}
            currentSubscription={currentSubscription}
            subscriptionStatus={subscriptionStatus}
            onManageSubscription={handleManageSubscription}
            currency={currency}
          />

          {/* Concierge Pay-As-You-Go */}
          <ConciergePayAsYouGo />
        </div>
      </div>
    </PayPalProvider>
  );
}