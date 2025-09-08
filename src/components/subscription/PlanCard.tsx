import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import PaymentButtons from "./PaymentButtons";
import { formatCents, formatCentsWithInterval, formatPerRequestPrice, type Currency } from "@/utils/currency";

interface Plan {
  id: string;
  name: string;
  description: string;
  total_monthly_price: number;
  total_monthly_price_cents: number;
  per_request_price_cents?: number;
  features: string[];
  billing_interval?: string;
}

interface PlanCardProps {
  plan: Plan;
  isCurrentPlan: boolean;
  isPopular: boolean;
  planIcon: React.ReactNode;
  subscriptionStatus: {
    subscribed: boolean;
    subscription_tier?: string;
  };
  onManageSubscription: () => void;
  currency: Currency;
}

export default function PlanCard({
  plan,
  isCurrentPlan,
  isPopular,
  planIcon,
  subscriptionStatus,
  onManageSubscription,
  currency
}: PlanCardProps) {
  // Calculate display prices
  const monthlyPrice = plan.total_monthly_price_cents > 0 
    ? formatCentsWithInterval(plan.total_monthly_price_cents, currency, plan.billing_interval || 'month')
    : 'Free';
  
  const perRequestPrice = plan.per_request_price_cents 
    ? formatPerRequestPrice(plan.per_request_price_cents, currency)
    : null;
  
  const isPayAsYouGo = plan.name.toLowerCase().includes('pay-as-you-go');
  const hasFeatures = Array.isArray(plan.features) && plan.features.length > 0;

  return (
    <div className="max-w-sm mx-auto w-full">
      <Card 
        className={`relative transition-all duration-300 hover:shadow-lg ${
          isPopular ? 'border-primary shadow-primary/20' : ''
        } ${isCurrentPlan ? 'ring-2 ring-primary' : ''}`}
      >
      {isPopular && (
        <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-primary to-primary/80">
          Most Popular
        </Badge>
      )}
      
      <CardHeader className="text-center pb-4">
        <div className="flex justify-center mb-2 text-primary">
          {planIcon}
        </div>
        <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
        <CardDescription className="text-sm mb-4 text-foreground/80 min-h-[2rem]">
          {plan.description || "No description available"}
        </CardDescription>
        
        <div className="mt-4">
          <div className="text-3xl font-bold text-primary">
            {monthlyPrice === 'Free' ? 'Free' : monthlyPrice.split(' / ')[0]}
            {monthlyPrice !== 'Free' && (
              <span className="text-sm font-normal text-muted-foreground">
                /{monthlyPrice.split(' / ')[1]}
              </span>
            )}
          </div>
          {isPayAsYouGo && perRequestPrice && (
            <div className="text-lg font-semibold text-primary mt-2">
              {perRequestPrice}
            </div>
          )}
          <div className="text-xs text-muted-foreground mt-1">
            {isPayAsYouGo ? "No monthly commitment" : 
             monthlyPrice === 'Free' ? "No credit card required" :
             "Billed monthly"}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="mb-4">
          <h4 className="font-semibold text-sm text-muted-foreground mb-2">Features included:</h4>
          <ul className="space-y-2">
            {hasFeatures ? (
              <>
                {plan.features.slice(0, 5).map((feature, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
                {plan.features.length > 5 && (
                  <li className="text-sm text-muted-foreground pl-6">
                    + {plan.features.length - 5} more features
                  </li>
                )}
              </>
            ) : (
              <li className="text-sm text-muted-foreground">No features listed</li>
            )}
          </ul>
        </div>

        <PaymentButtons
          plan={plan}
          isCurrentPlan={isCurrentPlan}
          subscriptionStatus={subscriptionStatus}
          onManageSubscription={onManageSubscription}
        />
      </CardContent>
    </Card>
    </div>
  );
}