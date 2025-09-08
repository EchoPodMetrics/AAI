import { Star, Check, Zap, Sparkles, Crown, Heart } from "lucide-react";
import PlanCard from "./PlanCard";
import { type Currency } from "@/utils/currency";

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

interface PlanGridProps {
  plans: Plan[];
  currentSubscription: any;
  subscriptionStatus: {
    subscribed: boolean;
    subscription_tier?: string;
  };
  onManageSubscription: () => void;
  currency: Currency;
}

const planIcons = {
  "Free": <Heart className="w-6 h-6" />,
  "Base": <Check className="w-6 h-6" />,
  "Pay-As-You-Go": <Star className="w-6 h-6" />,
  "Base Plan": <Check className="w-6 h-6" />,
  "Essential": <Check className="w-6 h-6" />,
  "Premium": <Zap className="w-6 h-6" />,
  "Elite": <Sparkles className="w-6 h-6" />,
  "Platinum": <Crown className="w-6 h-6" />,
  "Essential Concierge": <Check className="w-6 h-6" />,
  "Premium Concierge": <Zap className="w-6 h-6" />,
  "Elite Concierge": <Sparkles className="w-6 h-6" />,
  "Platinum Concierge": <Crown className="w-6 h-6" />
};

export default function PlanGrid({
  plans,
  currentSubscription,
  subscriptionStatus,
  onManageSubscription,
  currency
}: PlanGridProps) {
  const getPopularPlans = () => ["Essential Concierge", "Premium Concierge"];

  // Organize plans by pricing tiers for better display (prices are in cents)
  const freePlans = plans.filter(p => p.total_monthly_price_cents === 0 && !p.name.toLowerCase().includes('pay-as-you-go'));
  const basePlans = plans.filter(p => p.name === 'Base');
  const payAsYouGoPlans = plans.filter(p => p.name.toLowerCase().includes('pay-as-you-go'));
  const basicPlans = plans.filter(p => p.total_monthly_price_cents > 500 && p.total_monthly_price_cents <= 1500 && p.name !== 'Base');
  const midTierPlans = plans.filter(p => p.total_monthly_price_cents > 1500 && p.total_monthly_price_cents <= 5000);
  const premiumPlans = plans.filter(p => p.total_monthly_price_cents > 5000);

  const renderPlanGrid = (planList: Plan[], title?: string) => {
    if (planList.length === 0) return null;
    
    return (
      <div className="mb-12">
        {title && (
          <h3 className="text-2xl font-semibold text-center mb-8 text-foreground">
            {title}
          </h3>
        )}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:gap-8 [grid-template-columns:repeat(auto-fit,minmax(300px,1fr))] justify-items-center">
            {planList.map((plan) => {
              const isCurrentPlan = currentSubscription?.subscription_plan_id === plan.id;
              const isPopular = getPopularPlans().includes(plan.name);
              
              return (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  isCurrentPlan={isCurrentPlan}
                  isPopular={isPopular}
                  planIcon={planIcons[plan.name as keyof typeof planIcons]}
                  subscriptionStatus={subscriptionStatus}
                  onManageSubscription={onManageSubscription}
                  currency={currency}
                />
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Free, Base, and Pay-As-You-Go */}
      {renderPlanGrid([...freePlans, ...basePlans, ...payAsYouGoPlans], "Start Your Journey")}
      
      {/* Basic Plans */}
      {renderPlanGrid(basicPlans, "Essential Plans")}
      
      {/* Mid-Tier Plans (Most Popular) */}
      {renderPlanGrid(midTierPlans, "Popular Plans")}
      
      {/* Premium Plans */}
      {renderPlanGrid(premiumPlans, "Luxury Experience")}
    </>
  );
}