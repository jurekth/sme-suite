# ==========================================================================
# SME Suite Server – Production Docker Image
# ==========================================================================
# Bun runs TypeScript natively — no bundling needed. Install workspace
# dependencies and run the source directly, exactly like local dev.
# ==========================================================================

FROM oven/bun:1.3.5

WORKDIR /app

COPY . .

RUN bun install --frozen-lockfile

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["bun", "run", "apps/server/src/index.ts"]
