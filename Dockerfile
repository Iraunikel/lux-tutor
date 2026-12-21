FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY index.html tsconfig.json ./
COPY src ./src
COPY public ./public
COPY content/*.mjs content/*.mts ./content/
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4317 DATA_DIR=/app/data
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules/bcryptjs ./node_modules/bcryptjs
COPY server ./server
COPY content ./content
RUN mkdir -p /app/data && chown -R node:node /app
USER node
EXPOSE 4317
CMD ["node","server/index.mjs"]
