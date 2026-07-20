# Klero

Klero is an all-in-one online operations platform for small businesses. Beyond a
website builder, it gives owners a focused workspace to create sites, manage
pages, control branding, publish content, capture leads through forms, run a
lightweight CRM pipeline, and understand visitor behavior through analytics —
so they can establish, manage, and grow their online presence without technical
expertise or custom development.

Product decisions live in `PRODUCT.md`. Design and UX decisions live in
`DESIGN.md`. Agent instructions live in `AGENTS.md`.

## Stack

- Bun, Turbo, and TypeScript
- React 19, Vite, TanStack Router, TanStack Query, Tailwind CSS v4, shadcn/ui
- Hono, ORPC, Better Auth
- Drizzle ORM and PostgreSQL
- Cloudflare R2/CDN, imgproxy, ClickHouse

## Getting Started

Install dependencies:

```bash
bun install
```

Start the full development stack:

```bash
bun run dev
```

By default, the web app runs at `http://localhost:3001` and the server runs at
`http://localhost:3000`.

## Database

This project uses PostgreSQL with Drizzle ORM. Configure local database
environment variables before running the server. Agents must not run database
migration or Drizzle commands; see `AGENTS.md` for the repository safety rule.

## Production deployment

See [the production deployment guide](docs/production-deployment.md) for the
Klero domain configuration, GitHub Actions variables and secrets, VPS
Infisical setup, and build verification.

## Project Structure

```text
sme-suite/
|-- apps/
|   |-- web/             # Frontend app
|   `-- server/          # Backend API
|-- packages/
|   |-- api/             # API contracts and routers
|   |-- auth/            # Authentication configuration and logic
|   |-- db/              # Database schema and queries
|   `-- editor-content/  # Shared website content model and rendering
|-- docs/
|   |-- agents/          # Per-repo skill configuration
|   `-- features/        # Feature notes and implementation scopes
|-- AGENTS.md            # Agentic development guide
|-- DESIGN.md            # Visual and UX source of truth
`-- PRODUCT.md           # Product scope source of truth
```

## Available Scripts

- `bun run dev`: start all applications in development mode
- `bun run build`: build all applications
- `bun run dev:web`: start only the web application
- `bun run dev:server`: start only the server
- `bun run check-types`: check TypeScript types across all apps
- `bun run test`: run the Bun test suite

Database scripts exist in `package.json`, but agents must not run them. The user
must run migration commands manually when schema changes are required.
