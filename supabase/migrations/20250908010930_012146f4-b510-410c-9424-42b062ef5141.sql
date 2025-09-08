-- First, update existing plan sort orders to make space
UPDATE public.subscription_plans SET sort_order = 1 WHERE name = 'Free';
UPDATE public.subscription_plans SET sort_order = 2 WHERE name = 'Pay-As-You-Go';
UPDATE public.subscription_plans SET sort_order = 3 WHERE name = 'Essential Concierge';
UPDATE public.subscription_plans SET sort_order = 5 WHERE name = 'Premium Concierge';
UPDATE public.subscription_plans SET sort_order = 6 WHERE name = 'Elite Concierge';

-- Insert the new "Perfect" plan if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'Perfect') THEN
    INSERT INTO public.subscription_plans (
      name,
      description,
      currency,
      total_monthly_price,
      total_monthly_price_cents,
      per_request_price_cents,
      features,
      is_active,
      sort_order,
      created_at,
      updated_at
    )
    VALUES (
      'Perfect',
      'Balanced plan: everything in Essential plus smarter matching, longer chats, and priority email support.',
      'USD',
      29,
      2900,
      0,
      '["Everything in Essential", "Smart Match (enhanced recommendations)", "Extended chat lengths", "Priority email support", "Weekly insights report"]'::jsonb,
      true,
      4,
      now(),
      now()
    );
  ELSE
    -- Update existing Perfect plan
    UPDATE public.subscription_plans 
    SET 
      description = 'Balanced plan: everything in Essential plus smarter matching, longer chats, and priority email support.',
      total_monthly_price = 29,
      total_monthly_price_cents = 2900,
      features = '["Everything in Essential", "Smart Match (enhanced recommendations)", "Extended chat lengths", "Priority email support", "Weekly insights report"]'::jsonb,
      sort_order = 4,
      updated_at = now()
    WHERE name = 'Perfect';
  END IF;
END $$;