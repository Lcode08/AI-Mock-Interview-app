#!/bin/bash

# Production startup script for LMS API

echo "🚀 Starting LMS API in production mode..."

# Set production environment
export NODE_ENV=production

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    exit 1
fi

# Check if required environment variables are set
required_vars=("MONGO_URI" "JWT_SECRET")
for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        echo "❌ Error: $var environment variable is not set!"
        exit 1
    fi
done

# Start the application
echo "✅ Environment variables validated"
echo "🌐 Starting server on port ${PORT:-5000}..."

node server.js