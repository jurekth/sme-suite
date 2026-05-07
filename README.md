# SME Suite

SME Suite is a website builder for small businesses. It gives owners a focused
workspace for creating sites, managing pages, controlling branding, publishing
content, and growing their online presence without needing technical expertise.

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

The server only accepts browser requests from origins listed in `CORS_ORIGIN`.
For local development, set it to `http://localhost:3001`; if you need both a
deployed app and the local app to call the same server, use a comma-separated
list such as `https://jrth.dev,http://localhost:3001`.

## Database

This project uses PostgreSQL with Drizzle ORM. Configure local database
environment variables before running the server. Agents must not run database
migration or Drizzle commands; see `AGENTS.md` for the repository safety rule.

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
