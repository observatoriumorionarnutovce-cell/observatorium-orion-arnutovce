-- =============================================================================
-- Observatorium Orion - Arnutovce (Etapa 5: Orion Observatory Network)
-- Rucny rollback skript (pouzite iba pri umyselnom odstraneni databazovej vrstvy Etapy 5)
-- Lokalne data v prehliadaci (localStorage) ostavaju nedotknute.
-- =============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_auth_user();
DROP FUNCTION IF EXISTS public.prevent_profile_role_escalation();
DROP FUNCTION IF EXISTS public.round_public_site_coordinates();
DROP FUNCTION IF EXISTS public.touch_updated_at();
DROP FUNCTION IF EXISTS public.is_moderator_or_admin(uuid);
DROP FUNCTION IF EXISTS public.is_user_restricted(uuid);

DROP TABLE IF EXISTS public.moderation_audit_log CASCADE;
DROP TABLE IF EXISTS public.user_restrictions CASCADE;
DROP TABLE IF EXISTS public.content_reports CASCADE;
DROP TABLE IF EXISTS public.cloud_journal_entries CASCADE;
DROP TABLE IF EXISTS public.community_events CASCADE;
DROP TABLE IF EXISTS public.challenge_progress CASCADE;
DROP TABLE IF EXISTS public.gallery_posts CASCADE;
DROP TABLE IF EXISTS public.observing_sites_private CASCADE;
DROP TABLE IF EXISTS public.observing_sites_public CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
