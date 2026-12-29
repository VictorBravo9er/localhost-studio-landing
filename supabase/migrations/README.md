# Database Migrations Management (Supabase)

This directory tracks the active database schema and all forward-compatible migrations for **LocalHost Studio**.

## Directory Structure

- `supabase/migrations/`: Incremental, timestamped SQL migration files tracking all DDL schema definitions.
  - [`20261228000001_baseline_schema.sql`](./20261228000001_baseline_schema.sql): Squashed baseline schema migration defining the 8 PostgreSQL enums, 6 core tables (`clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `portfolio_items`, `automation_audit_logs`), indexes, `public.is_admin()`, and RLS policies.

---

## Migration Protocol via `pnpm exec supabase`

To create and manage database migrations in this project:

### 1. Generating a new migration

Run:

```bash
pnpm exec supabase migration new <migration_name>
```
Or create a timestamped SQL file in `supabase/migrations/`:

```bash
touch supabase/migrations/$(date +%Y%m%d%H%M%S)_<migration_name>.sql
```

### 2. Applying migrations

To apply migrations against your local or remote Supabase project:

```bash
pnpm exec supabase db push
```
Or reset and run all migrations from scratch locally:

```bash
pnpm exec supabase db reset
```

### 3. Maintaining database descriptions (`COMMENT ON`)

Keep concise PostgreSQL `COMMENT ON` descriptions for enums, tables, functions, and non-obvious columns when adding or modifying them (per [ADR-0005](../../docs/adr/0005-simplify-supabase-stack.md); comments on individual indexes, constraints, and policies are no longer required).

---

## Applied Migrations History

| Version          | Migration File                                                               | Description                                                                                                                                                                       | Created    |
| :--------------- | :--------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------- |
| `20261228000001` | [`20261228000001_baseline_schema.sql`](./20261228000001_baseline_schema.sql) | Squashed baseline replacing the 10 historical migrations (`20261017000001`–`20261221153900`): `pgcrypto`, 8 enums, 6 tables, 6 indexes, `SECURITY INVOKER` `is_admin()`, and RLS. | 2026-12-28 |
