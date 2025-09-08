-- Fix security linter issues for content management tables

-- Add missing RLS policies for content_revisions
CREATE POLICY "Users can view content revisions for published content" ON public.content_revisions
  FOR SELECT USING (
    EXISTS(
      SELECT 1 FROM public.content_items ci 
      WHERE ci.id = content_revisions.content_item_id 
      AND ci.status = 'published'
    )
  );

-- Create function to get published content with secure search_path
CREATE OR REPLACE FUNCTION public.get_published_content(content_slug text)
RETURNS TABLE(
  id UUID,
  title TEXT,
  content JSONB,
  published_at TIMESTAMPTZ,
  tags TEXT[]
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ci.id,
    ci.title,
    ci.content,
    ci.published_at,
    ci.tags
  FROM public.content_items ci
  WHERE ci.slug = content_slug
    AND ci.status = 'published';
END;
$$;

-- Create function to get user announcements with secure search_path
CREATE OR REPLACE FUNCTION public.get_user_announcements(user_uuid UUID)
RETURNS TABLE(
  id UUID,
  title TEXT,
  message TEXT,
  announcement_type TEXT,
  priority INTEGER,
  is_read BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    a.id,
    a.title,
    a.message,
    a.announcement_type,
    a.priority,
    COALESCE(uas.is_read, false) as is_read
  FROM public.announcements a
  LEFT JOIN public.user_announcement_status uas ON (
    uas.announcement_id = a.id AND uas.user_id = user_uuid
  )
  WHERE a.is_active = true
    AND a.start_date <= now()
    AND (a.end_date IS NULL OR a.end_date >= now())
    AND (a.target_audience = 'all' OR 
         (a.target_audience = 'premium' AND EXISTS(
           SELECT 1 FROM public.subscribers s 
           WHERE s.user_id = user_uuid AND s.subscribed = true
         )))
  ORDER BY a.priority DESC, a.created_at DESC;
END;
$$;