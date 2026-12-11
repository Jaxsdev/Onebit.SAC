FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV ASTRO_TELEMETRY_DISABLED=1
COPY portfolio-1bit/package.json portfolio-1bit/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY portfolio-1bit/astro.config.mjs portfolio-1bit/tsconfig.json ./
COPY portfolio-1bit/src ./src
COPY portfolio-1bit/public ./public
ARG SITE_URL
RUN SITE_URL="$SITE_URL" npm run build

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4321 ONEBIT_DATA_DIR=/data
COPY portfolio-1bit/package.json portfolio-1bit/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund \
    && mkdir -p /data \
    && chown node:node /data
COPY --from=build --chown=node:node /app/dist ./dist
USER node
EXPOSE 4321
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:4321/salud').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
CMD ["node", "./dist/server/entry.mjs"]
