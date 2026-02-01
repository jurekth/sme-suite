# Agentic Development Guide for `sme-suite`

This repository is a monorepo managed with **Turbo** and **Bun**. It contains a web frontend (`apps/web`), a server (`apps/server`), and several shared packages (`packages/*`).

## Project Scope
**Description:** This project is a website builder designed to empower small businesses with a comprehensive suite of online tools.
**Goal:** Provide an intuitive platform for small business owners to create, manage, and grow their online presence without technical expertise.

## 1. Build, Lint, and Test Commands

### Core Commands
- **Install Dependencies:** `bun install`
- **Development Server:** `bun run dev` (starts all apps via Turbo)
- **Build All:** `bun run build`
- **Type Check:** `bun run check-types`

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
- **Generate Migrations:** `bun run db:generate`
- **Push Schema:** `bun run db:push`
- **Studio:** `bun run db:studio`
- **Migrate:** `bun run db:migrate`

### Testing
*Note: No explicit test scripts were found in the root `package.json` at the time of writing. If tests are added, they should follow the pattern `bun test` or `turbo test`.*

- **Run a single test file (Bun default):** `bun test <path-to-file>`
- **Run a single test by name:** `bun test -t "test name"`

## 2. Code Style & Guidelines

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
  - **Feature-Based Structure:** Code should be organized by feature in `apps/web/src/features/` (e.g., `features/auth/login-screen.tsx`).
  - **Aliases:**
    - `@/*` -> `./src/*` (Root src)
    - `@f/*` -> `./src/features/*` (Features directory)
    - **Example:** `import { LoginScreen } from "@f/auth/login-screen";`
- **Workspace Packages:** Always import shared code using the workspace alias (e.g., `import { db } from "@sme-suite/db"`).
- **Extension:** Use explicit file extensions in imports if required by module resolution (e.g., `.js` or `.ts` depending on config), though `verbatimModuleSyntax` is enabled.

### Formatting & Naming
- **Formatting:** Follow Prettier defaults (if present) or standard TypeScript formatting.
- **Naming:**
  - **Files:** `kebab-case` (e.g., `user-profile.tsx`, `schema.ts`).
  - **Variables/Functions:** `camelCase`.
  - **Components:** `PascalCase`.
  - **Constants:** `UPPER_SNAKE_CASE` or `camelCase` depending on usage.
  - **Database Schemas:** Define schemas in `packages/db/src/schema/` and export them.

### TypeScript
- **Strict Mode:** Enabled (`"strict": true`). No `any` unless absolutely necessary.
- **Type Safety:** Use Zod for runtime validation, especially for API contracts (`@orpc/zod`).
- **Interfaces vs Types:** Use `interface` for object definitions that might be extended, `type` for unions/intersections.

### Database (Drizzle ORM)
- **Schema Definition:** located in `packages/db/src/schema/`.
- **Tables:** Use `pgTable`.
- **Keys:** Use `serial` or `uuid` for primary keys.
- **Migrations:** Always generate migrations after schema changes (`bun run db:generate`).

### API (ORPC & Hono)
- **Contracts:** Define API contracts in `@sme-suite/api` or `apps/server` using ORPC.
- **Implementation:** Implement handlers in `apps/server`.
- **Client:** Consume via `@orpc/client` in `apps/web`.

### Error Handling
- **Backend:** Use Hono's error handling middleware. Throw specific errors that can be mapped to HTTP status codes.
- **Frontend:** Use Error Boundaries (React) and TanStack Query's `isError` / `error` states.

### Common Patterns
- **React Components:** Functional components with hooks. Avoid class components.
- **State Management:** TanStack Query for server state, Zustand/Context for global client state.
- **Routing:** TanStack Router with file-based routing or code-based configuration (see `apps/web/src/routeTree.gen.ts`).

## 3. Cursor / Copilot Rules
*(No specific Cursor or Copilot rules were found in `.cursor/rules/`, `.cursorrules`, or `.github/copilot-instructions.md`.)*

---
*Updated by opencode on Wed Jan 07 2026*
