-- ==============================================================================
-- Migration: Add admin_user role and configure RLS policies
-- Description:
--   1. Creates custom type and user_roles table to assign 'admin_user' to auth.users.
--   2. Provides helper function public.is_admin() to check role / app_metadata.
--   3. Enables RLS on all tables (clients, inbound_inquiries, outbound_leads,
--      outbound_pitches, automation_audit_logs).
--   4. Grants full bypass/access to admin_user across all tables.
--   5. Allows public/anonymous visitors to submit inbound inquiries (Scene 1).
-- ==============================================================================

-- 1. Create app_role enum type
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
        CREATE TYPE public.app_role AS ENUM ('admin_user');
    END IF;
END $$;

-- 2. Create user_roles mapping table for auth.users
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role public.app_role NOT NULL DEFAULT 'admin_user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT unique_user_role UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);

-- Enable RLS on user_roles table itself
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Security Definer Helper Function: is_admin()
-- Checks both:
--   a) Presence in public.user_roles with role = 'admin_user'
--   b) Or JWT user metadata/claims: role = 'admin_user' or claims->'app_metadata'->>'role' = 'admin_user'
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
    SELECT (
        -- Service role always bypasses
        auth.jwt() ->> 'role' = 'service_role'
        OR
        -- Auth app_metadata role check
        (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin_user'
        OR
        -- Explicit entry in user_roles mapping table
        EXISTS (
            SELECT 1
            FROM public.user_roles
            WHERE user_id = auth.uid()
              AND role = 'admin_user'
        )
    );
$$;

-- RLS policy for user_roles table
CREATE POLICY "Admins can view and manage user roles"
    ON public.user_roles
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 4. Enable Row Level Security (RLS) on all application tables
-- ------------------------------------------------------------------------------

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inbound_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outbound_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.outbound_pitches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_audit_logs ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 5. RLS Policies: Admin User Bypass (Full access for admin_user)
-- ------------------------------------------------------------------------------

-- Table: clients
CREATE POLICY "Admin full access on clients"
    ON public.clients
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Table: inbound_inquiries
CREATE POLICY "Admin full access on inbound_inquiries"
    ON public.inbound_inquiries
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Table: outbound_leads
CREATE POLICY "Admin full access on outbound_leads"
    ON public.outbound_leads
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Table: outbound_pitches
CREATE POLICY "Admin full access on outbound_pitches"
    ON public.outbound_pitches
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Table: automation_audit_logs
CREATE POLICY "Admin full access on automation_audit_logs"
    ON public.automation_audit_logs
    FOR ALL
    TO authenticated
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 6. Public / Anonymous Policies (Scene 1 Intake Form Submission)
-- ------------------------------------------------------------------------------

-- Allow public/anon to create client profile when submitting intake form
CREATE POLICY "Allow public client creation during intake"
    ON public.clients
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Allow public/anon to check existing client by email or select newly inserted record
CREATE POLICY "Allow public client lookup and return on insert"
    ON public.clients
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Allow public/anon to submit an inbound inquiry
CREATE POLICY "Allow public inquiry submission"
    ON public.inbound_inquiries
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Allow public/anon to insert audit logs generated by client actions
CREATE POLICY "Allow public audit log insertion"
    ON public.automation_audit_logs
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);
