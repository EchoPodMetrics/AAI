-- Update all concierge personality prices to $1 (100 cents)
UPDATE concierge_personalities
SET price = 100
WHERE is_active = true;

-- Update subscription plan features that mention $2 to $1
UPDATE subscription_plans
SET features = jsonb_set(
  features,
  '{1}',  -- Index 1 is typically where the pricing feature is
  '"Unlimited $1 pay-as-you-go requests"'
)
WHERE name = 'Base Plan' AND features::text LIKE '%$2 pay-as-you-go%';

UPDATE subscription_plans
SET features = jsonb_set(
  features,
  '{1}',
  '"$1 per concierge request"'
)
WHERE name = 'Pay-As-You-Go' AND features::text LIKE '%$2 per concierge%';

UPDATE subscription_plans
SET features = jsonb_set(
  features,
  '{2}',
  '"$1 monthly AI persona cost"'
)
WHERE name = 'Pay-As-You-Go' AND features::text LIKE '%$2 monthly AI persona%';

UPDATE subscription_plans
SET features = jsonb_set(
  features,
  '{2}',
  '"AI Character Concierge $1 Per Month Charge"'
)
WHERE name = 'Base Plan' AND features::text LIKE '%AI Character Concierge $2%';