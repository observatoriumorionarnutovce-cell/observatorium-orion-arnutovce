-- 006: Remove excess direct table privileges from browser roles on Academy progress.
-- RLS does not protect against TRUNCATE; revoke all browser-role table grants,
-- then restore only the operations required by the client.

BEGIN;

REVOKE ALL ON public.academy_progress FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.academy_progress TO authenticated;

COMMIT;
