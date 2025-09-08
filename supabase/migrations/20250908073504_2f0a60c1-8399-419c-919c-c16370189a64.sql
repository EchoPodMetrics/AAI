-- Fix Security Definer View: enforce invoker semantics and barrier on the preview view
ALTER VIEW public.v_booking_fee_preview SET (security_invoker = on);
ALTER VIEW public.v_booking_fee_preview SET (security_barrier = on);