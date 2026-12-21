-- ==============================================================================
-- Migration: Restrict public read policy on portfolio_items to anon
-- Description:
--   1. Scopes "Allow public read of published portfolio items" to TO anon only
--      (authenticated users are strictly admins covered by "Admin full access
--      on portfolio_items"), resolving the multiple_permissive_policies lint
--      for authenticated SELECT on public.portfolio_items.
--   2. Updates the PostgreSQL COMMENT ON POLICY description to match.
-- ==============================================================================

DROP POLICY IF EXISTS "Allow public read of published portfolio items" ON public.portfolio_items;
CREATE POLICY "Allow public read of published portfolio items"
    ON public.portfolio_items
    FOR SELECT
    TO anon
    USING (is_published = true);

COMMENT ON POLICY "Allow public read of published portfolio items" ON public.portfolio_items IS
    'Allows anon visitors to read published portfolio items (is_published = true); authenticated admin users use "Admin full access on portfolio_items".';
