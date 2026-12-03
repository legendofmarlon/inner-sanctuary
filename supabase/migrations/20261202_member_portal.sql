-- Inner Sanctuary Member Portal Migration (Profiles, Gathering RSVPs, Donations)
-- Apply in Supabase SQL Editor: https://supabase.com/dashboard/project/xleadnehhbzjltykhtsn/sql

CREATE TABLE IF NOT EXISTS public.member_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 80),
  anchor_word text NOT NULL DEFAULT 'PRESENCE' CHECK (char_length(anchor_word) <= 32),
  element text NOT NULL DEFAULT 'fire' CHECK (element IN ('fire', 'water', 'earth', 'air', 'ether')),
  bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 220),
  is_public boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.member_profiles
  ADD COLUMN IF NOT EXISTS bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 220);
ALTER TABLE public.member_profiles
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false;

ALTER TABLE public.member_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members view own profile" ON public.member_profiles;
CREATE POLICY "Members view own profile" ON public.member_profiles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public read opted-in member profiles" ON public.member_profiles;
CREATE POLICY "Public read opted-in member profiles" ON public.member_profiles
  FOR SELECT TO anon, authenticated USING (is_public = true);

DROP POLICY IF EXISTS "Members insert own profile" ON public.member_profiles;
CREATE POLICY "Members insert own profile" ON public.member_profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members update own profile" ON public.member_profiles;
CREATE POLICY "Members update own profile" ON public.member_profiles
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.member_rsvps (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  event_id text NOT NULL DEFAULT 'dec-10-unplugged-playground' CHECK (char_length(event_id) <= 80),
  event_title text NOT NULL CHECK (char_length(TRIM(event_title)) >= 1 AND char_length(event_title) <= 140),
  event_date text NOT NULL DEFAULT 'Thu, Dec 10 • 6:00 PM PST' CHECK (char_length(event_date) <= 80),
  seats integer NOT NULL DEFAULT 1 CHECK (seats >= 1 AND seats <= 10),
  status text NOT NULL DEFAULT 'going' CHECK (status IN ('going', 'cancelled')),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 240),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS member_rsvps_user_id_idx ON public.member_rsvps (user_id, created_at DESC);
ALTER TABLE public.member_rsvps ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members manage own rsvps select" ON public.member_rsvps;
CREATE POLICY "Members manage own rsvps select" ON public.member_rsvps
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members manage own rsvps insert" ON public.member_rsvps;
CREATE POLICY "Members manage own rsvps insert" ON public.member_rsvps
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members manage own rsvps update" ON public.member_rsvps;
CREATE POLICY "Members manage own rsvps update" ON public.member_rsvps
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members manage own rsvps delete" ON public.member_rsvps;
CREATE POLICY "Members manage own rsvps delete" ON public.member_rsvps
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.member_donations (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  amount_usd numeric(10,2) NOT NULL CHECK (amount_usd > 0 AND amount_usd <= 1000000),
  frequency text NOT NULL DEFAULT 'once' CHECK (frequency IN ('once', 'monthly')),
  campaign text NOT NULL DEFAULT '$1 Community Seed' CHECK (char_length(campaign) <= 100),
  donated_at date NOT NULL DEFAULT CURRENT_DATE,
  note text NOT NULL DEFAULT '' CHECK (char_length(note) <= 240),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS member_donations_user_id_idx ON public.member_donations (user_id, donated_at DESC, created_at DESC);
ALTER TABLE public.member_donations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members manage own donations select" ON public.member_donations;
CREATE POLICY "Members manage own donations select" ON public.member_donations
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members manage own donations insert" ON public.member_donations;
CREATE POLICY "Members manage own donations insert" ON public.member_donations
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members manage own donations delete" ON public.member_donations;
CREATE POLICY "Members manage own donations delete" ON public.member_donations
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Social Community Threads (Comments & Saved Bookmarks)
CREATE TABLE IF NOT EXISTS public.clubhouse_post_comments (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  post_id bigint NOT NULL REFERENCES public.clubhouse_gratitude_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NOT NULL CHECK (char_length(TRIM(author_name)) >= 1 AND char_length(author_name) <= 60),
  anchor_word text NOT NULL DEFAULT '' CHECK (char_length(anchor_word) <= 32),
  element text NOT NULL DEFAULT 'fire' CHECK (element IN ('fire', 'water', 'earth', 'air', 'ether')),
  body text NOT NULL CHECK (char_length(TRIM(body)) >= 1 AND char_length(body) <= 280),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS clubhouse_post_comments_post_idx
  ON public.clubhouse_post_comments (post_id, created_at ASC);
ALTER TABLE public.clubhouse_post_comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read post comments" ON public.clubhouse_post_comments;
CREATE POLICY "Public read post comments" ON public.clubhouse_post_comments
  FOR SELECT TO anon, authenticated USING (post_id > 0);

DROP POLICY IF EXISTS "Members insert own comments" ON public.clubhouse_post_comments;
CREATE POLICY "Members insert own comments" ON public.clubhouse_post_comments
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members delete own comments" ON public.clubhouse_post_comments;
CREATE POLICY "Members delete own comments" ON public.clubhouse_post_comments
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.member_bookmarks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id bigint NOT NULL REFERENCES public.clubhouse_gratitude_posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, post_id)
);

CREATE INDEX IF NOT EXISTS member_bookmarks_user_idx
  ON public.member_bookmarks (user_id, created_at DESC);
ALTER TABLE public.member_bookmarks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Members view own bookmarks" ON public.member_bookmarks;
CREATE POLICY "Members view own bookmarks" ON public.member_bookmarks
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members insert own bookmarks" ON public.member_bookmarks;
CREATE POLICY "Members insert own bookmarks" ON public.member_bookmarks
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Members delete own bookmarks" ON public.member_bookmarks;
CREATE POLICY "Members delete own bookmarks" ON public.member_bookmarks
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

REVOKE ALL ON public.member_profiles, public.member_rsvps, public.member_donations, public.clubhouse_post_comments, public.member_bookmarks FROM anon;
GRANT SELECT ON public.member_profiles, public.clubhouse_post_comments TO anon;
GRANT SELECT, INSERT, UPDATE ON public.member_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_rsvps TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.member_donations TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.clubhouse_post_comments, public.member_bookmarks TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.member_rsvps_id_seq, public.member_donations_id_seq, public.clubhouse_post_comments_id_seq, public.member_bookmarks_id_seq TO authenticated;
