-- ==============================================================================
-- Migration: Remove public.user_roles table and app_role enum dependency
-- Description:
--   Simplifies admin authorization to rely solely on JWT claims
--   (service_role or auth.jwt() -> 'app_metadata' ->> 'role' = 'admin_user')
--   instead of querying the redundant public.user_roles mapping table.
-- ==============================================================================

-- 1. Update public.is_admin() to remove the public.user_roles lookup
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
    );
$$;

COMMENT ON FUNCTION public.is_admin() IS
    'SECURITY DEFINER helper returning true when the caller is service_role or carries app_metadata.role = ''admin_user'' in their JWT.';

-- 2. Drop redundant role-mapping table (automatically drops its policies, indexes, and constraints)
DROP TABLE IF EXISTS public.user_roles;

-- 3. Drop unused app_role enum type
DROP TYPE IF EXISTS public.app_role;
