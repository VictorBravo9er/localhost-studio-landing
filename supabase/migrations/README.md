# Database Migrations Management (Supabase)

This directory tracks the active database schema and all forward-compatible migrations for **LocalHost Studio**.

## Directory Structure

- `supabase/migrations/`: Incremental, timestamped SQL migration files tracking all DDL schema definitions.
  - [`20261017000001_initial_schema.sql`](./20261017000001_initial_schema.sql): First initial database schema migration defining `clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, and `automation_audit_logs`.

---

## Migration Protocol via `npx supabase`

To create and manage database migrations in this project:

### 1. Generating a new migration

Run:

```bash
npx supabase migration new <migration_name>
```
Or create a timestamped SQL file in `supabase/migrations/`:

```bash
touch supabase/migrations/$(date +%Y%m%d%H%M%S)_<migration_name>.sql
```

### 2. Applying migrations

To apply migrations against your local or linked Supabase project:

```bash
npx supabase db push
```
Or reset and run all migrations from scratch locally:

```bash
npx supabase db reset
```

### 3. Maintaining database descriptions (`COMMENT ON`)

Every migration that creates or modifies a database object—types, functions, tables, columns, indexes, constraints, or RLS policies—must include or update its corresponding PostgreSQL `COMMENT ON` statement in the same migration file so descriptions stay in sync across Supabase Studio, `psql`, and PostgREST OpenAPI specs.

---

## Applied Migrations History

| Version          | Migration File                                                                                                                             | Description                                                                                                                                                                            | Created    |
| :--------------- | :----------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------- |
| `20261017000001` | [`20261017000001_initial_schema.sql`](./20261017000001_initial_schema.sql)                                                                 | Initial tables: `clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs` + indexes                                                                | 2026-10-17 |
| `20261104163314` | [`20261104163314_add_admin_user_role_and_rls.sql`](./20261104163314_add_admin_user_role_and_rls.sql)                                       | Custom `admin_user` role, `user_roles` mapping, `is_admin()` security helper, RLS activation, and admin bypass policies                                                                | 2026-11-04 |
| `20261104172932` | [`20261104172932_create_admin_user_pg_role.sql`](./20261104172932_create_admin_user_pg_role.sql)                                           | Native PostgreSQL `admin_user` role with `BYPASSRLS` privileges and schema grants                                                                                                      | 2026-11-04 |
| `20261104172934` | [`20261104172934_seed_admin_users.sql`](./20261104172934_seed_admin_users.sql)                                                             | Admin user creation in `auth.users` with native role set to `admin_user`                                                                                                               | 2026-11-04 |
| `20261208214100` | [`20261208214100_create_portfolio_items_table.sql`](./20261208214100_create_portfolio_items_table.sql)                                     | Creates `portfolio_items` table, RLS policies, and seeds 3 founding client slots                                                                                                       | 2026-12-08 |
| `20261211173900` | [`20261211173900_harden_intake_rls_two_dev_auth_and_attribution.sql`](./20261211173900_harden_intake_rls_two_dev_auth_and_attribution.sql) | Revokes `anon` PII policies, adds dev attribution & lifecycle columns, seeds 2 dev accounts (`RickSnap`, `VictorBravo9er`)                                                             | 2026-12-11 |
| `20261220065400` | [`20261220065400_drop_user_roles_dependency.sql`](./20261220065400_drop_user_roles_dependency.sql)                                         | Updates `public.is_admin()` to check only JWT claims and drops `public.user_roles` and `public.app_role`                                                                               | 2026-12-20 |
| `20261220065500` | [`20261220065500_add_database_descriptions.sql`](./20261220065500_add_database_descriptions.sql)                                           | Adds PostgreSQL `COMMENT ON` descriptions for all `public` types, functions, tables, columns, indexes, constraints, and RLS policies                                                   | 2026-12-20 |
| `20261221153032` | [`20261221153032_simplify_is_admin_and_drop_admin_pg_role.sql`](./20261221153032_simplify_is_admin_and_drop_admin_pg_role.sql)             | Switches `is_admin()` to `SECURITY INVOKER`, wraps admin RLS policies in `(SELECT public.is_admin())`, resets `auth.users.role` to `authenticated`, and drops native `admin_user` role | 2026-12-21 |
| `20261221153900` | [`20261221153900_restrict_portfolio_public_read_to_anon.sql`](./20261221153900_restrict_portfolio_public_read_to_anon.sql)                 | Scopes `"Allow public read of published portfolio items"` to `anon` only to eliminate overlapping permissive `SELECT` policies for `authenticated` on `portfolio_items`                | 2026-12-21 |
