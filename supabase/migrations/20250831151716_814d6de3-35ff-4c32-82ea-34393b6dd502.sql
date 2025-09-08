-- Fix RLS policy for concierge_personalities to allow anonymous access to active personalities
DROP POLICY IF EXISTS "Authenticated users can view active personalities" ON public.concierge_personalities;

CREATE POLICY "Anyone can view active personalities" 
ON public.concierge_personalities 
FOR SELECT 
USING (is_active = true);