# Build stage
FROM oven/bun:1.3.5-alpine AS builder

WORKDIR /app

# Copy package files
COPY package.json bun.lock ./
COPY apps/server/package.json ./apps/server/
COPY packages/config/package.json ./packages/config/
COPY packages/env/package.json ./packages/env/

# Install dependencies
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Build the server
RUN cd apps/server && bun run build

# Production stage
FROM oven/bun:1.3.5-alpine AS runner

WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S hono -u 1001

# Copy built artifacts and dependencies
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/server/dist ./dist
COPY --from=builder /app/apps/server/package.json ./
COPY --from=builder /app/packages ./packages

# Set ownership
RUN chown -R hono:nodejs /app

USER hono

EXPOSE 3000

ENV NODE_ENV=production

CMD ["bun", "run", "start"]
