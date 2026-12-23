# Next.js compiled ahead of time into one executable, for Azure Container Apps.
# Node builds the site; `bun compile` turns the standalone server into the binary that runs it.
# The OpenRouter key is not baked in. Pass it at run time:
#   docker run --rm -p 3000:3000 -e OPENROUTER_API_KEY=... portfolio

FROM node:26.15.1-alpine AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
  npm ci --no-audit --no-fund

FROM node:26.15.1-alpine AS builder

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# `bun compile` is experimental, so the version is pinned.
FROM oven/bun:1.5.0-alpine AS compiler

WORKDIR /app

COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Next.js loads pages by paths built at run time, so they are listed as entry points.
RUN bun compile ./server.js ".next/server/**/*.js" --asset .next --asset public --outfile /out/server

FROM alpine:3.24 AS runner

RUN apk add --no-cache libstdc++ libgcc && adduser -D -H app

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=compiler /out/server ./server

# Set by the pipeline; /api/health reports it.
ARG GIT_SHA=dev
ENV GIT_SHA=$GIT_SHA

USER app

EXPOSE 3000

CMD ["./server"]
