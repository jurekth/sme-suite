# ==========================================================================
# SME Suite Server – Production Docker Image
# ==========================================================================
# Multi-stage build using Bun. Copies full monorepo for workspace resolution,
# runs tsdown, and produces a minimal runtime image.
# ==========================================================================

# ---------- Build stage ----------
FROM oven/bun:1.3.5 AS build

WORKDIR /app

COPY . .

RUN bun install --frozen-lockfile

RUN bun run --filter @sme-suite/server build

# ---------- Runtime stage ----------
FROM oven/bun:1.3.5 AS runtime

WORKDIR /app

COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/apps/server/dist ./dist
COPY --from=build /app/apps/server/package.json ./package.json

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["bun", "run", "dist/index.mjs"]
