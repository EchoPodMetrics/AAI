-- Update Elite Concierge with more detailed features
UPDATE subscription_plans 
SET features = '[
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

-- Update Platinum Concierge with comprehensive features
UPDATE subscription_plans 
SET features = '[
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