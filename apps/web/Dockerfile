# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy root files
COPY pnpm-workspace.yaml .
COPY pnpm-lock.yaml .
COPY package.json .

# Copy config
COPY packages/config ./packages/config
COPY packages/tsconfig ./packages/tsconfig
COPY packages/ui ./packages/ui

# Copy web app
COPY apps/web ./apps/web

# Install dependencies
RUN pnpm install --frozen-lockfile

# Build Next.js
RUN pnpm --filter web run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm

# Copy package.json files
COPY package.json .
COPY pnpm-workspace.yaml .
COPY pnpm-lock.yaml .

# Copy config
COPY packages/config ./packages/config
COPY packages/tsconfig ./packages/tsconfig
COPY packages/ui ./packages/ui

# Copy web app built files and dependencies
COPY apps/web/package.json ./apps/web/
COPY --from=builder /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/node_modules ./apps/web/node_modules

EXPOSE 3000

ENV NEXT_TELEMETRY_DISABLED=1

CMD ["pnpm", "--filter", "web", "start"]
