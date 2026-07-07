# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json yarn.lock* ./

RUN yarn install --frozen-lockfile && yarn cache clean

COPY . .

RUN yarn workspace @xmillie/backend build

# Runtime stage
FROM node:18-alpine

WORKDIR /app

ENV NODE_ENV=production

RUN apk add --no-cache dumb-init

COPY package*.json yarn.lock* ./

RUN yarn install --frozen-lockfile --production && yarn cache clean

COPY --from=builder /app/packages/backend/dist ./dist
COPY --from=builder /app/packages/backend/prisma ./prisma

EXPOSE 3001

ENTRYPOINT ["dumb-init", "--"]

CMD ["node", "dist/main.js"]
