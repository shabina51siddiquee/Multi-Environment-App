# ---- Stage 1: build the React app ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# npm install honours package-lock.json; npm ci rejects this CRA lockfile (optional typescript peer quirk)
RUN npm install --no-audit --no-fund
COPY public/ public/
COPY src/ src/
RUN npm run build

# ---- Stage 2: serve the static build with Nginx ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1
