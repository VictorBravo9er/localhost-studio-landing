# Architecture Decision Records (ADRs) (`docs/adr/`)

This directory maintains immutable records of architectural and technical decisions made for **R&V**.

---

## 🗺️ Master Decision Log

| ADR #    | Date       | Title                                                                                                                              | Status      | Chosen Option                                  |
| :------- | :--------- | :--------------------------------------------------------------------------------------------------------------------------------- | :---------- | :--------------------------------------------- |
| **0001** | 2026-12-08 | [Initial System Architecture](0001-initial-architecture.md)                                                                        | 🟢 Accepted | Standardized Modular Tiering                   |
| **0002** | 2026-12-08 | [Centralized Site Configuration for Repeated Brand & Contact Variables](0002-centralized-site-config-variables.md)                 | 🟢 Accepted | Centralized `site` config module               |
| **0003** | 2026-12-11 | [Two-User Admin Authentication, Edge-Only Intake & Dev Approval Attribution](0003-admin-auth-and-secure-intake-pipeline.md)        | 🟢 Accepted | Supabase Auth 2-user gate + Edge-only intake   |
| **0004** | 2026-12-21 | [Remove `public.user_roles` Table in Favor of `app_metadata` JWT Claims](0004-remove-user-roles-table-in-favor-of-app-metadata.md) | 🟢 Accepted | JWT `app_metadata.role` single source of truth |
| **0005** | 2026-12-28 | [Simplify Supabase Schema Lifecycle, Edge Functions, and CLI Tooling](0005-simplify-supabase-stack.md)                             | 🟢 Accepted | Baseline squash, `_shared/email.ts`, plain CLI |

---

## 📖 ADR Operating Guidelines

1. **Why Over How**: ADRs preserve _why_ a technology, framework, or architectural pattern was chosen over alternatives to prevent circular debates. Step-by-step implementation tasks belong in `docs/plans/`.
2. **Immutability**: Once an ADR is marked `Accepted`, its historical text is never edited. If the decision changes, author a new ADR that explicitly marks the earlier one as `Superseded`.
3. **Numbering**: Files are strictly four-digit sequential: `NNNN-short-slug.md`.
