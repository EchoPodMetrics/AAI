-- Create service bookings table to track all concierge services
CREATE TABLE public.service_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  service_type TEXT NOT NULL,
  service_details JSONB NOT NULL DEFAULT '{}',
  concierge_tip DECIMAL(10,2) NOT NULL DEFAULT 1.00,
  venue_cost DECIMAL(10,2),
  status TEXT NOT NULL DEFAULT 'pending',
  is_for_date BOOLEAN DEFAULT false,
  partner_name TEXT,
  booking_reference TEXT,
  venue_details JSONB DEFAULT '{}',
  scheduled_for TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  payment_scheduled_for TIMESTAMPTZ NOT NULL,
  payment_processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.service_bookings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own service bookings" 
ON public.service_bookings 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own service bookings" 
ON public.service_bookings 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own service bookings" 
ON public.service_bookings 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "System can manage service bookings" 
ON public.service_bookings 
FOR ALL 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_service_bookings_updated_at
BEFORE UPDATE ON public.service_bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create daily charges table for midnight billing
CREATE TABLE public.daily_charges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  charge_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_concierge_tips DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_venue_costs DECIMAL(10,2) NOT NULL DEFAULT 0,
  service_count INTEGER NOT NULL DEFAULT 0,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT,
  payment_reference TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, charge_date)
);

-- Enable RLS
ALTER TABLE public.daily_charges ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own daily charges" 
ON public.daily_charges 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can manage daily charges" 
ON public.daily_charges 
FOR ALL 
USING (true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_daily_charges_updated_at
BEFORE UPDATE ON public.daily_charges
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();