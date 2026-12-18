-- =============================================================================
-- Observatorium Orion - Arnutovce (Etapa 5: Orion Observatory Network)
-- Migracia 001: Databazova schema, obmedzenia, indexy a bezpecnostne triggery
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Pouzivatelske profily pozorovateľov (ZIADNE citlive PII/e-mail v tejto tabulke!)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  handle text UNIQUE NOT NULL
    CHECK (handle ~ '^[a-zA-Z0-9._-]{3,32}$'),
  display_name text NOT NULL
    CHECK (char_length(btrim(display_name)) BETWEEN 2 AND 60),
  bio text NOT NULL DEFAULT ''
    CHECK (char_length(bio) <= 500),
  avatar_url text
    CHECK (avatar_url IS NULL OR avatar_url ~ '^https://'),
  role text NOT NULL DEFAULT 'member'
    CHECK (role IN ('member', 'moderator', 'admin')),
  is_public boolean NOT NULL DEFAULT false,
  equipment_summary text NOT NULL DEFAULT ''
    CHECK (char_length(equipment_summary) <= 200),
  preferred_units text NOT NULL DEFAULT 'metric'
    CHECK (preferred_units IN ('metric', 'imperial')),
  cloud_sync_enabled boolean NOT NULL DEFAULT false,
  cloud_sync_consent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_public ON public.profiles (is_public) WHERE is_public = true;
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles (role);

