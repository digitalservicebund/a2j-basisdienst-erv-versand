FROM node:26.15.1-alpine3.25@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33

WORKDIR /app

ENV NODE_ENV=production

RUN npm install --global pnpm@12.9.0

COPY package/package.json package/pnpm-lock.yaml ./

RUN pnpm install --prod --frozen-lockfile
RUN rm -rf package.json pnpm-lock.yaml

COPY package/src ./src

USER node

CMD ["node", "src/index.ts"]
