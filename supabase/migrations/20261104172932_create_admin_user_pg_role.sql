-- ==============================================================================
-- Migration: Create admin_user PostgreSQL Role with BYPASSRLS & Cleanup
-- Description:
--   1. Drops previous helper policies that referenced public.is_admin().
--   2. Drops public.user_roles table, public.is_admin() function, and public.app_role enum.
--   3. Creates the native PostgreSQL role `admin_user` with BYPASSRLS privilege.
--   4. Grants permissions on schema public to admin_user, postgres, and authenticator.
-- ==============================================================================

-- 1. Drop old policies that depend on public.is_admin()
DROP POLICY IF EXISTS "Admins can view and manage user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admin full access on clients" ON public.clients;
DROP POLICY IF EXISTS "Admin full access on inbound_inquiries" ON public.inbound_inquiries;
DROP POLICY IF EXISTS "Admin full access on outbound_leads" ON public.outbound_leads;
DROP POLICY IF EXISTS "Admin full access on outbound_pitches" ON public.outbound_pitches;
DROP POLICY IF EXISTS "Admin full access on automation_audit_logs" ON public.automation_audit_logs;

-- 2. Drop table, function, and custom type
DROP TABLE IF EXISTS public.user_roles CASCADE;
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;
DROP TYPE IF EXISTS public.app_role CASCADE;

-- 3. Create or update PostgreSQL role with BYPASSRLS
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'admin_user') THEN
        CREATE ROLE admin_user WITH NOLOGIN NOINHERIT BYPASSRLS;
    ELSE
        ALTER ROLE admin_user WITH BYPASSRLS;
    END IF;
END $$;

-- Allow PostgREST authenticator and postgres to switch/assume admin_user role
GRANT admin_user TO authenticator;
GRANT admin_user TO postgres;
GRANT authenticated TO admin_user;

-- Grant usage on schemas
GRANT USAGE ON SCHEMA public TO admin_user;
GRANT ALL ON ALL TABLES IN SCHEMA public TO admin_user;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO admin_user;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO admin_user;

-- Ensure future tables, sequences, and routines created in public are accessible
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO admin_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO admin_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO admin_user;
