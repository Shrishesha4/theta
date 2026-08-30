# ==========================================
# Multi-Stage Dockerfile for SIH 2026 AI Navigator
# ==========================================

# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/src ./src
COPY frontend/public ./public
COPY frontend/scripts ./scripts
COPY frontend/index.html ./
COPY frontend/vite.config.js ./
COPY frontend/tailwind.config.js ./
COPY frontend/postcss.config.js ./

RUN npm run build

# Stage 2: Production Server Runtime
FROM node:20-alpine AS runtime
WORKDIR /app/backend

# Install native dependencies required for better-sqlite3 compilation on Alpine Linux
RUN apk add --no-cache python3 make g++ sqlite-dev

# Copy backend package files and install / compile native binaries inside Linux
COPY backend/package*.json ./
RUN npm ci --only=production && npm rebuild better-sqlite3

# Copy backend source code & data
COPY backend/src ./src
COPY backend/data ./data

# Copy compiled frontend assets from Stage 1 into frontend/dist
COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

# Create persistent data directory
RUN mkdir -p /app/data
ENV DATA_DIR=/app/data
ENV NODE_ENV=production
ENV PORT=5000

EXPOSE 5000

# Start server
CMD ["node", "src/server.js"]
