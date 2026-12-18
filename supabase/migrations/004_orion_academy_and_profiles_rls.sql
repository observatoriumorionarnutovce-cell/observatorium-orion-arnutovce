-- =============================================================================
-- Observatorium Orion - Arnutovce (Finálne zabezpečenie Orion ID + Supabase)
-- Migracia 004:
--   1. Neexponovana schema `private` a funkcia `private.is_profile_public(text)`
--   2. Bezpecny verejny katalog `public.public_profiles_catalog`
--   3. Tabulka `public.academy_progress` s RLS a ochranou najlepsieho skore
--   4. Sukromny Storage bucket `profile-avatars` s prísnymi RLS politikami
--
-- Bezpecne, nedestruktivne, opakovane spustitelne (idempotentne).
-- Zachovava existujuci trigger `on_orion_auth_user_created` a funkciu
-- `private.handle_new_orion_user()`. Nikdy neodstranuje existujuce data.
-- =============================================================================

-- 0. Neexponovana schema `private` (nie je vystavena cez PostgREST Data API)
CREATE SCHEMA IF NOT EXISTS private;
-- Zrušenie všetkých zdedených aj priamych práv; následne sa udelí iba USAGE.
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
-- Storage RLS potrebuje USAGE na schemu private pri vyhodnoteni politiky v mene anon/authenticated
GRANT USAGE ON SCHEMA private TO anon, authenticated;

-- Odstranenie predchadzajucej verejnej funkcie z public (ak existovala)
DROP POLICY IF EXISTS "storage_avatars_read" ON storage.objects;
DROP FUNCTION IF EXISTS public.is_profile_public(text);

-- 1. Existujuca tabulka public.profiles: bezpecne doplnenie stlpcov (ak chybaju)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS equipment text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS preferred_units text NOT NULL DEFAULT 'metric';

-- Zapnutie RLS na public.profiles (ochrana sukromnych profilov a prevencia IDOR)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- PRINCIP NAJMENSICH PRIVILEGII:
-- Rola anon NESMIE mat priamy SELECT ani zapis na tabulku public.profiles!
GRANT USAGE ON SCHEMA public TO anon, authenticated;
REVOKE ALL ON public.profiles FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
REVOKE UPDATE (role) ON public.profiles FROM PUBLIC, anon, authenticated;

-- Odstranenie starsich politík s rovnakym zamerom, aby sa nevytvarali
-- duplicitne permissive politiky (PostgreSQL ich kombinuje logickym OR).
DROP POLICY IF EXISTS "profiles_select_public_or_own" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own or public profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can create own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Vlastnicke politiky pre prihlaseneho pouzivatela (authenticated)
DROP POLICY IF EXISTS "profiles_select_own_authenticated" ON public.profiles;
-- Priamy prístup k profiles povoľuje iba vlastný riadok.
-- Verejné profily sa čítajú cez public_profiles_catalog, ktorý vystavuje iba vybrané stĺpce.
CREATE POLICY "profiles_select_own_authenticated"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own_authenticated" ON public.profiles;
CREATE POLICY "profiles_insert_own_authenticated"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own_authenticated" ON public.profiles;
CREATE POLICY "profiles_update_own_authenticated"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 2. Bezpecny verejny katalog profilov (iba explicitne povolene stlpce)
-- Zamerne bez security_invoker = true, aby anon nepotreboval SELECT na public.profiles.
-- security_barrier = true brani pushdownu nebezpecnych podmienok pred filtrom is_public.
CREATE OR REPLACE VIEW public.public_profiles_catalog
WITH (security_barrier = true) AS
SELECT
  p.id,
  p.handle,
  p.display_name,
  p.bio,
  p.equipment,
  p.preferred_units,
  p.avatar_url,
  p.is_public,
  p.created_at
FROM public.profiles p
WHERE p.is_public = true
  AND p.handle IS NOT NULL
  AND pg_catalog.btrim(p.handle) <> '';

REVOKE ALL ON public.public_profiles_catalog FROM PUBLIC;
GRANT SELECT ON public.public_profiles_catalog TO anon, authenticated;

-- 3. Neexponovana SECURITY DEFINER funkcia pre Storage RLS kontrolu viditelnosti profilu.
-- Vracia vyhradne boolean bez spristupnenia akychkolvek osobnych alebo internych udajov.
CREATE OR REPLACE FUNCTION private.is_profile_public(target_user_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT CASE
    WHEN target_user_id IS NULL
      OR target_user_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    THEN false
    ELSE EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = target_user_id::uuid
        AND p.is_public = true
    )
  END;
$$;

