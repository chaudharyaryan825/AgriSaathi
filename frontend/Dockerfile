# Build the React app, then serve it (and proxy /api to the backend) with Caddy, which also gets the HTTPS certificate.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_CONTACT_EMAIL=""
ENV VITE_API_BASE_URL=/api \
    VITE_USE_MOCKS=false \
    VITE_CONTACT_EMAIL=$VITE_CONTACT_EMAIL
RUN npm run build

FROM caddy:2-alpine
COPY --from=build /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
