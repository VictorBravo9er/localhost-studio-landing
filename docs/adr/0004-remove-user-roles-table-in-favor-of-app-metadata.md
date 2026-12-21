# ADR-0004: Remove `public.user_roles` Table in Favor of `app_metadata` JWT Claims

**Status:** 🟢 Accepted  
**Date:** 2026-12-21  
**Deciders:** RickSnap, VictorBravo9er  
**Amends:** [ADR-0003](./0003-admin-auth-and-secure-intake-pipeline.md)

---

## Context

Under [ADR-0003](./0003-admin-auth-and-secure-intake-pipeline.md), admin authorization used a dual source of truth:

1. `auth.users.raw_app_meta_data` (`app_metadata.role = 'admin_user'`) checked directly from the caller's JWT.
2. A separate `public.user_roles` mapping table (with `public.app_role` enum) queried inside `public.is_admin()`.

Because LocalHost Studio intentionally restricts admin access to exactly two seeded co-founder accounts (`ricksnap@localhoststudio.app` and `victorbravo9er@localhoststudio.app`), maintaining a separate `public.user_roles` table created unnecessary schema complexity, an extra table lookup on every RLS evaluation, and migration drift (a missing `"Admins can view and manage user roles"` policy blocked `20261220065500_add_database_descriptions.sql` on remote deployment).

---

## Decision

1. **Single Source of Truth via JWT `app_metadata`**:
   - Rely exclusively on `auth.jwt() ->> 'role' = 'service_role'` and `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin_user'` inside `public.is_admin()`.
2. **Drop Redundant Database Objects**:
   - Drop `public.user_roles` (along with its RLS policies, indexes, and constraints) and `public.app_role`.

---

## Consequences

- **Positive**: Eliminates dual-source-of-truth drift, removes a per-query `EXISTS` lookup in RLS checks, simplifies migrations, and unblocks remote deployment of `20261220065500_add_database_descriptions.sql`.
- **Trade-offs**: Role changes in `auth.users.raw_app_meta_data` take effect on the next JWT refresh rather than immediately inside the database. If multi-role RBAC is ever needed in the future, a new ADR can introduce a dedicated roles table.
