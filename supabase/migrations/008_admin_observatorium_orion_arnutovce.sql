-- =============================================================================
-- Observatorium Orion - Arnutovce
-- Migracia 008: Pridelenie admin uctu Observatorium Orion Arnutovce
--
-- Bezpecnostne zasady:
--   - Nikdy nevklada pevne hesla ani falosne zaznamy do auth.users.
--   - Rola `admin` sa prideluje vyhradne na urovni databazy pre overeny ucet
--     (email_confirmed_at IS NOT NULL) s oficialnym e-mailom observatoria.
--   - Idempotentne a nedestruktivne: mozne spustit kedykolvek v Supabase SQL Editore
--     pred aj po registracii uctu observatoriumorionarnutovce@gmail.com.
-- =============================================================================

DO $$
DECLARE
  target_uid uuid;
  preferred_handle text := 'orion_arnutovce';
  handle_taken boolean := false;
BEGIN
  SELECT u.id
  INTO target_uid
  FROM auth.users u
  WHERE pg_catalog.lower(u.email) = 'observatoriumorionarnutovce@gmail.com'
    AND u.email_confirmed_at IS NOT NULL
  ORDER BY u.created_at ASC
  LIMIT 1;

  IF target_uid IS NULL THEN
    RAISE NOTICE 'Overeny Auth ucet pre observatoriumorionarnutovce@gmail.com zatial neexistuje. Zaregistrujte ucet cez Orion ID alebo ho vytvorte v Supabase Authentication -> Users a tuto migraciu spustite znova.';
    RETURN;
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.handle = preferred_handle
      AND p.id <> target_uid
  )
  INTO handle_taken;

  IF handle_taken THEN
    preferred_handle := 'observatorium_orion_arnutovce';
  END IF;

  INSERT INTO public.profiles (
    id,
    handle,
    display_name,
    bio,
    equipment,
    role,
    is_public
  )
  VALUES (
    target_uid,
    preferred_handle,
    'Observatórium Orion Arnutovce',
    'Oficiálny administrátorský účet Observatória Orion v Arnutovciach.',
    'Bresser Spica 130/650 EQ3',
    'admin',
    true
  )
  ON CONFLICT (id) DO UPDATE SET
    display_name = 'Observatórium Orion Arnutovce',
    bio = CASE
      WHEN pg_catalog.btrim(COALESCE(public.profiles.bio, '')) = ''
        THEN 'Oficiálny administrátorský účet Observatória Orion v Arnutovciach.'
      ELSE public.profiles.bio
    END,
    equipment = CASE
      WHEN pg_catalog.btrim(COALESCE(public.profiles.equipment, '')) = ''
        THEN 'Bresser Spica 130/650 EQ3'
      ELSE public.profiles.equipment
    END,
    role = 'admin',
    is_public = true,
    updated_at = pg_catalog.now();

  RAISE NOTICE 'Admin konto Observatórium Orion Arnutovce (%) bolo úspešne aktivované.', target_uid;
END;
$$;
