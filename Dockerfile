# Standalone Next.js image for Azure Container Apps.
# The OpenRouter key is not baked in. Pass it at run time:
#   docker run --rm -p 3000:3000 -e OPENROUTER_API_KEY=... portfolio

FROM node:26.15.1-slim AS dependencies

WORKDIR /app

COPY package.json package-lock.json ./

RUN --mount=type=cache,target=/root/.npm \
  npm ci --no-audit --no-fund

FROM node:26.15.1-slim AS builder

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

FROM node:26.15.1-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY --from=builder --chown=node:node /app/public ./public

RUN mkdir .next && chown node:node .next

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# Set by the pipeline; /api/health reports it.
ARG GIT_SHA=dev
ENV GIT_SHA=$GIT_SHA

USER node

EXPOSE 3000

CMD ["node", "server.js"]
