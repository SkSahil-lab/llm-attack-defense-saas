FROM node:26-alpine

ENV NODE_ENV=production
ENV LAB_MODE=secure
ENV LAB_PORT=8787

WORKDIR /opt/lab-target
COPY apps/lab-target/src ./src

USER node
EXPOSE 8787
CMD ["node", "src/server.mjs"]
