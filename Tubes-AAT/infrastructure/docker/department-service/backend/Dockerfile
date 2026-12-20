FROM oven/bun:1-alpine AS base
WORKDIR /app

FROM base AS install
COPY package.json bun.lock* ./
RUN bun install 

FROM base AS production
RUN addgroup -g 1001 -S bunjs && adduser -S bunjs -u 1001
COPY --from=install /app/node_modules ./node_modules
COPY . .
RUN chown -R bunjs:bunjs /app
USER bunjs
EXPOSE 3002
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 CMD wget --no-verbose --tries=1 --spider http://localhost:3002/health || exit 1
CMD ["sh", "-c", "echo 'Waiting for database...' && sleep 5 && until bunx drizzle-kit migrate 2>/dev/null; do echo 'Retrying migration...'; sleep 2; done && echo 'Migrations complete' && echo 'Starting server...' && bun run --watch src/server.ts"]
