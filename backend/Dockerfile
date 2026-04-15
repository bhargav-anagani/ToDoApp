# Use Node.js 20 slim as our base image for a small footprint
FROM node:20-slim

# Set the working directory in the container
WORKDIR /app

# Copy package lists for efficient layer caching
COPY package*.json ./

# Install only production dependencies
RUN npm install --omit=dev

# Copy the rest of the application code
COPY . .

# Expose the backend port
EXPOSE 5000

# Set environment variables (these will be overridden by docker-compose)
ENV PORT=5000
ENV NODE_ENV=production

# Start the application
CMD ["node", "server.js"]
