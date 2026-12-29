-- ==============================================================================
-- Grant table-level privileges to authenticated role (RLS-gated via is_admin)
-- ==============================================================================
-- PostgreSQL requires explicit table-level GRANTs in addition to RLS policies.
-- All 6 tables have RLS enabled with `FOR ALL TO authenticated` policies that
-- enforce `(SELECT public.is_admin())`, so non-admin authenticated users remain
-- blocked at the row level.

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.clients,
    public.inbound_inquiries,
    public.outbound_leads,
    public.outbound_pitches,
    public.portfolio_items,
    public.automation_audit_logs
TO authenticated;
