# ==========================================================================
# SME Suite Server – Production Docker Image
# ==========================================================================
# Multi-stage build using Bun. Installs workspace deps, runs tsdown,
# and produces a minimal runtime image.
# ==========================================================================

# ---------- Build stage ----------
FROM oven/bun:1.3.5 AS build

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package.json bun.lock ./
COPY apps/server/package.json ./apps/server/
COPY packages/ ./packages/

RUN bun install --frozen-lockfile

# Copy source code
COPY apps/server/ ./apps/server/

# Build the server bundle (tsdown bundles @sme-suite/* workspace deps)
RUN bun run --filter @sme-suite/server build

# ---------- Runtime stage ----------
FROM oven/bun:1.3.5 AS runtime

WORKDIR /app

# Copy only the built output
COPY --from=build /app/apps/server/dist ./dist

# Copy package.json for version info
COPY --from=build /app/apps/server/package.json ./package.json

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["bun", "run", "dist/index.js"]