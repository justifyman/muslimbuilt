-- Bayin talks to Postgres only from its own server, as the table owner. Nothing
-- should be reachable through Supabase's auto-generated Data API (PostgREST /
-- GraphQL), which serves the `public` schema to anyone holding the project's
-- publishable/anon key. Two layers keep it closed:
--
--   1. Row Level Security on every table, with no policies: the anon and
--      authenticated roles can see no rows. The table owner (the app) is not
--      subject to RLS, so the app itself is unaffected.
--   2. On Supabase, revoke every privilege those API roles have on the schema,
--      now and for tables created later.
--
-- Safe to run on plain Postgres too: the role-specific part is skipped when the
-- roles don't exist.

DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
--> statement-breakpoint
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON ALL TABLES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM %I', r);
      EXECUTE format('REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', r);
      EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM %I', r);
    END IF;
  END LOOP;
END $$;
