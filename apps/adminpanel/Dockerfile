FROM node:20-alpine AS base

RUN apk add --no-cache libc6-compat
RUN apk update
WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@latest --activate
RUN pnpm config set store-dir /.pnpm-store

# Accept all build arguments that might be passed by the workflow
ARG VITE_BASE_adminpanel
ARG VITE_API_BASE_URL

# Set only the environment variables that adminpanel actually needs
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_BASE=$VITE_BASE_adminpanel

FROM base AS builder

RUN pnpm add -g turbo
COPY . .
RUN turbo prune adminpanel --docker

FROM base AS installer

COPY --from=builder /app/out/json/ .
RUN pnpm install

COPY --from=builder /app/out/full/ .

RUN pnpm turbo build

FROM nginx:alpine AS runner
COPY apps/adminpanel/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=installer /app/apps/adminpanel/dist /usr/share/nginx/html
RUN cp -r /usr/share/nginx/html/assets/css/. /usr/share/nginx/html/assets 2>/dev/null || true
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
