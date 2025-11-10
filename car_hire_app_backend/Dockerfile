# Dockerfile for NestJS Application

# ---- Base Stage ----
# Use a specific Node.js version for consistency
FROM node:18-alpine AS base

WORKDIR /usr/src/app

# Install dependencies first to leverage Docker cache
COPY package*.json ./
RUN npm install

# ---- Build Stage ----
FROM base AS build

# Copy the rest of the application source code
COPY . .

# Build the application
RUN npm run build

# ---- Production Stage ----
FROM node:18-alpine AS production

WORKDIR /usr/src/app

# Copy built application and dependencies from previous stages
COPY --from=build /usr/src/app/dist ./dist
COPY --from=base /usr/src/app/node_modules ./node_modules
COPY package*.json ./

# Expose the port the app runs on
EXPOSE 3000

# Command to run the application
CMD ["node", "dist/main"]
