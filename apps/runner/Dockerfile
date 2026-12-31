FROM node:26-alpine

ENV NODE_ENV=production
WORKDIR /opt/traceveil

COPY packages/assessment-core/src ./packages/assessment-core/src
COPY apps/runner/src ./apps/runner/src

USER node
ENTRYPOINT ["node", "apps/runner/src/main.mjs"]
