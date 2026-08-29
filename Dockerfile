FROM node:20-bookworm-slim AS base

# Debian uses glibc, matching Rollup's GNU Linux binary
RUN npm install -g pnpm@10

WORKDIR /app

# Copy workspace manifests for dependency install
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./

# Copy all packages (needed for workspace linking)
COPY lib/ lib/
COPY artifacts/ artifacts/
COPY scripts/ scripts/
COPY tsconfig.base.json tsconfig.json ./

# Install dependencies
RUN pnpm install --frozen-lockfile --include=optional

# Build lib packages first (needed by both frontend and backend)
RUN pnpm run typecheck:libs

# Build frontend (set BASE_PATH for Vite)
ENV BASE_PATH=/
ENV NODE_ENV=production
RUN pnpm --filter @workspace/festa-cinema run build

# Build backend
RUN pnpm --filter @workspace/api-server run build

# Expose port (Railway sets PORT at runtime)
EXPOSE 8080

# Start server
CMD ["node", "--enable-source-maps", "artifacts/api-server/dist/index.mjs"]
