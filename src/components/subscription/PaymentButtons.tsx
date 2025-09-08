import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PayPalButtons } from "@paypal/react-paypal-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { formatCents, getUserCurrency, type Currency } from "@/utils/currency";
import { usePayPalContext } from "../PayPalProvider";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { Loader2, Clock } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  total_monthly_price: number;
  stripe_price_id?: string | null;
  paypal_plan_id?: string | null;
}

interface PaymentButtonsProps {
  plan: Plan;
  isCurrentPlan: boolean;
  subscriptionStatus: {
    subscribed: boolean;
    subscription_tier?: string;
    hasTesterAccess?: boolean;
  };
  onManageSubscription: () => void;
}

export default function PaymentButtons({
  plan,
  isCurrentPlan,
  subscriptionStatus,
  onManageSubscription
}: PaymentButtonsProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currency] = useState<Currency>(getUserCurrency());
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  
  const formatPrice = (cents: number) => formatCents(cents, currency);
  const getPayPalAmount = (cents: number) => cents / 100;
  const paypalContext = usePayPalContext();
  
  const isPayAsYouGo = plan.name.toLowerCase().includes('pay-as-you-go');
  const isFree = plan.total_monthly_price === 0 && !isPayAsYouGo;

  const createPayPalOrder = async (planId: string, amount: number) => {
    try {
      const converted = getPayPalAmount(amount);
      const { data, error } = await supabase.functions.invoke('paypal-create-order', {
        body: {
          plan_id: planId,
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

  const createPayPalCheckout = async (paypalPlanId: string) => {
    try {
      setIsCheckingOut(true);
      console.log('[PayPal] Starting checkout for plan:', plan.name);
      
      const baseUrl = window.location.origin;
      const response = await fetch(`https://khxzzheoitshgtluhkjt.supabase.co/functions/v1/create-paypal-subscription`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
        },
        body: JSON.stringify({
          planName: plan.name,
          paypalPlanId: paypalPlanId,
          returnUrl: `${baseUrl}/subscription/success`,
          cancelUrl: `${baseUrl}/subscription/cancel`,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.url) {
        throw new Error(data?.error || "Failed to create PayPal subscription");
      }

      console.log('[PayPal] Redirecting to approval URL');
      window.location.href = data.url; // redirect to PayPal
    } catch (error) {
      console.error("[PayPal] Checkout error:", error);
      toast({
        title: "PayPal Checkout Error",
        description: error instanceof Error ? error.message : "Failed to create PayPal checkout",
        variant: "destructive",
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  const createStripeCheckout = async () => {
    try {
      setIsCheckingOut(true);
      
      const { data, error } = await supabase.functions.invoke("create-checkout-session", {
        body: {
          planName: plan.name,
          successPath: "/subscription?status=success",
          cancelPath: "/subscription?status=cancel",
        },
      });

      if (error) throw error;

      // Handle tester bypass
      if (data?.tester) {
        toast({
          title: "Tester Access Granted",
          description: "You have tester access to Premium features!",
          variant: "default",
        });
        // Navigate to app or concierge tab
        window.location.href = "/persona";
        return;
      }

      if (data?.url) {
        // Open Stripe checkout in a new tab
        window.open(data.url, '_blank');
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (error) {
      console.error("Stripe checkout error:", error);
      toast({
        title: "Checkout Error",
        description: error instanceof Error ? error.message : "Failed to create checkout session",
        variant: "destructive",
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  const onPayPalApprove = async (data: any, planId: string) => {
    try {
      const { data: result, error } = await supabase.functions.invoke('paypal-capture-order', {
        body: {
          order_id: data.orderID,
          plan_id: planId,
          user_id: user?.id
        }
      });

      if (error) throw error;
      
      if (result.success) {
        toast({
          title: "Success!",
          description: "Your subscription has been activated"
        });
        navigate('/subscription?tab=concierge');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error capturing payment:', error);
      toast({
        title: "Payment Error",
        description: "There was an issue processing your payment",
        variant: "destructive"
      });
    }
  };

  // Handle tester access display
  if (subscriptionStatus?.hasTesterAccess) {
    return (
      <div className="space-y-3">
        <Badge variant="secondary" className="w-full justify-center">
          Tester Access (Premium)
        </Badge>
        <Button 
          onClick={onManageSubscription}
          variant="outline" 
          className="w-full"
          size="lg"
        >
          Manage Access
        </Button>
      </div>
    );
  }

  // If user is already subscribed to this specific plan
  if (isCurrentPlan) {
    return (
      <div className="space-y-3">
        <Badge variant="secondary" className="w-full justify-center">
          Current Plan
        </Badge>
        <Button 
          onClick={onManageSubscription}
          variant="outline" 
          className="w-full"
          size="lg"
        >
          Manage Subscription
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* PayPal Primary Payment - for all paid plans */}
      {!isFree && plan.paypal_plan_id && (
        <div className="space-y-2">
          <div className="text-center">
            <Badge variant="default" className="text-xs bg-blue-600 text-white">Primary Payment Method</Badge>
          </div>
          <Button
            onClick={() => createPayPalCheckout(plan.paypal_plan_id!)}
            disabled={isCheckingOut}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            size="lg"
          >
            {isCheckingOut ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating PayPal checkout...
              </>
            ) : (
              <>
                Subscribe with PayPal - {formatPrice(plan.total_monthly_price)}
              </>
            )}
          </Button>
        </div>
      )}

      {/* PayPal Plan Missing - Show Setup Message */}
      {!isFree && !plan.paypal_plan_id && (
        <div className="space-y-2">
          <Button
            disabled
            className="w-full"
            size="lg"
            variant="outline"
          >
            <Clock className="mr-2 h-4 w-4" />
            PayPal Setup In Progress
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            PayPal payment processing is being configured. Please check back shortly.
          </p>
        </div>
      )}

      {/* Free Plan Button */}
      {isFree && (
        <Button
          onClick={() => navigate('/persona')}
          className="w-full"
          size="lg"
          variant="outline"
        >
          Get Started Free
        </Button>
      )}

      {/* Stripe - TEMPORARILY HIDDEN (kept for legacy users) */}
      {/* 
      {!isFree && (
        <div className="space-y-2">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Alternative payment method</p>
          </div>
          <Button
            onClick={createStripeCheckout}
            disabled={isCheckingOut}
            className="w-full"
            size="lg"
            variant="outline"
          >
            {isCheckingOut ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating checkout...
              </>
            ) : (
              <>
                {isPayAsYouGo ? "Try Now" : "Get Started"} with Stripe
              </>
            )}
          </Button>
        </div>
      )}
      */}
    </div>
  );
}