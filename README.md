# LocalHost Studio

Agency platform and autonomous client intake engine for **LocalHost Studio**.

- **Frontend**: React 19, Vite 6, React Router v7, Tailwind CSS v4, Lucide Icons
- **Backend / Data**: Supabase (PostgreSQL, Row Level Security, Edge Functions)
- **Email & Automation**: Resend SDK, Gemini AI pitch generator

---

## Getting Started

### Local Development

```bash
pnpm install
pnpm run dev:local   # Starts local Supabase stack + Vite dev server (port 3001)
# or separately:
pnpm run db:start    # Starts local Supabase containers
pnpm run dev         # Starts Vite dev server at http://localhost:3001
```

For local Edge Function runtime testing (required for `generate-pitch` and `dispatch-pitch`):

```bash
pnpm exec supabase functions serve
```

---

## Available Commands

```bash
pnpm run check                  # Biome check
pnpm run lint                   # ESLint
pnpm run build                  # TypeScript typecheck & production build
pnpm run test                   # Vitest unit tests
pnpm run functions:check        # Deno type-check Edge Functions & _shared helpers
pnpm run db:reset               # Reset local DB (baseline migration + seed.sql)
pnpm run db:types               # Regenerate database.types.ts from local DB
pnpm run db:status              # Check remote migration status
pnpm run db:push                # Push migrations to remote DB
pnpm run functions:deploy:remote # Deploy Edge Functions to remote project
pnpm run docker:prod            # Optional local Nginx SPA preview container
```

---

## Documentation

Full architectural specifications and development roadmaps are tracked in [`docs/`](./docs/):

- **[Systems & Architecture](./docs/systems/)**: Architecture diagrams, data contracts, and local dev guides.
- **[Plans & Milestones](./docs/plans/)**: Sprint specifications and delivery tracking.
- **[Agent Operating Procedures](./AGENTS.md)**: Rules and protocols for AI pair programmers.
