FROM node:26.15.1-alpine
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --omit=dev --workspace=apps/api
COPY apps/api/src apps/api/src
COPY db/migrations db/migrations
USER node
# Node 26 sam usuwa typy z plików .ts, więc nie ma osobnego kroku budowania.
CMD ["node", "apps/api/src/server.ts"]
