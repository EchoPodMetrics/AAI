-- Create one-time products table
CREATE TABLE IF NOT EXISTS public.one_time_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  price_cents INT NOT NULL,
  currency TEXT DEFAULT 'AUD',
  paypal_product_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create user purchases table
CREATE TABLE IF NOT EXISTS public.user_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_slug TEXT NOT NULL,
  paypal_order_id TEXT,
  paypal_capture_id TEXT,
  status TEXT DEFAULT 'completed',
  amount_paid_cents INT,
  currency TEXT DEFAULT 'AUD',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.one_time_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_purchases ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view active products" 
ON public.one_time_products FOR SELECT 
USING (true);

CREATE POLICY "Users can view their own purchases" 
ON public.user_purchases FOR SELECT 
USING (auth.uid() = user_id);

-- Insert AI Profile Creation product
INSERT INTO public.one_time_products (slug, name, price_cents, currency)
VALUES ('ai_profile_creation', 'AI Profile Creation', 1000, 'AUD')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  price_cents = EXCLUDED.price_cents,
  currency = EXCLUDED.currency;