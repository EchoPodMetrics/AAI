-- Drop existing restrictive policy and create a proper public access policy
DROP POLICY IF EXISTS "Anyone can view active subscription plans" ON public.subscription_plans;

-- Create a new policy that allows anyone to view active subscription plans
CREATE POLICY "public_view_active_plans" ON public.subscription_plans
FOR SELECT
TO public
USING (is_active = true);