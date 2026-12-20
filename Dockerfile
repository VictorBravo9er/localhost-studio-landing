# 1. Base stage — pinned digest for reproducibility
FROM busybox:1.37.0-musl@sha256:fc6dddc4c44b1bfe37f41cae8e67d1693828e8f42a91862816d7953e2c9d3f23 AS busybox

FROM node:24-slim@sha256:3638d9a6fe4030bd716be989438248074489337ba3275657f93595428be4fc03 AS base

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@11.3.0 --activate

# Create required directories before switching users
RUN mkdir -p /app/node_modules /app/dist /app/logs

# 2. Inject Supabase build-time args (Vite bakes these into the static bundle)
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ENV VITE_SUPABASE_URL=${VITE_SUPABASE_URL}
ENV VITE_SUPABASE_PUBLISHABLE_KEY=${VITE_SUPABASE_PUBLISHABLE_KEY}


# 3. Dependency installation stage
FROM base AS prep

# Switch to the built-in non-root 'node' user (UID 1000)
RUN chown -R node:node /app
USER node

# Copy dependency manifests first for layer caching
# pnpm-workspace.yaml must be included so pnpm reads the allowBuilds list
# (e.g. esbuild: true) inside the container — without it pnpm blocks postinstall scripts.
# scripts/setup-git-hooks.mjs is required because package.json's `prepare` script invokes it.
COPY --chmod=0555 package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chmod=0555 scripts/setup-git-hooks.mjs ./scripts/setup-git-hooks.mjs
RUN pnpm install --frozen-lockfile


# 4. Full build stage — produces /app/dist
FROM prep AS build

COPY --chmod=0555 . .
RUN pnpm run build


# 5. Development runtime stage — Vite HMR dev server
FROM prep AS dev

# Inject wget for healthcheck (from busybox)
COPY --from=busybox /bin/wget /bin/wget

ENV FRONTEND_PORT=3000
ENV VITE_LOGS_DIR=/app/logs
EXPOSE ${FRONTEND_PORT}

HEALTHCHECK --interval=60s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:${FRONTEND_PORT}/ || exit 1

CMD ["sh", "-c", "exec pnpm run dev -- --host 0.0.0.0 --port ${FRONTEND_PORT}"]


# 6. Production runtime stage — Nginx static serving
FROM nginx:stable-alpine AS prod

# Copy Vite build output
COPY --chmod=0555 --chown=nginx:nginx --from=build /app/dist /usr/share/nginx/html
# Copy Nginx template (env-substituted at container startup)
COPY --chmod=0444 --chown=nginx:nginx default.conf.template /etc/nginx/templates/default.conf.template

ENV FRONTEND_PORT=3000
EXPOSE ${FRONTEND_PORT}

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:${FRONTEND_PORT}/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
