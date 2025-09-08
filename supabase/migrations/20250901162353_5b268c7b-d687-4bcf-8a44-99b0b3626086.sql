-- Update all subscription plans to even dollar amounts
UPDATE subscription_plans 
SET 
  base_price = CASE name
    WHEN 'Pay-As-You-Go' THEN 2.00
    WHEN 'Base Plan' THEN 5.00  
    WHEN 'Starter Concierge' THEN 22.00
    WHEN 'Essential Concierge' THEN 43.00
    WHEN 'Premium Concierge' THEN 118.00
    WHEN 'Elite Concierge' THEN 225.00
    WHEN 'Platinum Concierge' THEN 450.00
  END,
  total_monthly_price = CASE name
    WHEN 'Pay-As-You-Go' THEN 2.00
    WHEN 'Base Plan' THEN 5.00
    WHEN 'Starter Concierge' THEN 22.00
    WHEN 'Essential Concierge' THEN 43.00
    WHEN 'Premium Concierge' THEN 118.00
    WHEN 'Elite Concierge' THEN 225.00
    WHEN 'Platinum Concierge' THEN 450.00
  END
WHERE is_active = true;