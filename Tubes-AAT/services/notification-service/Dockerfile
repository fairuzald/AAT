FROM oven/bun:1.0 AS base
WORKDIR /app

# Install dependencies
COPY package.json ./
# COPY bun.lockb ./
RUN bun install

# Copy source
COPY . .

# Build
RUN bun run build

# Production image
FROM oven/bun:1.0 AS production
WORKDIR /app

COPY --from=base /app/package.json ./
COPY --from=base /app/bun.lockb ./
COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/dist ./dist
# We might need migrations or src if running ts directly, but build outputs js?
# Main points to src/server.ts. Build outputs to dist.
# But existing services seem to run ts with bun in dev.
# For production, we usually run build.
# Let's check package.json "start" script: "bun run src/server.ts".
# So it runs TS directly.
# We should copy src then.

COPY --from=base /app/src ./src
COPY --from=base /app/drizzle.config.ts ./

ENV NODE_ENV=production
EXPOSE 3005

CMD ["bun", "run", "src/server.ts"]
