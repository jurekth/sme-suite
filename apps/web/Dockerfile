# ==========================================================================
# SME Suite Web – Production Docker Image
# ==========================================================================
# Multi-stage build: Bun installs deps + Vite builds the SPA,
# then Caddy serves the static files.
# ==========================================================================

# ---------- Build stage ----------
FROM oven/bun:1.3.5 AS build

WORKDIR /app

ARG VITE_SERVER_URL
ARG VITE_PUBLIC_DOMAIN
ARG VITE_STRIPE_PUBLISHABLE_KEY

ENV VITE_SERVER_URL=$VITE_SERVER_URL
ENV VITE_PUBLIC_DOMAIN=$VITE_PUBLIC_DOMAIN
ENV VITE_STRIPE_PUBLISHABLE_KEY=$VITE_STRIPE_PUBLISHABLE_KEY

RUN missing="" \
  && if [ -z "$VITE_SERVER_URL" ]; then missing="$missing VITE_SERVER_URL"; fi \
  && if [ -z "$VITE_STRIPE_PUBLISHABLE_KEY" ]; then missing="$missing VITE_STRIPE_PUBLISHABLE_KEY"; fi \
  && if [ -n "$missing" ]; then echo "Missing required Vite build args for the web image:$missing. VITE_* values are baked into the browser bundle." >&2; exit 1; fi

COPY . .

RUN bun install --frozen-lockfile

RUN bun run --filter @sme-suite/web build

# ---------- Runtime stage ----------
FROM caddy:2-alpine AS runtime

COPY --from=build /app/apps/web/dist /srv
COPY apps/web/Caddyfile /etc/caddy/Caddyfile

EXPOSE 3000

CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"]
