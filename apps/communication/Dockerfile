FROM node:20-alpine AS base

RUN apk add --no-cache libc6-compat
RUN apk update
WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@latest --activate
RUN pnpm config set store-dir /.pnpm-store

ARG VITE_BASE
ARG VITE_API_BASE_URL
ARG VITE_API_GIPHY_API_KEY
ARG VITE_API_OPENAI_API_KEY
ARG VITE_DOMAIN_NAME
ARG VITE_GOOGLE_CLIENT_ID
ARG VITE_API_SOCKET_URL
ARG VITE_HOST_REMOTE_URL

ENV VITE_HOST_REMOTE_URL=$VITE_HOST_REMOTE_URL
ENV VITE_BASE=$VITE_BASE_communication
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_API_GIPHY_API_KEY=$VITE_API_GIPHY_API_KEY
ENV VITE_API_OPENAI_API_KEY=$VITE_API_OPENAI_API_KEY
ENV VITE_DOMAIN_NAME=$VITE_DOMAIN_NAME
ENV VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID
ENV VITE_API_SOCKET_URL=$VITE_API_SOCKET_URL

FROM base AS builder

RUN pnpm add -g turbo
COPY . .
RUN turbo prune communication --docker

FROM base AS installer

COPY --from=builder /app/out/json/ .
RUN pnpm install

COPY --from=builder /app/out/full/ .

RUN pnpm turbo build

FROM nginx:alpine AS runner
COPY apps/communication/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=installer /app/apps/communication/dist /usr/share/nginx/html
RUN cp -r /usr/share/nginx/html/assets/css/. /usr/share/nginx/html/assets 2>/dev/null || true
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
