-- Secure RLS: replace overly-permissive "System can manage ..." policies

-- concierge_request_charges
DROP POLICY IF EXISTS "System can manage request charges" ON public.concierge_request_charges;
CREATE POLICY "Service role can manage request charges"
ON public.concierge_request_charges
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- daily_charges
DROP POLICY IF EXISTS "System can manage daily charges" ON public.daily_charges;
CREATE POLICY "Service role can manage daily charges"
ON public.daily_charges
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- matching_queue
DROP POLICY IF EXISTS "System can manage matching queue" ON public.matching_queue;
CREATE POLICY "Service role can manage matching queue"
ON public.matching_queue
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- service_bookings
DROP POLICY IF EXISTS "System can manage service bookings" ON public.service_bookings;
CREATE POLICY "Service role can manage service bookings"
ON public.service_bookings
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- daily_match_allocations: replace permissive insert with user-scoped insert
DROP POLICY IF EXISTS "System can manage match allocations" ON public.daily_match_allocations;
CREATE POLICY "Users can insert their own allocations"
ON public.daily_match_allocations
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);
