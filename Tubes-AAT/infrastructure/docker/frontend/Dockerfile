FROM oven/bun:1-alpine AS base
WORKDIR /app

FROM base AS install
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile

FROM base AS development
COPY --from=install /app/node_modules ./node_modules
COPY . .
# Expose Vite port (default 5173)
EXPOSE 5173
CMD ["bun", "run", "dev", "--host"]
