-- 007: Make Academy completion timestamps database-authoritative.
-- This prevents clients from supplying forged completion dates on INSERT.

BEGIN;

CREATE OR REPLACE FUNCTION public.academy_progress_guard_monotonic()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  NEW.best_score := LEAST(100, GREATEST(0, COALESCE(NEW.best_score, 0)));

  IF TG_OP = 'INSERT' THEN
    IF COALESCE(NEW.is_completed, false) = true THEN
      NEW.completed_at := pg_catalog.now();
    ELSE
      NEW.completed_at := NULL;
    END IF;
    NEW.updated_at := pg_catalog.now();
    RETURN NEW;
  END IF;

  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.lesson_id IS DISTINCT FROM OLD.lesson_id THEN
    RAISE EXCEPTION 'Používateľ ani lekcia v zázname pokroku sa nesmú meniť.'
      USING ERRCODE = '22000';
  END IF;

  NEW.best_score := GREATEST(COALESCE(OLD.best_score, 0), NEW.best_score);
  NEW.is_completed := COALESCE(OLD.is_completed, false) OR COALESCE(NEW.is_completed, false);

  IF COALESCE(OLD.is_completed, false) = true THEN
    NEW.completed_at := COALESCE(OLD.completed_at, pg_catalog.now());
  ELSIF NEW.is_completed = true THEN
    NEW.completed_at := pg_catalog.now();
  ELSE
    NEW.completed_at := NULL;
  END IF;

  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

COMMIT;
