-- =============================================================================
-- Observatorium Orion - Arnutovce (Faza 9: Magazin v Supabase)
-- Migracia 009: Bezpecna nedestruktivna schema a RLS pre public.magazine_articles
--
-- Bezpecnostne zasady:
--   - Ziadne DROP TABLE, TRUNCATE ani mazanie existujucich zaznamov.
--   - Idempotentne: mozne opakovane spustit na existujucej tabulke aj na cistej DB.
--   - RLS je povinne zapnute; anon/authenticated nemaju pravo zapisu ani citania
--     nepublikovanych, neschvalenych alebo archivovanych clankov.
--   - Backend pristupuje cez serverovy secret/service-role kluc mimo prehliadac.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.magazine_articles (
  id text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  category_id text NOT NULL DEFAULT 'astronomicke-novinky',
  hero_image text NOT NULL DEFAULT '',
  hero_alt text NOT NULL DEFAULT '',
  intro text NOT NULL DEFAULT '',
  published_at text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  updated_at timestamptz NOT NULL DEFAULT pg_catalog.now(),
  scheduled_publish_at text,
  author text NOT NULL DEFAULT 'Observatórium Orion',
  read_time_minutes integer,
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  multimedia jsonb NOT NULL DEFAULT '[]'::jsonb,
  manual_tags jsonb NOT NULL DEFAULT '[]'::jsonb,
  astronomical_objects jsonb NOT NULL DEFAULT '[]'::jsonb,
  source_organizations jsonb NOT NULL DEFAULT '[]'::jsonb,
  verification_level text NOT NULL DEFAULT 'Pozorovanie a prax',
  verification_summary text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Čaká na schválenie',
  archived boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  card_variant text NOT NULL DEFAULT 'medium',
  generated_by_ai boolean NOT NULL DEFAULT false,
  approved_by_admin boolean NOT NULL DEFAULT false,
  admin_sources_for_review jsonb NOT NULL DEFAULT '[]'::jsonb,
  linked_event_slugs jsonb NOT NULL DEFAULT '[]'::jsonb,
  seo jsonb NOT NULL DEFAULT '{}'::jsonb
);

-- Doplnenie chybajucich stlpcov na existujucej tabulke bez straty dat
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS slug text;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS title text;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS category_id text DEFAULT 'astronomicke-novinky';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS hero_image text DEFAULT '';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS hero_alt text DEFAULT '';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS intro text DEFAULT '';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS published_at text DEFAULT '';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT pg_catalog.now();
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT pg_catalog.now();
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS scheduled_publish_at text;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS author text DEFAULT 'Observatórium Orion';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS read_time_minutes integer;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS sections jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS multimedia jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS manual_tags jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS astronomical_objects jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS source_organizations jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS verification_level text DEFAULT 'Pozorovanie a prax';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS verification_summary text DEFAULT '';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS status text DEFAULT 'Čaká na schválenie';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS archived boolean DEFAULT false;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS is_featured boolean DEFAULT false;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS card_variant text DEFAULT 'medium';
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS generated_by_ai boolean DEFAULT false;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS approved_by_admin boolean DEFAULT false;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS admin_sources_for_review jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS linked_event_slugs jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.magazine_articles ADD COLUMN IF NOT EXISTS seo jsonb DEFAULT '{}'::jsonb;

CREATE UNIQUE INDEX IF NOT EXISTS idx_magazine_articles_slug_unique
  ON public.magazine_articles (slug);
CREATE INDEX IF NOT EXISTS idx_magazine_articles_public_status
  ON public.magazine_articles (status, archived, approved_by_admin, published_at DESC);

-- Bezpecny trigger na aktualizaciu updated_at
CREATE OR REPLACE FUNCTION public.touch_magazine_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_magazine_articles_updated ON public.magazine_articles;
CREATE TRIGGER trg_magazine_articles_updated
  BEFORE UPDATE ON public.magazine_articles
  FOR EACH ROW EXECUTE FUNCTION public.touch_magazine_updated_at();

-- Zapnutie RLS a princip najmensich privilegii
ALTER TABLE public.magazine_articles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.magazine_articles FROM PUBLIC, anon, authenticated;

-- Ak by bola niekedy udelena rola citania, RLS povoli iba schvalene, publikovane a nearchivovane clanky.
DROP POLICY IF EXISTS "magazine_public_read_only" ON public.magazine_articles;
CREATE POLICY "magazine_public_read_only"
  ON public.magazine_articles
  FOR SELECT
  TO anon, authenticated
  USING (
    status = 'Publikované'
    AND COALESCE(archived, false) = false
    AND approved_by_admin = true
  );
