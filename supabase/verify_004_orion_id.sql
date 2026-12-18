-- =============================================================================
-- Observatorium Orion - Read-Only overovacie SQL kontroly po aplikovani 004
-- Spustite v Supabase Dashboard -> Orion Astronomy -> SQL Editor (iba citanie)
-- =============================================================================

-- 1. Overenie existencie pohladu public_profiles_catalog a jeho stlpce
SELECT table_schema, table_name, table_type
FROM information_schema.tables
WHERE table_schema = 'public' AND table_name IN ('profiles', 'public_profiles_catalog', 'academy_progress')
ORDER BY table_name;

SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'public_profiles_catalog'
ORDER BY ordinal_position;

-- 2. Overenie schemy private a funkcie private.is_profile_public (a absencia v public)
SELECT n.nspname AS schema_name, p.proname AS function_name, p.prosecdef AS security_definer, p.proconfig
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE p.proname IN ('is_profile_public', 'handle_new_orion_user', 'academy_progress_guard_monotonic')
ORDER BY n.nspname, p.proname;

-- 3. Overenie existencie existujuceho triggera na auth.users a noveho triggera na academy_progress
SELECT event_object_schema, event_object_table, trigger_name, action_timing, event_manipulation
FROM information_schema.triggers
WHERE trigger_name IN ('on_orion_auth_user_created', 'trg_academy_progress_guard')
ORDER BY trigger_name;

-- 4. Overenie zapnuteho RLS a prav pre anon vs authenticated na profiles a academy_progress
SELECT c.relname AS table_name, c.relrowsecurity AS rls_enabled
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname IN ('profiles', 'academy_progress');

SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN ('profiles', 'public_profiles_catalog', 'academy_progress')
  AND grantee IN ('PUBLIC', 'anon', 'authenticated')
ORDER BY table_name, grantee, privilege_type;

-- 5. Overenie vsetkych politik pre profiles, academy_progress a storage.objects (kontrola proti kombinacii permissive politik)
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE (schemaname = 'public' AND tablename IN ('profiles', 'academy_progress'))
   OR (schemaname = 'storage' AND tablename = 'objects')
ORDER BY schemaname, tablename, policyname;

-- 6. Overenie sukromneho Storage bucketu profile-avatars
SELECT id, name, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id = 'profile-avatars';

-- 7. Overenie avatar_url, private schema a opravneni funkcie pre Storage RLS
SELECT column_name, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'avatar_url';

SELECT
  n.nspname AS schema_name,
  has_schema_privilege('anon', n.nspname, 'USAGE') AS anon_has_usage,
  has_schema_privilege('authenticated', n.nspname, 'USAGE') AS authenticated_has_usage,
  has_schema_privilege('anon', n.nspname, 'CREATE') AS anon_has_create,
  has_schema_privilege('authenticated', n.nspname, 'CREATE') AS authenticated_has_create
FROM pg_namespace n
WHERE n.nspname = 'private';

SELECT
  has_function_privilege('anon', 'private.is_profile_public(text)', 'EXECUTE') AS anon_can_check_public_profile,
  has_function_privilege('authenticated', 'private.is_profile_public(text)', 'EXECUTE') AS authenticated_can_check_public_profile;

-- 8. Overenie, že Orion Academy nemožno resetovať odstránením záznamu
SELECT
  has_table_privilege('anon', 'public.academy_progress', 'DELETE') AS anon_can_delete_progress,
  has_table_privilege('authenticated', 'public.academy_progress', 'DELETE') AS authenticated_can_delete_progress;

SELECT policyname, roles, cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'academy_progress'
ORDER BY policyname;

-- 9. Overenie bezpečnostných vlastností verejného katalógu
SELECT c.relname, c.reloptions
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname = 'public_profiles_catalog';

-- 10. Upozornenie: zoznam vystavených schém Data API sa musí skontrolovať
-- v Supabase Dashboard -> Project Settings -> API -> Exposed schemas.
-- Schéma private tam NESMIE byť uvedená.

-- 11. Overenie bezpečného SECURITY INVOKER katalógu (migrácia 005)
SELECT
  c.relname,
  c.reloptions,
  (SELECT count(*) FROM information_schema.columns ic
   WHERE ic.table_schema = 'public' AND ic.table_name = c.relname) AS column_count
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relname = 'public_profiles_catalog';

SELECT policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'profiles'
  AND policyname IN ('profiles_select_public_anon', 'profiles_select_own_authenticated')
ORDER BY policyname;

SELECT
  has_table_privilege('anon', 'public.profiles', 'SELECT') AS anon_has_full_table_select,
  has_any_column_privilege('anon', 'public.profiles', 'SELECT') AS anon_has_limited_column_select,
  has_table_privilege('authenticated', 'public.academy_progress', 'DELETE') AS authenticated_can_delete_academy_progress;

-- Očakávanie: reloptions obsahuje security_invoker=true aj security_barrier=true,
-- katalóg má 9 stĺpcov, anon_has_full_table_select=false,
-- anon_has_limited_column_select=true a authenticated_can_delete_academy_progress=false.

-- 12. Overenie, že browser roly nemajú TRUNCATE ani iné nadbytočné práva na Academy
SELECT
  has_table_privilege('anon', 'public.academy_progress', 'SELECT') AS anon_select,
  has_table_privilege('anon', 'public.academy_progress', 'INSERT') AS anon_insert,
  has_table_privilege('anon', 'public.academy_progress', 'UPDATE') AS anon_update,
  has_table_privilege('anon', 'public.academy_progress', 'DELETE') AS anon_delete,
  has_table_privilege('anon', 'public.academy_progress', 'TRUNCATE') AS anon_truncate,
  has_table_privilege('authenticated', 'public.academy_progress', 'SELECT') AS authenticated_select,
  has_table_privilege('authenticated', 'public.academy_progress', 'INSERT') AS authenticated_insert,
  has_table_privilege('authenticated', 'public.academy_progress', 'UPDATE') AS authenticated_update,
  has_table_privilege('authenticated', 'public.academy_progress', 'DELETE') AS authenticated_delete,
  has_table_privilege('authenticated', 'public.academy_progress', 'TRUNCATE') AS authenticated_truncate;

-- Očakávanie: authenticated má SELECT/INSERT/UPDATE=true; DELETE/TRUNCATE=false.
-- anon má všetky uvedené oprávnenia=false.
