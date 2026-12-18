-- =============================================================================
-- Observatorium Orion - Arnutovce (Doplnenie AI obrazkov a licencii)
-- Migracia 011: Bezpecne pridanie volitelnych JSONB stlpcov pre metadáta
--               titulneho obrazka, galerie a vysledku vyhladavania obrazkov.
--
-- Bezpecnostne zasady:
--   - Ziadne DROP TABLE, TRUNCATE, DELETE ani prepis existujucich clankov.
--   - Plne idempotentne pre opakovane spustenie.
-- =============================================================================

ALTER TABLE public.magazine_articles
  ADD COLUMN IF NOT EXISTS hero_image_meta jsonb;

ALTER TABLE public.magazine_articles
  ADD COLUMN IF NOT EXISTS gallery_images jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.magazine_articles
  ADD COLUMN IF NOT EXISTS image_search_status jsonb;
