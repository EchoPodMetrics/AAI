-- Create business booking fees table
CREATE TABLE public.business_booking_fees (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  business_name TEXT NOT NULL,
  business_email TEXT NOT NULL,
  business_phone TEXT,
  service_type TEXT NOT NULL,
  booking_amount NUMERIC NOT NULL,
  finder_fee_percentage NUMERIC NOT NULL DEFAULT 1.0, -- 1% for initial launch
  finder_fee_amount NUMERIC NOT NULL,
  booking_reference TEXT,
  paypal_order_id TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  business_agreed_at TIMESTAMP WITH TIME ZONE,
  business_agreement_token TEXT,
  user_cancelled BOOLEAN DEFAULT FALSE,
  user_no_show BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.business_booking_fees ENABLE ROW LEVEL SECURITY;

-- Create policies for users to view their own booking fees
CREATE POLICY "Users can view their own booking fees" 
ON public.business_booking_fees 
FOR SELECT 
USING (auth.uid() = user_id);

-- Create policies for users to insert their own booking fees
CREATE POLICY "Users can create their own booking fees" 
ON public.business_booking_fees 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Service role can manage all booking fees
CREATE POLICY "Service role can manage all booking fees" 
ON public.business_booking_fees 
FOR ALL 
USING (auth.role() = 'service_role'::text);

-- Create function to calculate finder fee (1% or $1 minimum for launch)
CREATE OR REPLACE FUNCTION public.calculate_finder_fee(booking_amount NUMERIC)
RETURNS NUMERIC AS $$
BEGIN
  -- LAUNCH PRICING: 1% or $1 minimum (whichever is greater)
  -- TODO: Update this after launch to standard 12% or $49 cap
  RETURN GREATEST(booking_amount * 0.01, 1.00);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_business_booking_fees_updated_at
BEFORE UPDATE ON public.business_booking_fees
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();