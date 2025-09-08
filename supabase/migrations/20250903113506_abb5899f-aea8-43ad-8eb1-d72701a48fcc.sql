-- Create storage bucket for ex photos (private for user privacy)
INSERT INTO storage.buckets (id, name, public) VALUES ('ex-photos', 'ex-photos', false);

-- Create table to store ex photo uploads and analysis
CREATE TABLE public.user_ex_photos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  photo_url TEXT NOT NULL,
  analysis_data JSONB DEFAULT '{}',
  visual_features JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_analyzed BOOLEAN DEFAULT false,
  analysis_confidence NUMERIC DEFAULT 0.0
);

-- Enable Row Level Security
ALTER TABLE public.user_ex_photos ENABLE ROW LEVEL SECURITY;

-- Create policies for ex photos (very private)
CREATE POLICY "Users can view their own ex photos" 
ON public.user_ex_photos 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can upload their own ex photos" 
ON public.user_ex_photos 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own ex photos" 
ON public.user_ex_photos 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own ex photos" 
ON public.user_ex_photos 
FOR DELETE 
USING (auth.uid() = user_id);

-- Service role can manage all for AI analysis
CREATE POLICY "Service role can manage all ex photos" 
ON public.user_ex_photos 
FOR ALL 
USING (true);

-- Create table for aggregated visual preferences from ex analysis
CREATE TABLE public.user_visual_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  facial_features JSONB DEFAULT '{}',
  body_type_preferences JSONB DEFAULT '{}',
  style_preferences JSONB DEFAULT '{}',
  color_preferences JSONB DEFAULT '{}',
  overall_attractiveness_factors JSONB DEFAULT '{}',
  confidence_score NUMERIC DEFAULT 0.0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for visual preferences
ALTER TABLE public.user_visual_preferences ENABLE ROW LEVEL SECURITY;

-- Create policies for visual preferences
CREATE POLICY "Users can view their own visual preferences" 
ON public.user_visual_preferences 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own visual preferences" 
ON public.user_visual_preferences 
FOR ALL 
USING (auth.uid() = user_id);

-- Service role can manage for AI processing
CREATE POLICY "Service role can manage visual preferences" 
ON public.user_visual_preferences 
FOR ALL 
USING (true);

-- Storage policies for ex photos bucket
CREATE POLICY "Users can upload their ex photos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'ex-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own ex photos" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'ex-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own ex photos" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'ex-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Add trigger for timestamp updates
CREATE TRIGGER update_user_ex_photos_updated_at
BEFORE UPDATE ON public.user_ex_photos
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_visual_preferences_updated_at
BEFORE UPDATE ON public.user_visual_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();