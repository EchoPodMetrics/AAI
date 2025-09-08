-- Create photo_analysis table to track human detection results
CREATE TABLE public.photo_analysis (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  photo_url TEXT NOT NULL,
  contains_human BOOLEAN NOT NULL DEFAULT false,
  analysis_confidence NUMERIC DEFAULT 0.0,
  analysis_data JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.photo_analysis ENABLE ROW LEVEL SECURITY;

-- RLS policies for photo_analysis
CREATE POLICY "Users can view their own photo analysis"
ON public.photo_analysis
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own photo analysis"
ON public.photo_analysis
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own photo analysis"
ON public.photo_analysis
FOR UPDATE
USING (auth.uid() = user_id);

-- Service role can manage all photo analysis
CREATE POLICY "Service role can manage photo analysis"
ON public.photo_analysis
FOR ALL
USING (true);

-- Add trigger for updated_at
CREATE TRIGGER update_photo_analysis_updated_at
BEFORE UPDATE ON public.photo_analysis
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for performance
CREATE INDEX idx_photo_analysis_user_id ON public.photo_analysis(user_id);
CREATE INDEX idx_photo_analysis_photo_url ON public.photo_analysis(photo_url);
CREATE INDEX idx_photo_analysis_contains_human ON public.photo_analysis(contains_human);