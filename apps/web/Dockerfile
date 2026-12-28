FROM node:26.15.1-alpine AS build
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN npm ci --workspace=apps/web
COPY tsconfig.json ./
COPY apps/web apps/web
RUN npm run build --workspace=apps/web

FROM caddy:2.11.9-alpine
COPY --from=build /app/apps/web/dist /srv
USER nobody
CMD ["caddy", "file-server", "--root", "/srv", "--listen", ":8080"]
