# Stage 1: Prune
FROM node:20-slim AS harvester
WORKDIR /app
# Turbo prune needs node to resolve the workspace graph correctly
RUN npm install -g turbo@2.6.3
COPY . .
RUN turbo prune server --docker

# Stage 2: Builder
FROM oven/bun:1.3.5 AS builder
WORKDIR /app

# Copy lockfile and pruned package.json files
COPY --from=harvester /app/out/json/ .
#COPY --from=harvester /app/out/bun.lockb ./bun.lockb

# Install dependencies using Bun
RUN bun install

# Copy source code
COPY --from=harvester /app/out/full/ .

# Build the server app
# Turbo will look for your turbo.json in the root and run the 'build' task
RUN bun x turbo run build --filter=server

# Stage 3: Runner
FROM oven/bun:1.3.5-slim AS runner
WORKDIR /app

# Non-root user for security
USER bun

# Copy bundled output and the specific server package.json
# Note: tsdown output is targeted based on your tsdown.config.ts
COPY --from=builder /app/apps/server/dist ./dist
COPY --from=builder /app/apps/server/package.json ./

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Start command
CMD ["bun", "run", "dist/index.mjs"]