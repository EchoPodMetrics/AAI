-- Fix security definer view by recreating with security invoker
drop view if exists public.my_tester_status;

create view public.my_tester_status 
with (security_invoker = on) as
select t.user_id, t.tier, t.granted_at, t.expires_at
from public.beta_testers t
where t.user_id = auth.uid();

grant select on public.my_tester_status to authenticated;