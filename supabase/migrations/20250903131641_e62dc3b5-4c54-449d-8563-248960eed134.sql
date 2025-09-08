-- Create remaining database functions for complete platform functionality

-- Create function to get pending concierge charges
CREATE OR REPLACE FUNCTION public.get_pending_concierge_charges(
  p_start DATE DEFAULT CURRENT_DATE,
  p_end DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE(
  id UUID,
  charge_amount DECIMAL,
  payment_status TEXT,
  charged_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Check if user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  RETURN QUERY
  SELECT 
    crc.id,
    crc.amount as charge_amount,
    crc.payment_status,
    crc.charged_at
  FROM public.concierge_request_charges crc
  WHERE crc.user_id = auth.uid()
    AND crc.payment_status = 'pending'
    AND crc.charged_at::DATE BETWEEN p_start AND p_end
  ORDER BY crc.charged_at DESC;
END;
$$;

-- Create function to track concierge usage
CREATE OR REPLACE FUNCTION public.track_concierge_usage(
  target_user_id UUID,
  tier_name TEXT,
  request_cost DECIMAL DEFAULT 0.00
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  daily_limit INTEGER := 50;
  current_usage INTEGER := 0;
BEGIN
  -- Set usage limits based on tier
  CASE tier_name
    WHEN 'Essential Concierge' THEN daily_limit := 20;
    WHEN 'Premium Concierge' THEN daily_limit := 100;
    WHEN 'Elite Concierge' THEN daily_limit := 300;
    WHEN 'Platinum Concierge' THEN daily_limit := 1000;
    ELSE daily_limit := 5;
  END CASE;

  -- Get current daily usage
  SELECT COUNT(*)
  INTO current_usage
  FROM public.concierge_activity_log
  WHERE user_id = target_user_id
    AND created_at >= CURRENT_DATE
    AND created_at < CURRENT_DATE + INTERVAL '1 day';

  -- Check if under limit
  IF current_usage >= daily_limit THEN
    RETURN FALSE;
  END IF;

  -- Log the usage
  INSERT INTO public.concierge_activity_log (
    user_id,
    activity_type,
    description,
    metadata
  ) VALUES (
    target_user_id,
    'usage_tracking',
    'Concierge usage tracked',
    jsonb_build_object(
      'tier', tier_name,
      'daily_usage', current_usage + 1,
      'daily_limit', daily_limit,
      'request_cost', request_cost
    )
  );

  RETURN TRUE;
END;
$$;

-- Create function to change personality with charging
CREATE OR REPLACE FUNCTION public.change_personality_with_charging(
  p_personality_id UUID,
  p_service_type TEXT,
  p_custom_name TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  current_user_id UUID;
  existing_selection_count INTEGER;
  charge_amount DECIMAL := 1.00;
  is_first_change BOOLEAN := FALSE;
  result JSONB;
BEGIN
  -- Check if user is authenticated
  current_user_id := auth.uid();
  IF current_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Authentication required');
  END IF;

  -- Check if personality exists and is active
  IF NOT EXISTS (
    SELECT 1 FROM public.concierge_personalities 
    WHERE id = p_personality_id AND is_active = true
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Personality not found or inactive');
  END IF;

  -- Count existing personality selections
  SELECT COUNT(*)
  INTO existing_selection_count
  FROM public.user_personality_changes
  WHERE user_id = current_user_id;

  -- First change is free
  IF existing_selection_count = 0 THEN
    is_first_change := TRUE;
    charge_amount := 0.00;
  END IF;

  -- Create charge record if not first change
  IF NOT is_first_change THEN
    INSERT INTO public.concierge_request_charges (
      user_id,
      personality_id,
      request_type,
      request_details,
      amount,
      payment_status
    ) VALUES (
      current_user_id,
      p_personality_id,
      'personality_change',
      jsonb_build_object(
        'service_type', p_service_type,
        'custom_name', p_custom_name
      ),
      charge_amount,
      'completed'
    );
  END IF;

  -- Deactivate existing selections for this service type
  UPDATE public.user_concierge_selections
  SET is_active = false,
      updated_at = now()
  WHERE user_id = current_user_id;

  -- Create new selection
  INSERT INTO public.user_concierge_selections (
    user_id,
    personality_id,
    is_active,
    payment_method,
    price_paid
  ) VALUES (
    current_user_id,
    p_personality_id,
    true,
    CASE WHEN is_first_change THEN 'free_first_change' ELSE 'pay_as_you_go' END,
    (charge_amount * 100)::INTEGER
  );

  -- Log personality change
  INSERT INTO public.user_personality_changes (
    user_id,
    personality_type,
    cost_cents,
    change_type
  ) VALUES (
    current_user_id,
    p_service_type,
    (charge_amount * 100)::INTEGER,
    CASE WHEN is_first_change THEN 'first_selection' ELSE 'change' END
  );

  result := jsonb_build_object(
    'success', true,
    'charge_amount', charge_amount,
    'is_first_change', is_first_change,
    'selection_count', existing_selection_count + 1,
    'message', CASE 
      WHEN is_first_change THEN 'First personality selection is free!'
      ELSE 'Personality changed successfully. $1.00 charged.'
    END
  );

  RETURN result;
END;
$$;

-- Add update triggers for timestamps
DROP TRIGGER IF EXISTS update_concierge_conversations_updated_at ON public.concierge_conversations;
CREATE TRIGGER update_concierge_conversations_updated_at
  BEFORE UPDATE ON public.concierge_conversations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_concierge_request_charges_updated_at ON public.concierge_request_charges;
CREATE TRIGGER update_concierge_request_charges_updated_at
  BEFORE UPDATE ON public.concierge_request_charges
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_subscriptions_updated_at ON public.user_subscriptions;
CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();