-- ==============================================================================
-- Migration: Harden Intake RLS, Seed Two-Dev Auth, and Add Approval Attribution
-- Description:
--   1. Revokes anonymous SELECT/INSERT policies on clients, inbound_inquiries,
--      and automation_audit_logs (public intake now goes exclusively through
--      the inbound-intake Edge Function).
--   2. Adds admin_user RLS policy on portfolio_items for unpublished/archived CRUD.
--   3. Extends inbound_inquiries.project_type & status checks for site_rescue
--      and the full lifecycle (request -> in_progress -> completed).
--   4. Adds dev attribution columns on inbound_inquiries & outbound_pitches.
--   5. Replaces the single generic admin user with strictly 2 seeded dev users
--      (ricksnap@localhoststudio.app & victorbravo9er@localhoststudio.app).
-- ==============================================================================

-- 1. Remove permissive anon policies on PII & audit tables
DROP POLICY IF EXISTS "Allow public client creation during intake" ON public.clients;
DROP POLICY IF EXISTS "Allow public client lookup and return on insert" ON public.clients;
DROP POLICY IF EXISTS "Allow public inquiry submission" ON public.inbound_inquiries;
DROP POLICY IF EXISTS "Allow public audit log insertion" ON public.automation_audit_logs;

REVOKE ALL ON TABLE
    public.clients,
    public.inbound_inquiries,
    public.outbound_leads,
    public.outbound_pitches,
    public.automation_audit_logs
FROM anon;

-- 2. Ensure public.app_role, public.user_roles, and public.is_admin() exist,
--    and grant admin_user access to all portfolio_items (including unpublished/archived)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
        CREATE TYPE public.app_role AS ENUM ('admin_user');
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role public.app_role NOT NULL DEFAULT 'admin_user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_user_role UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (
        auth.jwt() ->> 'role' = 'service_role'
        OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin_user'
        OR EXISTS (
            SELECT 1
            FROM public.user_roles
            WHERE user_id = auth.uid()
              AND role = 'admin_user'
        )
    );
$$;

DROP POLICY IF EXISTS "Admin full access on portfolio_items" ON public.portfolio_items;
CREATE POLICY "Admin full access on portfolio_items"
    ON public.portfolio_items
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin full access on clients" ON public.clients;
CREATE POLICY "Admin full access on clients"
    ON public.clients
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin full access on inbound_inquiries" ON public.inbound_inquiries;
CREATE POLICY "Admin full access on inbound_inquiries"
    ON public.inbound_inquiries
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin full access on outbound_leads" ON public.outbound_leads;
CREATE POLICY "Admin full access on outbound_leads"
    ON public.outbound_leads
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin full access on outbound_pitches" ON public.outbound_pitches;
CREATE POLICY "Admin full access on outbound_pitches"
    ON public.outbound_pitches
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin full access on automation_audit_logs" ON public.automation_audit_logs;
CREATE POLICY "Admin full access on automation_audit_logs"
    ON public.automation_audit_logs
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 3. Update inbound_inquiries constraints & add dev attribution columns
ALTER TABLE public.inbound_inquiries
    DROP CONSTRAINT IF EXISTS inbound_inquiries_project_type_check;

ALTER TABLE public.inbound_inquiries
    ADD CONSTRAINT inbound_inquiries_project_type_check
    CHECK (project_type IN ('new_app', 'upgrade_redesign', 'landing_optimization', 'site_rescue'));

ALTER TABLE public.inbound_inquiries
    DROP CONSTRAINT IF EXISTS inbound_inquiries_status_check;

ALTER TABLE public.inbound_inquiries
    ADD CONSTRAINT inbound_inquiries_status_check
    CHECK (status IN ('request', 'pending_review', 'reviewed', 'replied', 'in_progress', 'completed', 'closed'));

ALTER TABLE public.inbound_inquiries
    ALTER COLUMN status SET DEFAULT 'request';

ALTER TABLE public.inbound_inquiries
    ADD COLUMN IF NOT EXISTS reviewed_by TEXT,
    ADD COLUMN IF NOT EXISTS replied_by TEXT,
    ADD COLUMN IF NOT EXISTS approved_by TEXT,
    ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;

-- 4. Add dev attribution columns to outbound_pitches
ALTER TABLE public.outbound_pitches
    ADD COLUMN IF NOT EXISTS approved_by TEXT,
    ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS dispatched_by TEXT;

-- 5. Seed strictly 2 dev admin accounts (remove legacy single generic admin)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DELETE FROM auth.users WHERE email = 'admin@localhoststudio.app';

DO $$
DECLARE
    _dev RECORD;
    _encrypted_pw TEXT;
    _default_pw TEXT := 'localhost_admin_change_me_2026!';
BEGIN
    _encrypted_pw := crypt(_default_pw, gen_salt('bf'));

    FOR _dev IN
        SELECT * FROM (VALUES
            ('a0000000-0000-0000-0000-000000000002'::uuid, 'ricksnap@localhoststudio.app', 'RickSnap'),
            ('a0000000-0000-0000-0000-000000000003'::uuid, 'victorbravo9er@localhoststudio.app', 'VictorBravo9er')
        ) AS t(id, email, display_name)
    LOOP
        IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = _dev.email) THEN
            INSERT INTO auth.users (
                instance_id,
                id,
                aud,
                role,
                email,
                encrypted_password,
                email_confirmed_at,
                raw_app_meta_data,
                raw_user_meta_data,
                created_at,
                updated_at,
                confirmation_token,
                recovery_token,
                email_change_token_new,
                email_change,
                email_change_token_current,
                phone_change,
                phone_change_token,
                reauthentication_token
            ) VALUES (
                '00000000-0000-0000-0000-000000000000',
                _dev.id,
                'authenticated',
                'admin_user',
                _dev.email,
                _encrypted_pw,
                now(),
                '{"provider": "email", "providers": ["email"], "role": "admin_user"}'::jsonb,
                jsonb_build_object('name', _dev.display_name),
                now(),
                now(),
                encode(gen_random_bytes(32), 'hex'),
                '',
                '',
                '',
                '',
                '',
                '',
                ''
            );

            INSERT INTO auth.identities (
                id,
                user_id,
                identity_data,
                provider,
                provider_id,
                last_sign_in_at,
                created_at,
                updated_at
            ) VALUES (
                _dev.id,
                _dev.id,
                format('{"sub":"%s","email":"%s"}', _dev.id, _dev.email)::jsonb,
                'email',
                _dev.email,
                now(),
                now(),
                now()
            );
        ELSE
            UPDATE auth.users
            SET
                role = 'admin_user',
                raw_app_meta_data = raw_app_meta_data || '{"role": "admin_user"}'::jsonb,
                raw_user_meta_data = raw_user_meta_data || jsonb_build_object('name', _dev.display_name),
                confirmation_token = COALESCE(confirmation_token, ''),
                recovery_token = COALESCE(recovery_token, ''),
                email_change_token_new = COALESCE(email_change_token_new, ''),
                email_change = COALESCE(email_change, ''),
                email_change_token_current = COALESCE(email_change_token_current, ''),
                phone_change = COALESCE(phone_change, ''),
                phone_change_token = COALESCE(phone_change_token, ''),
                reauthentication_token = COALESCE(reauthentication_token, ''),
                updated_at = now()
            WHERE email = _dev.email;
        END IF;

        INSERT INTO public.user_roles (user_id, role)
        SELECT id, 'admin_user'::public.app_role
        FROM auth.users
        WHERE email = _dev.email
        ON CONFLICT (user_id, role) DO NOTHING;
    END LOOP;
END $$;
