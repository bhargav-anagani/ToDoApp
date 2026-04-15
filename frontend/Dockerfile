# Stage 1: Build the React application
FROM node:20-slim AS build

WORKDIR /app

# Copy package lists for efficient layer caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Pass environment variables needed during build time
ARG REACT_APP_API_URL
ENV REACT_APP_API_URL=$REACT_APP_API_URL

ARG REACT_APP_GOOGLE_CLIENT_ID
ENV REACT_APP_GOOGLE_CLIENT_ID=$REACT_APP_GOOGLE_CLIENT_ID

# Build the app
RUN npm run build

# Stage 2: Serve the app using Nginx
FROM nginx:alpine

# Copy the custom nginx configuration if needed, otherwise use default
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy build artifacts to the nginx html directory
COPY --from=build /app/build /usr/share/nginx/html

# Expose port 80 (standard for HTTP)
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