REVOKE ALL ON FUNCTION private.is_profile_public(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.is_profile_public(text) TO anon, authenticated;

-- 4. Orion Academy - Online ukladanie, synchronizacia a databazova ochrana pokroku
CREATE TABLE IF NOT EXISTS public.academy_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL CHECK (char_length(btrim(lesson_id)) BETWEEN 1 AND 64),
  is_completed boolean NOT NULL DEFAULT false,
  best_score integer NOT NULL DEFAULT 0 CHECK (best_score >= 0 AND best_score <= 100),
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_academy_progress_user_lesson UNIQUE (user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_academy_progress_user ON public.academy_progress (user_id);
CREATE INDEX IF NOT EXISTS idx_academy_progress_completed ON public.academy_progress (user_id, is_completed);

-- Atomicka ochrana najlepsieho skore, splneneho stavu a povodneho casu dokoncenia
CREATE OR REPLACE FUNCTION public.academy_progress_guard_monotonic()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.best_score := LEAST(100, GREATEST(0, COALESCE(NEW.best_score, 0)));

  IF TG_OP = 'INSERT' THEN
    IF COALESCE(NEW.is_completed, false) = true THEN
      -- Cas dokoncenia urcuje databaza, nie klientsky payload.
      NEW.completed_at := pg_catalog.now();
    ELSE
      NEW.completed_at := NULL;
    END IF;
    NEW.updated_at := pg_catalog.now();
    RETURN NEW;
  END IF;

  -- Identita riadku je nemenná: používateľ nesmie presunúť skóre na inú lekciu.
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.lesson_id IS DISTINCT FROM OLD.lesson_id THEN
    RAISE EXCEPTION 'Používateľ ani lekcia v zázname pokroku sa nesmú meniť.'
      USING ERRCODE = '22000';
  END IF;

  -- UPDATE: najlepsie skore ani dokonceny stav sa nikdy neznizia; povodny completed_at ostava
  NEW.best_score := GREATEST(COALESCE(OLD.best_score, 0), NEW.best_score);
  NEW.is_completed := COALESCE(OLD.is_completed, false) OR COALESCE(NEW.is_completed, false);

  IF COALESCE(OLD.is_completed, false) = true THEN
    -- Ak už bola lekcia dokončená, pôvodný čas sa zachová; pri chýbajúcom
    -- historickom čase sa doplní databázový čas, nie hodnota od klienta.
    NEW.completed_at := COALESCE(OLD.completed_at, pg_catalog.now());
  ELSIF NEW.is_completed = true THEN
    -- Čas prvého dokončenia určuje databáza, nie klient.
    NEW.completed_at := pg_catalog.now();
  ELSE
    NEW.completed_at := NULL;
  END IF;

  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.academy_progress_guard_monotonic() FROM PUBLIC;

-- Zachovanie spatnej kompatibility nazvu pre pripadne pomocne volania
CREATE OR REPLACE FUNCTION public.academy_progress_touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.academy_progress_touch_updated_at() FROM PUBLIC;

-- Zapnutie RLS na academy_progress a odobratie prav pre anon
ALTER TABLE public.academy_progress ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_progress FROM anon;
REVOKE ALL ON public.academy_progress FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.academy_progress TO authenticated;

-- Striktne RLS politiky pre pokrok v akademii: iba vlastnik podla auth.uid()
DROP POLICY IF EXISTS "academy_progress_select_own" ON public.academy_progress;
CREATE POLICY "academy_progress_select_own"
  ON public.academy_progress FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "academy_progress_insert_own" ON public.academy_progress;
CREATE POLICY "academy_progress_insert_own"
  ON public.academy_progress FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "academy_progress_update_own" ON public.academy_progress;
CREATE POLICY "academy_progress_update_own"
  ON public.academy_progress FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Záznamy pokroku sa cez klienta nesmú mazať: DELETE by umožnil resetovať
-- najlepšie skóre a obísť monotónnu ochranu triggera.
DROP POLICY IF EXISTS "academy_progress_delete_own" ON public.academy_progress;

DROP TRIGGER IF EXISTS trg_academy_progress_updated ON public.academy_progress;
DROP TRIGGER IF EXISTS trg_academy_progress_guard ON public.academy_progress;
CREATE TRIGGER trg_academy_progress_guard
  BEFORE INSERT OR UPDATE ON public.academy_progress
  FOR EACH ROW EXECUTE FUNCTION public.academy_progress_guard_monotonic();

-- 5. Supabase Storage - Profilove fotografie (profile-avatars)
-- Sukromny bucket (public = false): max 2 MB, iba JPEG / PNG / WebP
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-avatars',
  'profile-avatars',
  false,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Citanie fotografie: vlastnik alebo verejny profil cez neexponovanu funkciu private.is_profile_public
CREATE POLICY "storage_avatars_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'profile-avatars'
    AND pg_catalog.strpos(name, '..') = 0
    AND pg_catalog.array_length(storage.foldername(name), 1) = 1
    AND (
      (auth.uid() IS NOT NULL AND (storage.foldername(name))[1] = auth.uid()::text)
      OR private.is_profile_public((storage.foldername(name))[1])
    )
  );

-- Nahratie fotografie: iba vlastnik do priecinka <auth.uid()>/...
DROP POLICY IF EXISTS "storage_avatars_upload_own" ON storage.objects;
CREATE POLICY "storage_avatars_upload_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'profile-avatars'
    AND auth.uid() IS NOT NULL
    AND pg_catalog.strpos(name, '..') = 0
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Aktualizacia fotografie (potrebna aj pre upsert: true): iba vlastnik vo svojom priecinku
DROP POLICY IF EXISTS "storage_avatars_update_own" ON storage.objects;
CREATE POLICY "storage_avatars_update_own"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'profile-avatars'
    AND auth.uid() IS NOT NULL
    AND pg_catalog.strpos(name, '..') = 0
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'profile-avatars'
    AND auth.uid() IS NOT NULL
    AND pg_catalog.strpos(name, '..') = 0
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Mazanie fotografie: iba vlastnik vo svojom priecinku
DROP POLICY IF EXISTS "storage_avatars_delete_own" ON storage.objects;
CREATE POLICY "storage_avatars_delete_own"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'profile-avatars'
    AND auth.uid() IS NOT NULL
    AND pg_catalog.strpos(name, '..') = 0
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
