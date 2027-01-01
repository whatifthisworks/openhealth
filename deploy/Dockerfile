FROM node:24-bookworm-slim AS demo
WORKDIR /src
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json vite.config.ts ./
COPY shared/ shared/
COPY modules/ modules/
COPY web/ web/
RUN npm run build:demo && npm run build:design-system

FROM node:24-bookworm-slim AS docs
ENV NEXT_TELEMETRY_DISABLED=1 OPENHEALTH_ZULASSUNG_URL=https://governance.openhealth.whatifthis.works
WORKDIR /src
RUN apt-get update && apt-get install -y --no-install-recommends zip unzip && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
COPY developer-docs/package*.json developer-docs/
RUN npm ci --no-audit --no-fund && npm ci --prefix developer-docs --no-audit --no-fund
COPY LICENSE tsconfig.json ./
COPY scripts/ scripts/
COPY packages/ packages/
COPY docs/ docs/
COPY modules/ modules/
COPY server/ server/
COPY shared/ shared/
COPY web/ web/
COPY developer-docs/ developer-docs/
WORKDIR /src/developer-docs
RUN npm run build && npm run check

FROM node:24-bookworm-slim AS zulassung
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /src
COPY zulassung/package*.json zulassung/
RUN npm ci --prefix zulassung --no-audit --no-fund
COPY package.json package-lock.json ./
COPY modules/ modules/
COPY scripts/ scripts/
COPY docs/ docs/
COPY server/ server/
COPY shared/ shared/
COPY web/ web/
COPY zulassung/ zulassung/
WORKDIR /src/zulassung
RUN npm run build && npm run typecheck && npm run check

FROM caddy:2.11.9-alpine AS gateway
COPY --from=docs /src/developer-docs/out /srv/docs
COPY --from=zulassung /src/zulassung/out /srv/zulassung
COPY --from=demo /src/dist/public-demo/index.html /src/dist/public-demo/openhealth.svg /srv/demo/
COPY --from=demo /src/dist/public-demo/assets /srv/demo/assets
COPY --from=demo /src/dist/design-system /srv/design-system
COPY deploy/Caddyfile /etc/caddy/Caddyfile

# Compatibility for the original Dokploy project during the cutover.
FROM gateway AS combined
COPY deploy/website.caddy /etc/caddy/website.caddy
