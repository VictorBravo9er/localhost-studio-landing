# PLAN-009: Remove `public.user_roles` Dependency in Favor of `app_metadata` Claims

> **Related ADR:** [ADR-0004](../adr/0004-remove-user-roles-table-in-favor-of-app-metadata.md)

**Status:** 🔵 IN PROGRESS  
**Owner(s):** RickSnap, VictorBravo9er  
**Created:** 2026-12-21  
**Last Updated:** 2026-12-21

---

## Objective

Remove the redundant `public.user_roles` table and `public.app_role` enum so `public.is_admin()` relies exclusively on JWT `service_role` and `app_metadata.role = 'admin_user'` claims, unblocking `20261220065500_add_database_descriptions.sql` on remote deployment.

---

## Checklist

- [x] Add migration [`20261220065400_drop_user_roles_dependency.sql`](../../supabase/migrations/20261220065400_drop_user_roles_dependency.sql) to update `public.is_admin()` and drop `public.user_roles` and `public.app_role`.
- [x] Update [`20261220065500_add_database_descriptions.sql`](../../supabase/migrations/20261220065500_add_database_descriptions.sql) to remove `COMMENT ON` statements for `app_role`, `user_roles`, its indexes, constraints, and RLS policy.
- [x] Author [ADR-0004](../adr/0004-remove-user-roles-table-in-favor-of-app-metadata.md) and link it from this plan.
- [ ] Run `pnpx supabase migration up --remote` to verify all migrations apply cleanly.
- [ ] Audit remaining references to `user_roles` across Edge Functions, frontend code, `supabase/migrations/README.md`, and `docs/systems/database-schema.md`.
- [ ] Remove any remaining application-level references to `user_roles` and mark this plan `🟣 COMPLETED`.
