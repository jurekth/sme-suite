# ==========================================================================
# SME Suite Web – Production Docker Image
# ==========================================================================
# Multi-stage build: Bun installs deps + Vite builds the SPA,
# then Caddy serves the static files.
# ==========================================================================

# ---------- Build stage ----------
FROM oven/bun:1.3.5 AS build

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package.json bun.lock ./
COPY apps/web/package.json ./apps/web/
COPY packages/ ./packages/

RUN bun install --frozen-lockfile

# Copy source code
COPY apps/web/ ./apps/web/

# Build the web app (Vite produces dist/)
RUN bun run --filter web build

# ---------- Runtime stage ----------
FROM caddy:2-alpine AS runtime

# Copy the built SPA into Caddy's serve directory
COPY --from=build /app/apps/web/dist /srv

# Caddyfile for serving the SPA (handles client-side routing)
COPY apps/web/Caddyfile /etc/caddy/Caddyfile

EXPOSE 3000

CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"]