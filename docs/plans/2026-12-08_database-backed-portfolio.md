# PLAN-005: Database-Backed Portfolio & Removal of Self-Referential Entry

**Status:** 🟡 DRAFT  
**Owner(s):** VictorBravo9er  
**Created:** 2026-12-08  
**Last Updated:** 2026-12-08

---

## Objective

Move the portfolio items displayed on the public homepage (`#portfolio` section) from the hardcoded `SITE_CONFIG.portfolio` array in [`src/config/site.ts`](../../src/config/site.ts) into a dedicated Supabase PostgreSQL table, and remove the self-referential `localhost-studio` ("LocalHost Studio") entry.

---

## Scope & Proposed Changes

### 1. Database Schema & Migration (`supabase/migrations/`)

- Create a new migration via `npx supabase migration new create_portfolio_items_table`.
- Define `public.portfolio_items` table:
  - `id` (`uuid`, PK, `gen_random_uuid()`)
  - `slug` (`text`, unique, not null)
  - `title` (`text`, not null)
  - `category` (`text`, not null)
  - `location` (`text`, not null)
  - `status` (`text`, not null, check constraint e.g. `('live', 'founding-slot', 'archived')`)
  - `summary` (`text`, not null)
  - `tags` (`text[]`, not null, default `'{}'`)
  - `live_url` (`text`, nullable — optional link to deployed client site)
  - `sort_order` (`integer`, not null, default `0`)
  - `is_published` (`boolean`, not null, default `true`)
  - `created_at` (`timestamptz`, not null, default `now()`)
  - `updated_at` (`timestamptz`, not null, default `now()`)
- **RLS Policies**:
  - Public `SELECT` for `anon` and `authenticated` where `is_published = true`.
  - Full `INSERT` / `UPDATE` / `DELETE` restricted to `admin` role (matching existing admin RLS pattern).
- **Seed Data**:
  - Seed the 3 founding client slots (`founding-slot-1`, `founding-slot-2`, `founding-slot-3`).
  - Omit `localhost-studio` (no self-referential entry).

### 2. Frontend Data Layer & UI (`src/`)

- Remove `portfolio` from `SITE_CONFIG` in [`src/config/site.ts`](../../src/config/site.ts) (keep or move `PortfolioItem` type to a shared types/service module).
- Add a Supabase fetch helper (e.g., `fetchPublishedPortfolioItems()`) that queries `portfolio_items` ordered by `sort_order ASC, created_at ASC`.
- Update [`src/pages/HomePage.tsx`](../../src/pages/HomePage.tsx):
  - Fetch portfolio items from Supabase on mount with loading skeleton and explicit error/empty state (no mock fallback per `AGENTS.md` §3.3).
  - Update section heading copy from _"Our flagship build & first 3 founding-client slots"_ to reflect client work & founding slots.
  - Optionally render `live_url` link on `live` items.
- _(Optional / TBD)_ Admin management UI in [`src/pages/AdminPage.tsx`](../../src/pages/AdminPage.tsx) to create/edit/reorder/archive portfolio items.

### 3. Documentation Sync

- Update [`docs/systems/database-schema.md`](../systems/database-schema.md) with `portfolio_items` table and ERD.
- Update [`supabase/migrations/README.md`](../../supabase/migrations/README.md) with the new migration.

---

## Open Questions to Finalize

1. **Admin UI**: Should we include a Portfolio CRUD tab/section in `AdminPage.tsx` in this same plan, or keep this plan focused on the DB table + seed + `HomePage.tsx` fetch?
2. **Empty / Founding-Slot State**: Should `founding-slot-1..3` live in `portfolio_items` as seeded rows (so they can be replaced in-place as clients sign on), or only real client projects?
3. **Extra Fields**: Do we need `live_url` or `image_url` / `client_name` columns on `portfolio_items` now, or keep the schema minimal?
