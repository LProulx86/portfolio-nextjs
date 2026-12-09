# syntax=docker/dockerfile:1

# Node.js 26, as pinned in .nvmrc and decision 0002.
FROM node:26-slim AS base
WORKDIR /app
# Node.js 25 and later no longer include Corepack. pnpm follows packageManager.
RUN npm install -g corepack && corepack enable

# Tools to compile better-sqlite3 if no prebuilt binary matches.
FROM base AS builder-base
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Every dependency, to build the app.
FROM builder-base AS build
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build && pnpm content:build && pnpm stats:build

# Production dependencies only, for the final image.
FROM builder-base AS prod-deps
RUN pnpm install --frozen-lockfile --prod

# The image that runs on Fly: no compilers, no dev dependencies, no sources.
FROM node:26-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    NEXT_TELEMETRY_DISABLED=1
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/.next ./.next
COPY package.json next.config.ts ./
# The files next.config.ts imports.
COPY src/server/security/headers.ts ./src/server/security/headers.ts
# The fonts of the generated share image and icons (docs/seo.md).
COPY assets/fonts ./assets/fonts
# The app applies these migrations when it starts (src/instrumentation.ts).
COPY drizzle ./drizzle
# The content import and visit report scripts, run with fly ssh console
# (docs/content-import.md, docs/analytics.md).
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start"]