-- 2a. Verejna mapa pozorovacich lokalit (vyhradne zaokruhlene suradnice ~1.1 km, opt-in)
CREATE TABLE IF NOT EXISTS public.observing_sites_public (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 80),
  region_label text NOT NULL CHECK (char_length(btrim(region_label)) BETWEEN 2 AND 80),
  approx_lat numeric(6, 2) NOT NULL CHECK (approx_lat BETWEEN -90 AND 90),
  approx_lon numeric(7, 2) NOT NULL CHECK (approx_lon BETWEEN -180 AND 180),
  bortle_class smallint CHECK (bortle_class BETWEEN 1 AND 9),
  horizon_notes text NOT NULL DEFAULT '' CHECK (char_length(horizon_notes) <= 240),
  is_visible boolean NOT NULL DEFAULT false,
  moderation_status text NOT NULL DEFAULT 'approved'
    CHECK (moderation_status IN ('approved', 'flagged', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sites_public_visible
  ON public.observing_sites_public (is_visible, moderation_status)
  WHERE is_visible = true AND moderation_status = 'approved';
CREATE INDEX IF NOT EXISTS idx_sites_public_owner ON public.observing_sites_public (owner_id);

-- 2b. Sukromne presne suradnice lokalit (oddelena tabulka, nikdy nepristupna verejnosti)
CREATE TABLE IF NOT EXISTS public.observing_sites_private (
  site_id uuid PRIMARY KEY REFERENCES public.observing_sites_public(id) ON DELETE CASCADE,
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  exact_lat numeric(9, 6) NOT NULL CHECK (exact_lat BETWEEN -90 AND 90),
  exact_lon numeric(10, 6) NOT NULL CHECK (exact_lon BETWEEN -180 AND 180),
  private_notes text NOT NULL DEFAULT '' CHECK (char_length(private_notes) <= 500),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sites_private_owner ON public.observing_sites_private (owner_id);

-- 3. Zdielana komunitna galeria (technicky oddelene sukromne/verejne buckety, bez EXIF/GPS)
CREATE TABLE IF NOT EXISTS public.gallery_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 120),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1500),
  linked_article_id text,
  observed_at date NOT NULL CHECK (observed_at <= CURRENT_DATE + 1),
  equipment text NOT NULL DEFAULT '' CHECK (char_length(equipment) <= 200),
  storage_bucket text NOT NULL CHECK (storage_bucket IN ('community-public', 'community-private')),
  storage_path text NOT NULL CHECK (char_length(btrim(storage_path)) BETWEEN 5 AND 300),
  exif_stripped boolean NOT NULL DEFAULT true CHECK (exif_stripped = true),
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
  moderation_status text NOT NULL DEFAULT 'approved'
    CHECK (moderation_status IN ('approved', 'flagged', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Technicka vynutenost konzistencie: verejny prispevok musi byt vo verejnom buckete a naopak
  CHECK (
    (visibility = 'public' AND storage_bucket = 'community-public')
    OR (visibility = 'private' AND storage_bucket = 'community-private')
  )
);

CREATE INDEX IF NOT EXISTS idx_gallery_public_feed
  ON public.gallery_posts (created_at DESC)
  WHERE visibility = 'public' AND moderation_status = 'approved';
CREATE INDEX IF NOT EXISTS idx_gallery_author ON public.gallery_posts (author_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gallery_article ON public.gallery_posts (linked_article_id);

-- 4. Astronomicke vyzvy (napr. Messierov katalog) - progres odvodený od dennikovych zaznamov
CREATE TABLE IF NOT EXISTS public.challenge_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  challenge_key text NOT NULL CHECK (char_length(btrim(challenge_key)) BETWEEN 2 AND 64),
  linked_article_id text NOT NULL CHECK (char_length(btrim(linked_article_id)) BETWEEN 1 AND 80),
  journal_entry_ref text NOT NULL CHECK (char_length(btrim(journal_entry_ref)) BETWEEN 2 AND 120),
  observed_at date NOT NULL CHECK (observed_at <= CURRENT_DATE + 1),
  equipment_used text NOT NULL DEFAULT '' CHECK (char_length(equipment_used) <= 160),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, challenge_key)
);

CREATE INDEX IF NOT EXISTS idx_challenge_user ON public.challenge_progress (user_id, observed_at DESC);

-- 5. Spolocny verejny kalendar pozorovaní a udalosti (Europe/Bratislava)
CREATE TABLE IF NOT EXISTS public.community_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 3 AND 140),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1500),
  event_type text NOT NULL
    CHECK (event_type IN ('spolocne-pozorovanie', 'workshop', 'online-prenos', 'ukaz-komunity')),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz CHECK (ends_at IS NULL OR ends_at >= starts_at),
  timezone text NOT NULL DEFAULT 'Europe/Bratislava',
  approx_location text NOT NULL CHECK (char_length(btrim(approx_location)) BETWEEN 2 AND 120),
  visibility text NOT NULL DEFAULT 'public' CHECK (visibility IN ('private', 'public')),
  moderation_status text NOT NULL DEFAULT 'approved'
    CHECK (moderation_status IN ('approved', 'flagged', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_public_upcoming
  ON public.community_events (starts_at ASC)
  WHERE visibility = 'public' AND moderation_status = 'approved';

-- 6. Cloudova synchronizacia a zalohovanie sukromneho dennika & katalogu (predvolene sukromne)
CREATE TABLE IF NOT EXISTS public.cloud_journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_entry_id text NOT NULL CHECK (char_length(btrim(client_entry_id)) BETWEEN 1 AND 120),
  payload jsonb NOT NULL,
  catalog_statuses jsonb NOT NULL DEFAULT '{}'::jsonb,
  version integer NOT NULL DEFAULT 1 CHECK (version >= 1),
  client_updated_at timestamptz NOT NULL,
  server_updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, client_entry_id)
);

CREATE INDEX IF NOT EXISTS idx_cloud_journal_user
  ON public.cloud_journal_entries (user_id, server_updated_at DESC);

-- 7. Nahlasovanie nevhodneho obsahu (anti-spam unikatny aktivny report)
CREATE TABLE IF NOT EXISTS public.content_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type text NOT NULL CHECK (target_type IN ('gallery_post', 'community_event', 'observing_site', 'profile')),
  target_id uuid NOT NULL,
  reason text NOT NULL CHECK (reason IN ('spam', 'nepresne-suradnice', 'nevhodny-obsah', 'porusenie-autorskych-prav', 'ine')),
  details text NOT NULL DEFAULT '' CHECK (char_length(details) <= 800),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_reports_unique_open
  ON public.content_reports (reporter_id, target_type, target_id)
  WHERE status = 'open';
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.content_reports (status, created_at DESC);

