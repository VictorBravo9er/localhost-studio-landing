# Database Migrations Management (Supabase)

This directory tracks the active database schema and all forward-compatible migrations for **R&V Studio**.

## Directory Structure
- `supabase/migrations/`: Incremental, timestamped SQL migration files tracking all DDL schema definitions.
  - [`20261017000001_initial_schema.sql`](file:///home/victor/antigravity/R&V/supabase/migrations/20261017000001_initial_schema.sql): First initial database schema migration defining `clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, and `automation_audit_logs`.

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

---

## Applied Migrations History

| Version | Migration File | Description | Created |
| :--- | :--- | :--- | :--- |
| `20261017000001` | [`20261017000001_initial_schema.sql`](file:///home/victor/antigravity/R&V/supabase/migrations/20261017000001_initial_schema.sql) | Initial tables: `clients`, `inbound_inquiries`, `outbound_leads`, `outbound_pitches`, `automation_audit_logs` + indexes | 2026-10-17 |
