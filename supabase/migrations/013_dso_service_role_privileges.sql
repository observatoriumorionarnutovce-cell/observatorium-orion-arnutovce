-- Server-side DSO photo pipeline requires explicit table privileges.
-- The service_role key is used only by the Render backend and is never exposed to browsers.
GRANT ALL PRIVILEGES ON TABLE public.dso_library_settings, public.dso_photo_library TO service_role;
