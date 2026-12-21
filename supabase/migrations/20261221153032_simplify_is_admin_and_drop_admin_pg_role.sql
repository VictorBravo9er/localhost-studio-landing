-- ==============================================================================
-- Migration: Simplify is_admin() to SECURITY INVOKER, wrap RLS policies,
--            and remove redundant native PostgreSQL admin_user role
-- Description:
--   1. Changes public.is_admin() from SECURITY DEFINER to SECURITY INVOKER
--      (it only reads auth.jwt() claims, no table lookups).
--   2. Wraps all "Admin full access on ..." RLS policies in
--      (SELECT public.is_admin()) for per-statement InitPlan caching.
--   3. Resets auth.users.role from 'admin_user' back to 'authenticated' for
--      admin accounts (admin status is carried solely in app_metadata.role).
--   4. Revokes grants/default privileges and drops the redundant native
--      PostgreSQL admin_user (BYPASSRLS) role.
--   5. Keeps PostgreSQL COMMENT ON descriptions synchronized.
-- ==============================================================================

-- 1. Simplify public.is_admin() to SECURITY INVOKER
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (
        auth.jwt() ->> 'role' = 'service_role'
        OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin_user'
    );
$$;

COMMENT ON FUNCTION public.is_admin() IS
    'SECURITY INVOKER helper returning true when the caller is service_role or carries app_metadata.role = ''admin_user'' in their JWT.';

-- 2. Wrap admin RLS policies in (SELECT public.is_admin()) for InitPlan caching
DROP POLICY IF EXISTS "Admin full access on clients" ON public.clients;
CREATE POLICY "Admin full access on clients"
    ON public.clients
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

COMMENT ON POLICY "Admin full access on clients" ON public.clients IS
    'Grants full CRUD access on clients to authenticated users whose JWT carries app_metadata.role = ''admin_user'' (or service_role).';

DROP POLICY IF EXISTS "Admin full access on inbound_inquiries" ON public.inbound_inquiries;
CREATE POLICY "Admin full access on inbound_inquiries"
    ON public.inbound_inquiries
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

COMMENT ON POLICY "Admin full access on inbound_inquiries" ON public.inbound_inquiries IS
    'Grants full CRUD access on inbound_inquiries to authenticated users whose JWT carries app_metadata.role = ''admin_user'' (or service_role).';

DROP POLICY IF EXISTS "Admin full access on outbound_leads" ON public.outbound_leads;
CREATE POLICY "Admin full access on outbound_leads"
    ON public.outbound_leads
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

COMMENT ON POLICY "Admin full access on outbound_leads" ON public.outbound_leads IS
    'Grants full CRUD access on outbound_leads to authenticated users whose JWT carries app_metadata.role = ''admin_user'' (or service_role).';

DROP POLICY IF EXISTS "Admin full access on outbound_pitches" ON public.outbound_pitches;
CREATE POLICY "Admin full access on outbound_pitches"
    ON public.outbound_pitches
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

COMMENT ON POLICY "Admin full access on outbound_pitches" ON public.outbound_pitches IS
    'Grants full CRUD access on outbound_pitches to authenticated users whose JWT carries app_metadata.role = ''admin_user'' (or service_role).';

DROP POLICY IF EXISTS "Admin full access on automation_audit_logs" ON public.automation_audit_logs;
CREATE POLICY "Admin full access on automation_audit_logs"
    ON public.automation_audit_logs
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

COMMENT ON POLICY "Admin full access on automation_audit_logs" ON public.automation_audit_logs IS
    'Grants full CRUD access on automation_audit_logs to authenticated users whose JWT carries app_metadata.role = ''admin_user'' (or service_role).';

DROP POLICY IF EXISTS "Admin full access on portfolio_items" ON public.portfolio_items;
CREATE POLICY "Admin full access on portfolio_items"
    ON public.portfolio_items
    FOR ALL
    TO authenticated
    USING ((SELECT public.is_admin()))
    WITH CHECK ((SELECT public.is_admin()));

COMMENT ON POLICY "Admin full access on portfolio_items" ON public.portfolio_items IS
    'Grants full CRUD access on all portfolio_items (including unpublished and archived rows) to authenticated users whose JWT carries app_metadata.role = ''admin_user'' (or service_role).';

-- 3. Keep auth.users.role as 'authenticated' (admin status lives in app_metadata.role)
UPDATE auth.users
SET
    role = 'authenticated',
    updated_at = now()
WHERE role = 'admin_user';

-- 4. Revoke privileges and drop the redundant native PostgreSQL admin_user role
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'admin_user') THEN
        ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM admin_user;
        ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM admin_user;
        ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON ROUTINES FROM admin_user;

        REVOKE ALL ON ALL TABLES IN SCHEMA public FROM admin_user;
        REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM admin_user;
        REVOKE ALL ON ALL ROUTINES IN SCHEMA public FROM admin_user;
        REVOKE USAGE ON SCHEMA public FROM admin_user;

        REVOKE authenticated FROM admin_user;
        REVOKE admin_user FROM postgres;
        REVOKE admin_user FROM authenticator;

        DROP ROLE admin_user;
    END IF;
END $$;
