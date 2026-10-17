# AGENTS.md

Welcome to the **R&V Studio** project. This file establishes standard operating procedures and mandatory behaviors for AI agents and automated assistants working in this repository.

---

## 1. Context & Architecture-First Rule (Mandatory)

Before inspecting source code, writing implementations, or making assumptions:
1. **Always read system documentation first**:
   - Inspect [`./systems/`](file:///home/victor/antigravity/R&V/systems) before reviewing or reading any files under `src/` or code directories.
   - The documentation in [`./systems/`](file:///home/victor/antigravity/R&V/systems) contains the authoritative architectural patterns, domain models, integrations, and contracts.
2. **Mandatory Documentation Synchronization**:
   - Whenever any architectural, schema, or system-level modification is planned or executed, you **must** update the relevant documentation in [`./systems/`](file:///home/victor/antigravity/R&V/systems).
   - Never leave architectural changes undocumented.

---

## 2. Project Directory Structure & Artifacts

- **[`./plans/`](file:///home/victor/antigravity/R&V/plans)**:
  - Contains incremental technical plans, task specifications, and implementation roadmaps (e.g., `PLAN-001-...md`).
  - Refer to [`./plans/README.md`](file:///home/victor/antigravity/R&V/plans/README.md) for current status tracking, ownership, and milestone checklists.
- **[`./systems/`](file:///home/victor/antigravity/R&V/systems)**:
  - Contains system design documents, architectural diagrams, API contracts, database schemas, and integration specifications.
  - Must remain in sync with real implementation.
- **`src/`** (Next.js Application):
  - Next.js application code (pages/app router, components, SDK services, server actions/routes).

---

## 3. Workflow Protocol

1. **Orientation**:
   - Check [`./plans/README.md`](file:///home/victor/antigravity/R&V/plans/README.md) to understand current sprint milestones and active plans.
   - Review related design files in [`./systems/`](file:///home/victor/antigravity/R&V/systems).
2. **Implementation**:
   - Follow Next.js, TypeScript, and Tailwind CSS best practices as outlined in the system and plan documents.
3. **Synchronization**:
   - If an implementation alters architecture, interfaces, or system constraints, immediately reflect the change in [`./systems/`](file:///home/victor/antigravity/R&V/systems).
   - Update checklist items in the corresponding plan in [`./plans/`](file:///home/victor/antigravity/R&V/plans).
