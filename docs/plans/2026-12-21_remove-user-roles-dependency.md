# PLAN-009: Remove `public.user_roles` Dependency in Favor of `app_metadata` Claims

> **Related ADR:** [ADR-0004](../adr/0004-remove-user-roles-table-in-favor-of-app-metadata.md)

**Status:** 🟣 COMPLETED  
**Owner(s):** RickSnap, VictorBravo9er  
**Created:** 2026-12-21  
**Last Updated:** 2026-12-21

---

## Objective

Simplify admin authorization to a single source of truth — `app_metadata.role = 'admin_user'` in JWT claims — removing the redundant `public.user_roles` table, `public.app_role` enum, dead Edge Function fallbacks, and unnecessary `BYPASSRLS` overlap.

---

## Checklist

- [x] Add migration [`20261220065400_drop_user_roles_dependency.sql`](../../supabase/migrations/20261220065400_drop_user_roles_dependency.sql) to update `public.is_admin()` and drop `public.user_roles` and `public.app_role`.
- [x] Restore the 5 `"Admin full access on ..."` RLS policies (dropped by `20261104172932_create_admin_user_pg_role.sql`) in [`20261211173900_harden_intake_rls_two_dev_auth_and_attribution.sql`](../../supabase/migrations/20261211173900_harden_intake_rls_two_dev_auth_and_attribution.sql).
- [x] Update [`20261220065500_add_database_descriptions.sql`](../../supabase/migrations/20261220065500_add_database_descriptions.sql) to remove `COMMENT ON` statements for `app_role`, `user_roles`, its indexes, constraints, and RLS policy, and remove the temporary `IF EXISTS` policy guard.
- [x] Author [ADR-0004](../adr/0004-remove-user-roles-table-in-favor-of-app-metadata.md) and link it from this plan.
- [x] Run `pnpx supabase db reset --remote --yes` and verify all 7 RLS policies exist on remote via `pg_policies`.
- [x] Remove the dead `user_roles` fallback query in [`supabase/functions/_shared/adminAuth.ts`](../../supabase/functions/_shared/adminAuth.ts).
- [x] Simplify `public.is_admin()` to `SECURITY INVOKER` (it only reads `auth.jwt()`), and optionally wrap policy checks in `(SELECT public.is_admin())`.
- [x] Decide whether to keep or remove the redundant native Postgres `admin_user` (`BYPASSRLS`) role so `auth.users.role` stays `'authenticated'`. (Removed in [`20261221153032_simplify_is_admin_and_drop_admin_pg_role.sql`](../../supabase/migrations/20261221153032_simplify_is_admin_and_drop_admin_pg_role.sql).)
- [x] Clean up stale `user_roles` references in [`supabase/schemas/schema.public.sql`](../../supabase/schemas/schema.public.sql), [`supabase/seed.sql`](../../supabase/seed.sql), [`supabase/migrations/README.md`](../../supabase/migrations/README.md), and [`docs/systems/database-schema.md`](../systems/database-schema.md).
- [x] Re-verify with a clean reset and mark this plan `🟣 COMPLETED`. (Applied `20261221153032` via `supabase db push --remote --yes`, verified `pg_policies`, `pg_roles`, `is_admin()`, and `auth.users`, and regenerated `database.types.ts`; Docker was not running for `db_dump.py`.)
