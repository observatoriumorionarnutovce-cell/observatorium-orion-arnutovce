-- 005: Make the public profile catalog use invoker privileges and RLS.
-- Safe to apply after 004; no user data is modified or deleted.

BEGIN;

DROP POLICY IF EXISTS "profiles_select_public_anon" ON public.profiles;
CREATE POLICY "profiles_select_public_anon"
  ON public.profiles
  FOR SELECT
  TO anon
  USING (
    is_public = true
    AND handle IS NOT NULL
    AND pg_catalog.btrim(handle) <> ''
  );

DROP POLICY IF EXISTS "profiles_select_own_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_own_authenticated"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id
    OR (
      is_public = true
      AND handle IS NOT NULL
      AND pg_catalog.btrim(handle) <> ''
    )
  );

GRANT SELECT (
  id,
  handle,
  display_name,
  bio,
  equipment,
  preferred_units,
  avatar_url,
  is_public,
  created_at
) ON public.profiles TO anon;

ALTER VIEW public.public_profiles_catalog
  SET (security_barrier = true, security_invoker = true);

COMMIT;
