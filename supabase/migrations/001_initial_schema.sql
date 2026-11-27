-- ============================================================================
-- FOREVER MOMENTS — SUPABASE POSTGRESQL SCHEMA & ROW-LEVEL SECURITY
-- Free-tier optimized digital gifting & interactive memories database
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Core Gifts Table
CREATE TABLE IF NOT EXISTS public.gifts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  share_code TEXT NOT NULL UNIQUE CHECK (char_length(share_code) BETWEEN 8 AND 32),
  occasion TEXT NOT NULL,
  recipient_name TEXT NOT NULL CHECK (char_length(recipient_name) <= 120),
  sender_name TEXT NOT NULL CHECK (char_length(sender_name) <= 120),
  payload JSONB NOT NULL,
  has_password BOOLEAN NOT NULL DEFAULT FALSE,
  password_hash TEXT,
  scheduled_unlock_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '90 days'),
  view_count INTEGER NOT NULL DEFAULT 0,
  is_reported BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gifts_share_code ON public.gifts (share_code);
CREATE INDEX IF NOT EXISTS idx_gifts_occasion ON public.gifts (occasion);
CREATE INDEX IF NOT EXISTS idx_gifts_expires_at ON public.gifts (expires_at);

-- 2. Normalized Photos Table (links to Supabase Storage)
CREATE TABLE IF NOT EXISTS public.gift_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_id UUID NOT NULL REFERENCES public.gifts(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  caption TEXT DEFAULT '',
  sort_order SMALLINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gift_photos_gift_id ON public.gift_photos (gift_id);

-- 3. Milestones Table (Anniversaries, Travel Journals)
CREATE TABLE IF NOT EXISTS public.gift_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_id UUID NOT NULL REFERENCES public.gifts(id) ON DELETE CASCADE,
  milestone_date TEXT,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  sort_order SMALLINT NOT NULL DEFAULT 0
);

-- 4. Custom Messages / Balloons / Appreciation Notes
CREATE TABLE IF NOT EXISTS public.gift_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_id UUID NOT NULL REFERENCES public.gifts(id) ON DELETE CASCADE,
  category TEXT NOT NULL DEFAULT 'note',
  body TEXT NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0
);

-- 5. Promises & Friendship Rules
CREATE TABLE IF NOT EXISTS public.gift_promises (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_id UUID NOT NULL REFERENCES public.gifts(id) ON DELETE CASCADE,
  promise_text TEXT NOT NULL,
  is_fulfilled BOOLEAN NOT NULL DEFAULT FALSE
);

-- 6. Wedding RSVPs
CREATE TABLE IF NOT EXISTS public.gift_rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gift_id UUID NOT NULL REFERENCES public.gifts(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL CHECK (char_length(guest_name) <= 100),
  attending TEXT NOT NULL CHECK (attending IN ('yes', 'no', 'maybe')),
  guests_count SMALLINT NOT NULL DEFAULT 1 CHECK (guests_count BETWEEN 1 AND 12),
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_gift_rsvps_gift_id ON public.gift_rsvps (gift_id);

-- 7. Expandable Music Catalog
CREATE TABLE IF NOT EXISTS public.music_catalog (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('Hindi', 'English')),
  occasion_tags TEXT[] NOT NULL DEFAULT '{}',
  mood_tags TEXT[] NOT NULL DEFAULT '{}',
  audio_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Analytics Events (Privacy-friendly, no PII stored)
CREATE TABLE IF NOT EXISTS public.gift_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  share_code TEXT NOT NULL,
  event_type TEXT NOT NULL,
  meta JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Admin Users Registry (Linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.increment_gift_view(p_share_code TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.gifts
  SET view_count = view_count + 1
  WHERE share_code = p_share_code AND expires_at > now();
END;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.gifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_promises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.music_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Gifts: Anyone can publish a non-admin gift; non-password gifts readable by share_code; admins have full control.
CREATE POLICY "Allow anonymous gift creation" ON public.gifts
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow reading active non-password gifts" ON public.gifts
  FOR SELECT USING (
    (expires_at > now() AND has_password = FALSE) OR public.is_admin()
  );

CREATE POLICY "Allow reporting or admin update" ON public.gifts
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Allow admin delete gifts" ON public.gifts
  FOR DELETE USING (public.is_admin());

-- Wedding RSVPs: Guests can submit RSVPs; admins can view all
CREATE POLICY "Allow guest RSVP insert" ON public.gift_rsvps
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow admin RSVP select" ON public.gift_rsvps
  FOR SELECT USING (public.is_admin());

-- Music catalog: Public read active tracks; admin write
CREATE POLICY "Allow public read active music" ON public.music_catalog
  FOR SELECT USING (is_active = TRUE OR public.is_admin());

CREATE POLICY "Allow admin manage music" ON public.music_catalog
  FOR ALL USING (public.is_admin());

-- Analytics: Insert only, admin read
CREATE POLICY "Allow insert analytics" ON public.gift_analytics
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow admin read analytics" ON public.gift_analytics
  FOR SELECT USING (public.is_admin());

-- Admin Users: Only admins can read
CREATE POLICY "Admins read self" ON public.admin_users
  FOR SELECT USING (auth.uid() = user_id);

-- ============================================================================
-- SUPABASE STORAGE BUCKET (`gift-photos`)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'gift-photos',
  'gift-photos',
  TRUE,
  4194304,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read gift photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'gift-photos');

CREATE POLICY "Anon upload gift photos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'gift-photos');

CREATE POLICY "Admin delete gift photos" ON storage.objects
  FOR DELETE USING (bucket_id = 'gift-photos' AND public.is_admin());
