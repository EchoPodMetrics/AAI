-- Restore original subscription plan descriptions and features (USD set)
-- This migration updates only description and features for known plans
BEGIN;

-- Pay-As-You-Go
UPDATE public.subscription_plans 
SET description = 'Pay only for what you use - perfect for casual users',
    features = '[
      "Pay per AI interaction",
      "All Free features",
      "Premium matching when used",
      "Priority support per request",
      "No monthly commitment"
    ]'::jsonb
WHERE name = 'Pay-As-You-Go';

-- Base Plan
UPDATE public.subscription_plans 
SET description = 'Starter plan with core dating features',
    features = '[
      "All Free features",
      "Extended matching",
      "Basic AI assistance",
      "Enhanced messaging",
      "Profile insights",
      "Basic support"
    ]'::jsonb
WHERE name = 'Base Plan';

-- Essential
UPDATE public.subscription_plans 
SET description = 'Everything you need for serious dating',
    features = '[
      "Advanced matching algorithm",
      "Unlimited matches",
      "Priority messaging",
      "Read receipts",
      "Advanced filters",
      "Profile optimization tips"
    ]'::jsonb
WHERE name = 'Essential';

-- Premium
UPDATE public.subscription_plans 
SET description = 'Enhanced features for dating success',
    features = '[
      "All Essential features",
      "Video chat capabilities",
      "Advanced search filters",
      "Personality compatibility insights",
      "Date planning assistance",
      "Priority customer support"
    ]'::jsonb
WHERE name = 'Premium';

-- Elite
UPDATE public.subscription_plans 
SET description = 'VIP treatment for serious relationship seekers',
    features = '[
      "All Premium features",
      "VIP profile highlighting",
      "Professional photo review",
      "Exclusive match pool",
      "Concierge date planning",
      "Success guarantee program"
    ]'::jsonb
WHERE name = 'Elite';

-- Platinum
UPDATE public.subscription_plans 
SET description = 'The ultimate dating platform experience',
    features = '[
      "All Elite features",
      "White-glove profile creation",
      "Professional photography coordination",
      "Executive dating services",
      "Matchmaker consultation",
      "Unlimited premium features"
    ]'::jsonb
WHERE name = 'Platinum';

-- Essential Concierge
UPDATE public.subscription_plans 
SET description = 'Essential features plus AI dating assistant',
    features = '[
      "All Essential features",
      "AI dating concierge",
      "Profile review and optimization",
      "Conversation starters",
      "Dating strategy guidance",
      "Weekly progress reports"
    ]'::jsonb
WHERE name = 'Essential Concierge';

-- Premium Concierge
UPDATE public.subscription_plans 
SET description = 'Premium features with dedicated AI coach',
    features = '[
      "All Premium features",
      "Personal dating coach AI",
      "Custom dating strategies",
      "Real-time conversation coaching",
      "Date feedback and analysis",
      "24/7 AI support"
    ]'::jsonb
WHERE name = 'Premium Concierge';

-- Elite Concierge (apply refined detailed features)
UPDATE public.subscription_plans 
SET description = 'Ultimate dating experience with full AI support',
    features = '[
      "Unlimited requests per month",
      "24/7 priority response (under 1 minute)",
      "Personal relationship counseling sessions",
      "Crisis intervention support available",
      "Custom date experiences planning",
      "Weekly relationship health check-ins",
      "Family dynamics & relationship advice",
      "Career impact on dating guidance",
      "Advanced conflict resolution coaching",
      "Personality compatibility analysis",
      "Dating psychology insights & tips",
      "Pre & post-date strategic briefings",
      "Emotional intelligence coaching",
      "Social skills development programs"
    ]'::jsonb
WHERE name = 'Elite Concierge';

-- Platinum Concierge (apply refined detailed features)
UPDATE public.subscription_plans 
SET description = 'Luxury dating with full-service AI concierge',
    features = '[
      "Everything in Elite Concierge included",
      "Video & voice consultation requests",
      "Real-time date coaching (text during dates)",
      "Professional matchmaker insights access",
      "Family & friends relationship advice",
      "Life coaching beyond dating relationships",
      "Financial planning for relationships",
      "Long-term life partnership strategy",
      "Therapy-level emotional support",
      "Personal branding for dating success",
      "Executive dating & networking guidance",
      "International dating culture insights",
      "Luxury date planning & experiences",
      "VIP concierge lifestyle services",
      "1-on-1 monthly strategy sessions",
      "Custom relationship action plans"
    ]'::jsonb
WHERE name = 'Platinum Concierge';

COMMIT;