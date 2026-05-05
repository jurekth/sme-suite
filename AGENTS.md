# Agentic Development Guide for `sme-suite`

## Purpose
Operational rules for AI agents working in this repository.

This repository is a monorepo managed with **Turbo** and **Bun**. It contains a web frontend (`apps/web`), a server (`apps/server`), and several shared packages (`packages/*`).

## Project Scope
**Description:** This project is a website builder designed to empower small businesses with a comprehensive suite of online tools.
**Goal:** Provide an intuitive platform for small business owners to create, manage, and grow their online presence without technical expertise.

## Source of Truth
- Product and scope decisions must follow `PRODUCT.md`.
- Visual design, component usage, and UX consistency must follow `DESIGN.md`.
- If implementation details conflict with assumptions, update work to match `PRODUCT.md` or ask the user.

## Agent skills

### Issue tracker

Issues and PRDs are tracked in GitHub Issues for `jurekth/sme-suite`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the canonical triage vocabulary mapped to this repo's GitHub labels, with `needs-review` as the evaluation inbox label. See `docs/agents/triage-labels.md`.

### Domain docs

This repo uses a single-context domain-doc layout. See `docs/agents/domain.md`.

## Hard Safety Rule: Database Migrations
- Agents must **never** run Drizzle/database migration commands on their own.
- Prohibited agent commands include (not exhaustive):
  - `bun run db:push`
  - `bun run db:generate`
  - `bun run db:migrate`
  - `bun run db:studio`
  - `drizzle-kit push|generate|migrate|studio`
- If schema changes are required:
  - Agent may edit schema files and prepare migration instructions.
  - Agent must stop and ask the user to run migration commands manually.

## 1. Build, Lint, and Test Commands

### Core Commands
- **Install Dependencies:** `bun install`
- **Development Server:** `bun run dev` (starts all apps via Turbo)
- **Build All:** `bun run build`
- **Type Check:** `bun run check-types`
- **Test All:** `bun run test`

### Specific Package Commands
Use `turbo` filters to target specific packages or apps.

**Web (`apps/web`):**
- **Dev:** `bun run dev:web` (or `turbo -F web dev`)
- **Build:** `turbo -F web build`
- **Type Check:** `turbo -F web check-types`

**Server (`apps/server`):**
- **Dev:** `bun run dev:server` (or `turbo -F server dev`)
- **Build:** `turbo -F server build`
- **Type Check:** `turbo -F server check-types`

**Database (`packages/db`):**
- `bun run db:generate`
- `bun run db:push`
- `bun run db:studio`
- `bun run db:migrate`
- Note: these commands are for manual user execution only (see migration safety rule above).

### Testing
- **Run all tests:** `bun run test`
- **Run a single test file (Bun default):** `bun test <path-to-file>`
- **Run a single test by name:** `bun test -t "test name"`

## 2. Code Style & Architecture Constraints

### Tech Stack
- **Runtime:** Bun
- **Monorepo:** Turbo
- **Language:** TypeScript (Strict mode enabled)
- **Frontend:** React 19, Vite, TanStack Router, TanStack Query, Tailwind CSS v4, Shadcn UI
- **Backend:** Hono, ORPC (OpenRPC), Better Auth
- **Database:** Drizzle ORM (PostgreSQL)
- **Validation:** Zod

### Imports & File Structure
- **Frontend (`apps/web`):**
  - Feature-first structure in `apps/web/src/features/<feature-name>/`.
  - Shared frontend code lives in:
    - `apps/web/src/components`
    - `apps/web/src/components/ui` (prefer `shadcn/ui`)
    - `apps/web/src/lib`
  - Aliases:
    - `@/*` -> `./src/*`
    - `@f/*` -> `./src/features/*`
  - Example: `import { LoginScreen } from "@f/auth/login-screen";`
- **API & Server split:**
  - API contracts and router definitions live in `packages/api`.
  - Server runtime implementation and handler wiring live in `apps/server`.
  - Do not duplicate contract schemas in `apps/server`.
- **Workspace Packages:** Always import shared code using workspace aliases (e.g., `@sme-suite/db`).
- **Extensions:** Use explicit file extensions in imports when required by module resolution.

### UI Constraint
- Prefer `shadcn/ui` primitives/components before introducing custom UI primitives.

### Formatting & Naming
- **Formatting:** Follow Prettier defaults (if present) or standard TypeScript formatting.
- **Naming:**
  - Files: `kebab-case`
  - Variables/Functions: `camelCase`
  - Components: `PascalCase`
  - Constants: `UPPER_SNAKE_CASE` or `camelCase` depending on usage
  - Database schemas: define in `packages/db/src/schema/` and export them

### TypeScript
- **Strict Mode:** Enabled (`"strict": true`); avoid `any` unless absolutely necessary.
- **Type Safety:** Use Zod for runtime validation, especially for API contracts (`@orpc/zod`).
- **Interfaces vs Types:** Use `interface` for extendable object definitions, `type` for unions/intersections.

### Database (Drizzle ORM)
- Schema definition lives in `packages/db/src/schema/`.
- Use `pgTable`.
- Use `serial` or `uuid` for primary keys.

### API (ORPC & Hono)
- Define contracts in `@sme-suite/api` or `packages/api`.
- Implement handlers in `apps/server`.
- Consume from the web app via `@orpc/client`.

### Error Handling
- **Backend:** Use Hono error handling middleware; throw specific errors mappable to HTTP status codes.
- **Frontend:** Use React Error Boundaries and TanStack Query `isError` / `error` states.

### Common Patterns
- Use functional React components with hooks (avoid class components).
- Use TanStack Query for server state; Zustand/Context for global client state.
- Use TanStack Router (see `apps/web/src/routeTree.gen.ts`).

## Delivery Practice
- Keep changes small and type-safe.
- Update docs when behavior or scope changes.
- **Always commit changes**; do not leave uncommitted work after meaningful updates.

## 3. Cursor / Copilot Rules
*(No specific Cursor or Copilot rules were found in `.cursor/rules/`, `.cursorrules`, or `.github/copilot-instructions.md`.)*

---
*Updated by opencode on Wed Jan 07 2026; merged and deduplicated with `AGENTS copy.md`.*
