-- Add custom naming and change tracking to user_concierge_selections
ALTER TABLE user_concierge_selections 
ADD COLUMN custom_name TEXT,
ADD COLUMN change_count INTEGER DEFAULT 0,
ADD COLUMN last_changed_at TIMESTAMP WITH TIME ZONE DEFAULT now();

-- Create a table to track personality change charges
CREATE TABLE public.personality_change_charges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  old_personality_id UUID REFERENCES concierge_personalities(id),
  new_personality_id UUID REFERENCES concierge_personalities(id),
  service_type TEXT NOT NULL,
  change_number INTEGER NOT NULL, -- Which change this is (1st, 2nd, etc.)
  charge_amount NUMERIC(10,2) DEFAULT 0.00,
  payment_status TEXT DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS for the new table
ALTER TABLE public.personality_change_charges ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for personality_change_charges
CREATE POLICY "Users can view their own personality change charges" 
ON public.personality_change_charges 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage personality change charges" 
ON public.personality_change_charges 
FOR ALL 
USING (auth.role() = 'service_role');

-- Create a function to handle personality changes with charging
CREATE OR REPLACE FUNCTION public.change_personality_with_charging(
  p_personality_id UUID,
  p_service_type TEXT,
  p_custom_name TEXT DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_selection RECORD;
  change_count INTEGER := 0;
  charge_amount NUMERIC := 0.00;
  result jsonb;
BEGIN
  -- Check if user is authenticated
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Authentication required');
  END IF;

  -- Get current selection for this service type
  SELECT * INTO current_selection
  FROM user_concierge_selections
  WHERE user_id = auth.uid() 
    AND service_type = p_service_type 
    AND is_active = true;

  -- If this is a change (not first selection)
  IF current_selection IS NOT NULL THEN
    change_count := current_selection.change_count + 1;
    
    -- First change is free, subsequent changes cost $1
    IF change_count > 1 THEN
      charge_amount := 1.00;
    END IF;

    -- Record the change charge
    INSERT INTO personality_change_charges (
      user_id, 
      old_personality_id, 
      new_personality_id, 
      service_type, 
      change_number, 
      charge_amount
    ) VALUES (
      auth.uid(),
      current_selection.personality_id,
      p_personality_id,
      p_service_type,
      change_count,
      charge_amount
    );

    -- Update existing selection
    UPDATE user_concierge_selections 
    SET 
      personality_id = p_personality_id,
      custom_name = p_custom_name,
      change_count = change_count,
      last_changed_at = now(),
      updated_at = now()
    WHERE user_id = auth.uid() 
      AND service_type = p_service_type 
      AND is_active = true;
  ELSE
    -- First selection - insert new record
    INSERT INTO user_concierge_selections (
      user_id,
      personality_id,
      service_type,
      custom_name,
      change_count,
      is_active
    ) VALUES (
      auth.uid(),
      p_personality_id,
      p_service_type,
      p_custom_name,
      0, -- First selection doesn't count as a change
      true
    );
  END IF;

  -- Return result
  result := jsonb_build_object(
    'success', true,
    'change_count', change_count,
    'charge_amount', charge_amount,
    'is_free_change', (change_count <= 1),
    'custom_name', p_custom_name
  );

  RETURN result;
END;
$$;