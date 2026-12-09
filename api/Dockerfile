# Nyumi API: build the TypeScript sources, then run with production dependencies only.
FROM node:26-alpine AS build
# Node 26 images no longer ship Yarn 1: install the version the lockfile was made with.
RUN npm install -g yarn@1.22.22 && npm cache clean --force
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN yarn build

FROM node:26-alpine
RUN npm install -g yarn@1.22.22 && npm cache clean --force
ENV NODE_ENV=production
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile --production && yarn cache clean
COPY --from=build /app/dist ./dist
USER node
EXPOSE 8000
HEALTHCHECK --interval=10s --timeout=3s --retries=6 \
  CMD wget -qO- http://127.0.0.1:${PORT:-8000}/health || exit 1
# SEED_DEMO=1: create the demo account on start if it is missing
CMD ["sh", "-c", "if [ \"$SEED_DEMO\" = \"1\" ]; then node dist/scripts/seed.js; fi && exec node dist/index.js"]
