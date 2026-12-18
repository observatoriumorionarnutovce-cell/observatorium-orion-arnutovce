-- =============================================================================
-- Observatorium Orion - Arnutovce (Etapa 5: Orion Observatory Network)
-- Migracia 002: Row Level Security (RLS), princip najmensich privilegii a Storage
-- =============================================================================

-- Bezpecne funkcie pre kontrolu rol a obmedzeni (bez rekurzie v RLS)
CREATE OR REPLACE FUNCTION public.is_moderator_or_admin(check_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = check_uid
      AND p.role IN ('moderator', 'admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_user_restricted(check_uid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_restrictions r
    WHERE r.user_id = check_uid
      AND r.restriction_type IN ('posting_blocked', 'suspended')
      AND (r.expires_at IS NULL OR r.expires_at > now())
  );
$$;

-- Zapnutie RLS na kazdej tabulke Etapy 5
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.observing_sites_public ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.observing_sites_private ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cloud_journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_restrictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_audit_log ENABLE ROW LEVEL SECURITY;

-- Obmedzenie aktualizacie stlpca role priamo na DB urovni
REVOKE UPDATE (role) ON public.profiles FROM anon, authenticated;

-- 1. PROFILES
DROP POLICY IF EXISTS "profiles_select_public_or_own" ON public.profiles;
CREATE POLICY "profiles_select_public_or_own"
  ON public.profiles FOR SELECT
  USING (
    is_public = true
    OR auth.uid() = id
    OR public.is_moderator_or_admin(auth.uid())
  );

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = id
    AND role = 'member'
  );

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 2a. OBSERVING SITES PUBLIC (iba zaokruhlene suradnice, sukromne predvolene)
DROP POLICY IF EXISTS "sites_public_select" ON public.observing_sites_public;
CREATE POLICY "sites_public_select"
  ON public.observing_sites_public FOR SELECT
  USING (
    (is_visible = true AND moderation_status = 'approved')
    OR auth.uid() = owner_id
    OR public.is_moderator_or_admin(auth.uid())
  );

DROP POLICY IF EXISTS "sites_public_insert_own" ON public.observing_sites_public;
CREATE POLICY "sites_public_insert_own"
  ON public.observing_sites_public FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = owner_id
    AND moderation_status = 'approved'
    AND NOT public.is_user_restricted(auth.uid())
  );

DROP POLICY IF EXISTS "sites_public_update_own_or_mod" ON public.observing_sites_public;
CREATE POLICY "sites_public_update_own_or_mod"
  ON public.observing_sites_public FOR UPDATE
  TO authenticated
  USING (
    auth.uid() = owner_id
    OR public.is_moderator_or_admin(auth.uid())
  )
  WITH CHECK (
    (auth.uid() = owner_id AND moderation_status = 'approved')
    OR public.is_moderator_or_admin(auth.uid())
  );

DROP POLICY IF EXISTS "sites_public_delete_own_or_mod" ON public.observing_sites_public;
CREATE POLICY "sites_public_delete_own_or_mod"
  ON public.observing_sites_public FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id OR public.is_moderator_or_admin(auth.uid()));

-- 2b. OBSERVING SITES PRIVATE (striktne iba vlastnik)
DROP POLICY IF EXISTS "sites_private_owner_only" ON public.observing_sites_private;
CREATE POLICY "sites_private_owner_only"
  ON public.observing_sites_private FOR ALL
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

-- 3. GALLERY POSTS
DROP POLICY IF EXISTS "gallery_select_public_or_own" ON public.gallery_posts;
CREATE POLICY "gallery_select_public_or_own"
  ON public.gallery_posts FOR SELECT
  USING (
    (visibility = 'public' AND moderation_status = 'approved')
    OR auth.uid() = author_id
    OR public.is_moderator_or_admin(auth.uid())
  );

DROP POLICY IF EXISTS "gallery_insert_own" ON public.gallery_posts;
CREATE POLICY "gallery_insert_own"
  ON public.gallery_posts FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = author_id
    AND exif_stripped = true
    AND moderation_status = 'approved'
    AND NOT public.is_user_restricted(auth.uid())
  );

DROP POLICY IF EXISTS "gallery_update_own_or_mod" ON public.gallery_posts;
CREATE POLICY "gallery_update_own_or_mod"
  ON public.gallery_posts FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id OR public.is_moderator_or_admin(auth.uid()))
  WITH CHECK (
    (auth.uid() = author_id AND moderation_status = 'approved')
    OR public.is_moderator_or_admin(auth.uid())
  );

DROP POLICY IF EXISTS "gallery_delete_own_or_mod" ON public.gallery_posts;
CREATE POLICY "gallery_delete_own_or_mod"
  ON public.gallery_posts FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id OR public.is_moderator_or_admin(auth.uid()));

-- 4. CHALLENGE PROGRESS (overeny progres pouzivatela)
DROP POLICY IF EXISTS "challenge_select_own_or_public_profile" ON public.challenge_progress;
CREATE POLICY "challenge_select_own_or_public_profile"
  ON public.challenge_progress FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = challenge_progress.user_id AND p.is_public = true
    )
  );

DROP POLICY IF EXISTS "challenge_insert_own" ON public.challenge_progress;
CREATE POLICY "challenge_insert_own"
  ON public.challenge_progress FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND NOT public.is_user_restricted(auth.uid())
  );

