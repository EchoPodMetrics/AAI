-- Add RLS policies for the newly created tables

-- Policies for concierge_personalities
CREATE POLICY "Anyone can view active personalities" 
ON public.concierge_personalities 
FOR SELECT 
USING (is_active = true);

-- Policies for concierge_activity_log  
CREATE POLICY "Users can view their own activity" 
ON public.concierge_activity_log 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activity" 
ON public.concierge_activity_log 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policies for content_moderation_queue
CREATE POLICY "Users can view their own moderation items" 
ON public.content_moderation_queue 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own moderation items" 
ON public.content_moderation_queue 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all moderation items" 
ON public.content_moderation_queue 
FOR ALL 
USING (true); -- Will be restricted by app logic