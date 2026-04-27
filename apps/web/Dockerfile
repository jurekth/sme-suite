# ==========================================================================
# SME Suite Web – Production Docker Image
# ==========================================================================
# Multi-stage build: Bun installs deps + Vite builds the SPA,
# then Caddy serves the static files.
# ==========================================================================

# ---------- Build stage ----------
FROM oven/bun:1.3.5 AS build

WORKDIR /app

COPY package.json bun.lock turbo.json ./
COPY apps/web/package.json ./apps/web/
COPY apps/server/package.json ./apps/server/
COPY apps/renderer/package.json ./apps/renderer/
COPY packages/ ./packages/

RUN bun install --frozen-lockfile

COPY apps/web/ ./apps/web/

RUN bun run --filter web build

# ---------- Runtime stage ----------
FROM caddy:2-alpine AS runtime

COPY --from=build /app/apps/web/dist /srv
COPY apps/web/Caddyfile /etc/caddy/Caddyfile

EXPOSE 3000

CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"]