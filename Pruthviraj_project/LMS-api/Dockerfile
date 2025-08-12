FROM node:20-slim

# Install curl for health checks
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Set the working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies for production
RUN npm ci --only=production && npm cache clean --force

# Create non-root user
RUN groupadd -r nodeuser && useradd -r -g nodeuser nodeuser

# Copy the application files
COPY . .

# Change ownership of the app directory to nodeuser
RUN chown -R nodeuser:nodeuser /usr/src/app

# Switch to non-root user
USER nodeuser

# Expose the port
EXPOSE 5000

# Add health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:5000/test || exit 1

# Define the command to run the application
CMD ["npm", "start"]