-- 8. Obmedzenia uctov moderatormi / administratormi
CREATE TABLE IF NOT EXISTS public.user_restrictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  restriction_type text NOT NULL CHECK (restriction_type IN ('muted', 'posting_blocked', 'suspended')),
  reason text NOT NULL CHECK (char_length(btrim(reason)) BETWEEN 3 AND 400),
  expires_at timestamptz,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Nemenný auditny zaznam moderovania (append-only)
CREATE TABLE IF NOT EXISTS public.moderation_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  action text NOT NULL CHECK (char_length(btrim(action)) BETWEEN 2 AND 80),
  target_type text NOT NULL CHECK (target_type IN ('gallery_post', 'community_event', 'observing_site', 'profile', 'content_report', 'user_restriction')),
  target_id uuid NOT NULL,
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 600),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_created_at ON public.moderation_audit_log (created_at DESC);

-- =============================================================================
-- Bezpecnostne triggery
-- =============================================================================

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated ON public.profiles;
CREATE TRIGGER trg_profiles_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_sites_public_updated ON public.observing_sites_public;
CREATE TRIGGER trg_sites_public_updated
  BEFORE UPDATE ON public.observing_sites_public
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_gallery_updated ON public.gallery_posts;
CREATE TRIGGER trg_gallery_updated
  BEFORE UPDATE ON public.gallery_posts
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_events_updated ON public.community_events;
CREATE TRIGGER trg_events_updated
  BEFORE UPDATE ON public.community_events
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Zabrani akemukolvek klientovi (authenticated/anon) zmenit alebo eskalovat rolu!
CREATE OR REPLACE FUNCTION public.prevent_profile_role_escalation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jwt_role text := COALESCE(current_setting('request.jwt.claim.role', true), '');
BEGIN
  -- Povoli zmenu iba z trusted SQL/service prostredia (nie bezny JWT pouzivatel)
  IF jwt_role IN ('authenticated', 'anon') THEN
    IF TG_OP = 'INSERT' THEN
      NEW.role := 'member';
    ELSIF TG_OP = 'UPDATE' AND NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'Pouzivatelsku rolu nie je mozne zmenit z klientskej relacie.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_role_guard ON public.profiles;
CREATE TRIGGER trg_profiles_role_guard
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_profile_role_escalation();

-- Vzdy zaokruhli verejne suradnice lokalit na 2 desatinne miesta (~1.1 km)
CREATE OR REPLACE FUNCTION public.round_public_site_coordinates()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.approx_lat := round(NEW.approx_lat::numeric, 2);
  NEW.approx_lon := round(NEW.approx_lon::numeric, 2);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_round_public_site_coords ON public.observing_sites_public;
CREATE TRIGGER trg_round_public_site_coords
  BEFORE INSERT OR UPDATE ON public.observing_sites_public
  FOR EACH ROW EXECUTE FUNCTION public.round_public_site_coordinates();

-- Automaticke vytvorenie minimalneho sukromneho profilu po registracii cez Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_handle text;
BEGIN
  base_handle := regexp_replace(
    COALESCE(NEW.raw_user_meta_data->>'handle', 'pozorovatel_' || substr(NEW.id::text, 1, 8)),
    '[^a-zA-Z0-9._-]',
    '_',
    'g'
  );
  IF char_length(base_handle) < 3 THEN
    base_handle := 'pozorovatel_' || substr(NEW.id::text, 1, 8);
  END IF;

  INSERT INTO public.profiles (id, handle, display_name, role, is_public, cloud_sync_enabled)
  VALUES (
    NEW.id,
    left(base_handle, 24) || '_' || substr(replace(NEW.id::text, '-', ''), 1, 6),
    COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'display_name'), ''), 'Novy pozorovatel'),
    'member',
    false,
    false
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
