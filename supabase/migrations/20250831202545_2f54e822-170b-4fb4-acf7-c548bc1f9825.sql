-- Create table for affirmation preferences
CREATE TABLE public.user_affirmation_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  frequency TEXT NOT NULL DEFAULT 'daily', -- 'multiple_daily', 'daily', 'weekly'
  preferred_times JSONB NOT NULL DEFAULT '["morning", "afternoon"]'::jsonb, -- times of day
  categories JSONB NOT NULL DEFAULT '["confidence", "self_worth", "dating_success", "personal_growth"]'::jsonb,
  personalization_level TEXT NOT NULL DEFAULT 'medium', -- 'low', 'medium', 'high'
  last_sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for affirmation history
CREATE TABLE public.affirmation_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  affirmation_text TEXT NOT NULL,
  category TEXT NOT NULL,
  personalization_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  delivery_method TEXT NOT NULL DEFAULT 'notification', -- 'notification', 'email', 'in_app'
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  was_read BOOLEAN NOT NULL DEFAULT false,
  user_reaction TEXT, -- 'positive', 'neutral', 'negative'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_affirmation_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affirmation_history ENABLE ROW LEVEL SECURITY;

-- Create policies for user_affirmation_preferences
CREATE POLICY "Users can manage their own affirmation preferences" 
ON public.user_affirmation_preferences 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create policies for affirmation_history
CREATE POLICY "Users can view their own affirmation history" 
ON public.affirmation_history 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage affirmation history" 
ON public.affirmation_history 
FOR ALL 
USING (auth.role() = 'service_role'::text);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_affirmation_preferences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
CREATE TRIGGER update_affirmation_preferences_updated_at
  BEFORE UPDATE ON public.user_affirmation_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_affirmation_preferences_updated_at();