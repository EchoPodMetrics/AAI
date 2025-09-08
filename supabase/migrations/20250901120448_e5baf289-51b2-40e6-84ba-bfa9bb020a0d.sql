-- Create comprehensive content management system
CREATE TABLE public.content_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  schema JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type_id UUID NOT NULL REFERENCES public.content_types(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  author_id UUID REFERENCES auth.users(id),
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT valid_status CHECK (status IN ('draft', 'published', 'archived', 'scheduled'))
);

CREATE TABLE public.content_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_item_id UUID NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  title TEXT NOT NULL,
  content JSONB NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  announcement_type TEXT NOT NULL DEFAULT 'info',
  target_audience TEXT NOT NULL DEFAULT 'all',
  priority INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  start_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  end_date TIMESTAMPTZ,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT valid_type CHECK (announcement_type IN ('info', 'warning', 'success', 'error', 'maintenance')),
  CONSTRAINT valid_audience CHECK (target_audience IN ('all', 'premium', 'basic', 'trial'))
);

CREATE TABLE public.user_announcement_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  announcement_id UUID NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
  is_read BOOLEAN NOT NULL DEFAULT false,
  is_dismissed BOOLEAN NOT NULL DEFAULT false,
  read_at TIMESTAMPTZ,
  dismissed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  UNIQUE(user_id, announcement_id)
);

-- Enable RLS
ALTER TABLE public.content_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_announcement_status ENABLE ROW LEVEL SECURITY;

-- RLS Policies for content_types (public read)
CREATE POLICY "Anyone can view active content types" ON public.content_types
  FOR SELECT USING (is_active = true);

-- RLS Policies for content_items (public read for published)
CREATE POLICY "Anyone can view published content" ON public.content_items
  FOR SELECT USING (status = 'published');

-- RLS Policies for announcements (users see relevant announcements)
CREATE POLICY "Users can view active announcements" ON public.announcements
  FOR SELECT USING (
    is_active = true 
    AND (start_date <= now())
    AND (end_date IS NULL OR end_date >= now())
    AND (target_audience = 'all' OR 
         (target_audience = 'premium' AND EXISTS(
           SELECT 1 FROM subscribers WHERE user_id = auth.uid() AND subscribed = true
         )))
  );

-- RLS Policies for user announcement status
CREATE POLICY "Users can manage their own announcement status" ON public.user_announcement_status
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_content_items_status ON public.content_items(status);
CREATE INDEX idx_content_items_slug ON public.content_items(slug);
CREATE INDEX idx_content_items_type ON public.content_items(content_type_id);
CREATE INDEX idx_announcements_active ON public.announcements(is_active, start_date, end_date);
CREATE INDEX idx_user_announcement_status_user ON public.user_announcement_status(user_id);

-- Create updated_at triggers
CREATE TRIGGER update_content_types_updated_at
  BEFORE UPDATE ON public.content_types
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_content_items_updated_at
  BEFORE UPDATE ON public.content_items
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default content types
INSERT INTO public.content_types (name, description, schema) VALUES
('page', 'Static pages like About Us, FAQ', '{"title": "string", "content": "string", "meta_description": "string"}'),
('blog_post', 'Blog articles and updates', '{"title": "string", "content": "string", "excerpt": "string", "featured_image": "string"}'),
('feature_announcement', 'New feature announcements', '{"title": "string", "description": "string", "release_date": "date", "features": "array"}'),
('help_article', 'Help documentation', '{"title": "string", "content": "string", "category": "string", "difficulty": "string"}'),
('landing_page', 'Dynamic landing page content', '{"hero_title": "string", "hero_subtitle": "string", "cta_text": "string", "features": "array"}');