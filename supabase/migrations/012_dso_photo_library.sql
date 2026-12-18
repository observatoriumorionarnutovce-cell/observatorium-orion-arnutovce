-- =============================================================================
-- Observatorium Orion - Arnutovce (Fotograficka kniznica DSO TOP 150+)
-- Migracia 012: Bezpecna nedestruktivna schema, RLS a Storage bucket pre DSO
--
-- Bezpecnostne zasady:
--   - Ziadne DROP TABLE, TRUNCATE ani mazanie existujucich zaznamov.
--   - Plne idempotentne: bezpecne pre opakovane spustenie na novej aj existujucej DB.
--   - Staged aktivacia: public_library_enabled = false a is_published = false
--     predvolene chrania verejnych navstevnikov pred rozpracovanou kniznicou.
--   - RLS je povinne zapnute; anon/authenticated nemaju pravo zapisu do DB ani Storage.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.dso_library_settings (
  id text PRIMARY KEY DEFAULT 'global',
  public_library_enabled boolean NOT NULL DEFAULT false,
  stage_label text NOT NULL DEFAULT 'Etapa 1: TOP 150 DSO',
  last_sync_at timestamptz,
  last_sync_summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

ALTER TABLE public.dso_library_settings
  ADD COLUMN IF NOT EXISTS public_library_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.dso_library_settings
  ADD COLUMN IF NOT EXISTS stage_label text NOT NULL DEFAULT 'Etapa 1: TOP 150 DSO';
ALTER TABLE public.dso_library_settings
  ADD COLUMN IF NOT EXISTS last_sync_at timestamptz;
ALTER TABLE public.dso_library_settings
  ADD COLUMN IF NOT EXISTS last_sync_summary jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.dso_library_settings
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT pg_catalog.now();

INSERT INTO public.dso_library_settings (id, public_library_enabled, stage_label)
VALUES ('global', false, 'Etapa 1: TOP 150 DSO')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.dso_photo_library (
  id text PRIMARY KEY,
  encyclopedia_id text UNIQUE NOT NULL,
  name text NOT NULL,
  name_en text NOT NULL DEFAULT '',
  catalog_designations jsonb NOT NULL DEFAULT '[]'::jsonb,
  object_type text NOT NULL DEFAULT 'DSO',
  category text NOT NULL DEFAULT 'galaxie',
  rank_order integer NOT NULL DEFAULT 999,
  is_top150 boolean NOT NULL DEFAULT false,
  ra_deg double precision NOT NULL,
  dec_deg double precision NOT NULL,
  angular_size_arcmin double precision NOT NULL,
  minor_size_arcmin double precision,
  orientation_deg double precision NOT NULL DEFAULT 0,
  wcs_calibration jsonb NOT NULL DEFAULT '{}'::jsonb,
  storage_bucket text NOT NULL DEFAULT 'dso-photos',
  storage_path text NOT NULL DEFAULT '',
  public_url text NOT NULL DEFAULT '',
  width integer,
  height integer,
  format text,
  file_size_bytes integer,
  sha256 text,
  source text NOT NULL DEFAULT '',
  author text NOT NULL DEFAULT '',
  license text NOT NULL DEFAULT '',
  license_url text,
  original_url text NOT NULL DEFAULT '',
  source_page_url text,
  fetched_at timestamptz,
  verification_status text NOT NULL DEFAULT 'pending',
  availability_status text NOT NULL DEFAULT 'pending',
  is_published boolean NOT NULL DEFAULT false,
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now()
);

-- Nedestruktivne doplnenie stlpcov na existujucej tabulke
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS encyclopedia_id text;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS name text DEFAULT '';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS name_en text NOT NULL DEFAULT '';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS catalog_designations jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS object_type text NOT NULL DEFAULT 'DSO';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'galaxie';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS rank_order integer NOT NULL DEFAULT 999;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS is_top150 boolean NOT NULL DEFAULT false;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS ra_deg double precision DEFAULT 0;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS dec_deg double precision DEFAULT 0;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS angular_size_arcmin double precision DEFAULT 10;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS minor_size_arcmin double precision;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS orientation_deg double precision NOT NULL DEFAULT 0;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS wcs_calibration jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS storage_bucket text NOT NULL DEFAULT 'dso-photos';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS storage_path text NOT NULL DEFAULT '';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS public_url text NOT NULL DEFAULT '';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS width integer;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS height integer;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS format text;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS file_size_bytes integer;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS sha256 text;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT '';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS author text NOT NULL DEFAULT '';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS license text NOT NULL DEFAULT '';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS license_url text;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS original_url text NOT NULL DEFAULT '';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS source_page_url text;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS fetched_at timestamptz;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS availability_status text NOT NULL DEFAULT 'pending';
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT false;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS failure_reason text;
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT pg_catalog.now();
ALTER TABLE public.dso_photo_library ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT pg_catalog.now();

CREATE UNIQUE INDEX IF NOT EXISTS idx_dso_photo_library_encyclopedia_unique
  ON public.dso_photo_library (encyclopedia_id);
CREATE INDEX IF NOT EXISTS idx_dso_photo_library_top150_rank
  ON public.dso_photo_library (is_top150, rank_order ASC);
CREATE INDEX IF NOT EXISTS idx_dso_photo_library_status
  ON public.dso_photo_library (verification_status, availability_status, is_published);
CREATE INDEX IF NOT EXISTS idx_dso_photo_library_sha256
  ON public.dso_photo_library (sha256)
  WHERE sha256 IS NOT NULL;

-- Bezpecny trigger na aktualizaciu updated_at
CREATE OR REPLACE FUNCTION public.touch_dso_library_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_dso_photo_library_updated ON public.dso_photo_library;
CREATE TRIGGER trg_dso_photo_library_updated
  BEFORE UPDATE ON public.dso_photo_library
  FOR EACH ROW EXECUTE FUNCTION public.touch_dso_library_updated_at();

DROP TRIGGER IF EXISTS trg_dso_library_settings_updated ON public.dso_library_settings;
CREATE TRIGGER trg_dso_library_settings_updated
  BEFORE UPDATE ON public.dso_library_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_dso_library_updated_at();

-- Row Level Security (RLS) a princip najmensich privilegii
ALTER TABLE public.dso_library_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dso_photo_library ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.dso_library_settings FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.dso_photo_library FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.dso_library_settings TO anon, authenticated;
GRANT SELECT ON public.dso_photo_library TO anon, authenticated;

DROP POLICY IF EXISTS "dso_settings_public_read" ON public.dso_library_settings;
CREATE POLICY "dso_settings_public_read"
  ON public.dso_library_settings
  FOR SELECT
  TO anon, authenticated
  USING (id = 'global');

DROP POLICY IF EXISTS "dso_photo_library_public_read" ON public.dso_photo_library;
CREATE POLICY "dso_photo_library_public_read"
  ON public.dso_photo_library
  FOR SELECT
  TO anon, authenticated
  USING (
    is_published = true
    AND verification_status = 'approved'
    AND availability_status = 'available'
    AND EXISTS (
      SELECT 1
      FROM public.dso_library_settings s
      WHERE s.id = 'global' AND s.public_library_enabled = true
    )
  );

-- =============================================================================
-- Supabase Storage bucket `dso-photos` je sukromny.
-- Citanie fotografii zabezpecuje server pomocou casovo obmedzenych signed URL.
-- Zapis je vyhradne serverovy (secret/service_role kluc nikdy nie je v prehliadaci).
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'dso-photos',
  'dso-photos',
  false,
  15728640,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Odstranenie zastaranych verejnych URL z metadat; zaznamy a fotografie sa nemazu.
UPDATE public.dso_photo_library SET public_url = '' WHERE public_url IS DISTINCT FROM '';

-- Odstranenie starej politiky verejneho citania. Súkromny bucket poskytuje
-- pristup iba cez casovo obmedzene odkazy vytvorene serverovym service role.
DROP POLICY IF EXISTS "dso_photos_storage_public_read" ON storage.objects;
