# ==========================================================================
# SME Suite Renderer – Production Docker Image
# ==========================================================================
# Serves published sites as static HTML. Lightweight: no Stripe, no auth,
# no ClickHouse — only DB reads, media URL resolution, and React SSR.
# ==========================================================================

FROM oven/bun:1.3.5

WORKDIR /app

COPY . .

RUN bun install --frozen-lockfile

ENV NODE_ENV=production
ENV PORT=3003

EXPOSE 3003

CMD ["bun", "run", "apps/renderer/src/index.tsx"]
