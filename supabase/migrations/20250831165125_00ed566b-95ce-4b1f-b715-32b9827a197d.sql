-- Update calculate_finder_fee to set search_path for security best practice
CREATE OR REPLACE FUNCTION public.calculate_finder_fee(booking_amount NUMERIC)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- LAUNCH PRICING: 1% or $1 minimum (whichever is greater)
  -- TODO: Update this after launch to standard 12% or $49 cap
  RETURN GREATEST(booking_amount * 0.01, 1.00);
END;
$$;