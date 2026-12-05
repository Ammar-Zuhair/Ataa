# syntax=docker/dockerfile:1
FROM node:24.22.3-bookworm-slim AS build
WORKDIR /app
COPY . .
RUN --mount=type=secret,id=proxy_ca \
    if [ -f /run/secrets/proxy_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/proxy_ca; fi; \
    npm install --global pnpm@11.25.0 && pnpm install --frozen-lockfile && \
    pnpm build && pnpm prune --prod && mkdir /runtime && \
    mv node_modules dist package.json /runtime/
FROM node:24.22.3-bookworm-slim
COPY --from=build --chown=node:node /runtime/ /app/
ENV NODE_ENV=production APP_ENV=production HOST=0.0.0.0 PORT=4000
WORKDIR /app
USER node
EXPOSE 4000
CMD ["node", "dist/main.js"]
