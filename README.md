# LocalHost Studio

Agency platform and autonomous client intake engine for **LocalHost Studio**.

- **Frontend**: React 19, Vite 6, React Router v7, Tailwind CSS v4, Lucide Icons
- **Backend / Data**: Supabase (PostgreSQL, Row Level Security, Edge Functions)
- **Email & Automation**: Resend SDK, Gemini AI pitch generator

---

## Getting Started

### Local Development (Direct)

```bash
pnpm install
make dev
# or: pnpm run dev
```

Runs the Vite dev server at `http://localhost:5173`.

### Local Docker Stack (Vite + Supabase Lifecycle)

```bash
make docker-dev
```

Spins up the rootless Docker dev stack with local Supabase and Vite HMR.

---

## Available Commands

```bash
make check        # Run linter
make build        # TypeScript typecheck & production build
make test         # Run test suites
make dev          # Start local Vite dev server
make docker-dev   # Start containerized dev stack
make docker-prod  # Build and serve production container
```

---

## Documentation

Full architectural specifications and development roadmaps are tracked in [`docs/`](./docs/):

- **[Systems & Architecture](./docs/systems/)**: Architecture diagrams, data contracts, and local dev guides.
- **[Plans & Milestones](./docs/plans/)**: Sprint specifications and delivery tracking.
- **[Agent Operating Procedures](./AGENTS.md)**: Rules and protocols for AI pair programmers.