DROP POLICY IF EXISTS "challenge_delete_own" ON public.challenge_progress;
CREATE POLICY "challenge_delete_own"
  ON public.challenge_progress FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 5. COMMUNITY EVENTS
DROP POLICY IF EXISTS "events_select_public_or_own" ON public.community_events;
CREATE POLICY "events_select_public_or_own"
  ON public.community_events FOR SELECT
  USING (
    (visibility = 'public' AND moderation_status = 'approved')
    OR auth.uid() = creator_id
    OR public.is_moderator_or_admin(auth.uid())
  );

DROP POLICY IF EXISTS "events_insert_own" ON public.community_events;
CREATE POLICY "events_insert_own"
  ON public.community_events FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = creator_id
    AND moderation_status = 'approved'
    AND NOT public.is_user_restricted(auth.uid())
  );

DROP POLICY IF EXISTS "events_update_own_or_mod" ON public.community_events;
CREATE POLICY "events_update_own_or_mod"
  ON public.community_events FOR UPDATE
  TO authenticated
  USING (auth.uid() = creator_id OR public.is_moderator_or_admin(auth.uid()))
  WITH CHECK (
    (auth.uid() = creator_id AND moderation_status = 'approved')
    OR public.is_moderator_or_admin(auth.uid())
  );

DROP POLICY IF EXISTS "events_delete_own_or_mod" ON public.community_events;
CREATE POLICY "events_delete_own_or_mod"
  ON public.community_events FOR DELETE
  TO authenticated
  USING (auth.uid() = creator_id OR public.is_moderator_or_admin(auth.uid()));

-- 6. CLOUD JOURNAL ENTRIES (striktne sukromne iba pre vlastnika)
DROP POLICY IF EXISTS "cloud_journal_owner_only" ON public.cloud_journal_entries;
CREATE POLICY "cloud_journal_owner_only"
  ON public.cloud_journal_entries FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 7. CONTENT REPORTS
DROP POLICY IF EXISTS "reports_insert_authenticated" ON public.content_reports;
CREATE POLICY "reports_insert_authenticated"
  ON public.content_reports FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reporter_id
    AND status = 'open'
    AND NOT public.is_user_restricted(auth.uid())
  );

DROP POLICY IF EXISTS "reports_select_own_or_mod" ON public.content_reports;
CREATE POLICY "reports_select_own_or_mod"
  ON public.content_reports FOR SELECT
  TO authenticated
  USING (auth.uid() = reporter_id OR public.is_moderator_or_admin(auth.uid()));

DROP POLICY IF EXISTS "reports_update_mod_only" ON public.content_reports;
CREATE POLICY "reports_update_mod_only"
  ON public.content_reports FOR UPDATE
  TO authenticated
  USING (public.is_moderator_or_admin(auth.uid()))
  WITH CHECK (public.is_moderator_or_admin(auth.uid()));

-- 8. USER RESTRICTIONS
DROP POLICY IF EXISTS "restrictions_select_own_or_mod" ON public.user_restrictions;
CREATE POLICY "restrictions_select_own_or_mod"
  ON public.user_restrictions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_moderator_or_admin(auth.uid()));

DROP POLICY IF EXISTS "restrictions_manage_mod_only" ON public.user_restrictions;
CREATE POLICY "restrictions_manage_mod_only"
  ON public.user_restrictions FOR ALL
  TO authenticated
  USING (public.is_moderator_or_admin(auth.uid()))
  WITH CHECK (public.is_moderator_or_admin(auth.uid()));

-- 9. MODERATION AUDIT LOG (append-only, mazanie a uprava zakazana!)
DROP POLICY IF EXISTS "audit_select_mod_only" ON public.moderation_audit_log;
CREATE POLICY "audit_select_mod_only"
  ON public.moderation_audit_log FOR SELECT
  TO authenticated
  USING (public.is_moderator_or_admin(auth.uid()));

DROP POLICY IF EXISTS "audit_insert_mod_only" ON public.moderation_audit_log;
CREATE POLICY "audit_insert_mod_only"
  ON public.moderation_audit_log FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = actor_id
    AND public.is_moderator_or_admin(auth.uid())
  );

-- =============================================================================
-- Supabase Storage buckety: striktne oddelenie verejnych a sukromnych medii
-- Max 5 MB, povolene iba JPEG / PNG / WebP
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('community-public', 'community-public', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('community-private', 'community-private', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Verejny bucket: citanie verejne, nahravanie/mazanie iba vlastnik do priecinka <uid>/...
DROP POLICY IF EXISTS "storage_public_read" ON storage.objects;
CREATE POLICY "storage_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'community-public');

DROP POLICY IF EXISTS "storage_public_upload_owner" ON storage.objects;
CREATE POLICY "storage_public_upload_owner"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'community-public'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND NOT public.is_user_restricted(auth.uid())
  );

DROP POLICY IF EXISTS "storage_public_delete_owner_or_mod" ON storage.objects;
CREATE POLICY "storage_public_delete_owner_or_mod"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'community-public'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_moderator_or_admin(auth.uid())
    )
  );

-- Sukromny bucket: vsetky operacie striktne iba pre vlastnika
DROP POLICY IF EXISTS "storage_private_owner_only" ON storage.objects;
CREATE POLICY "storage_private_owner_only"
  ON storage.objects FOR ALL
  TO authenticated
  USING (
    bucket_id = 'community-private'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'community-private'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
