# Systems & Architecture Documentation

This directory contains system architectures, integration patterns, and data contracts for **LocalHost Studio**.

> [!IMPORTANT]
> **Agent & Developer Rule**:
> 1. Read documents in this folder before inspecting or altering source files in `src/`.
> 2. Any architecture-altering changes, new integrations, or schema migrations must be documented here immediately.

---

## Documents Index

| Document                                            | Topic                        | Description                                               | Last Updated |
| :-------------------------------------------------- | :--------------------------- | :-------------------------------------------------------- | :----------- |
| [Architecture Overview](./architecture-overview.md) | Architecture Overview        | High-level system topology, tech stack, and data flows    | 2026-10-17   |
| [Database Schema & Models](./database-schema.md)    | Database Schema & Models     | Supabase PostgreSQL schema, RLS policies, and tables      | 2026-10-17   |
| [Autonomous Pipelines](./autonomous-pipelines.md)   | Autonomous Intake & Outreach | Inbound review loop and Outbound Agentic LLM Pitch Engine | 2026-10-17   |
