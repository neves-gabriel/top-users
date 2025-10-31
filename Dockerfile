# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies + ts-node and typescript for migrations
RUN npm ci --only=production && npm install ts-node typescript @types/node

# Copy built application from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/infrastructure/database ./src/infrastructure/database

# Expose TCP port
EXPOSE 3334

# Set environment for ts-node to use CommonJS
ENV TS_NODE_COMPILER_OPTIONS='{"module":"commonjs"}'

# Run migrations, seeds and start application
CMD ["sh", "-c", "npm run migrate:latest && npm run seed:run && npm run start:prod"]
