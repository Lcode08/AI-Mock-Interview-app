#!/bin/bash

# Quick deployment test script
# Run this locally to test if your changes work before pushing

echo "🧪 Testing deployment readiness..."

# Test backend locally
echo "📡 Testing backend..."
cd LMS-api

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found in LMS-api directory"
    echo "💡 Copy your .env file to LMS-api/ directory"
    exit 1
fi

# Install dependencies and test
npm install
npm run check-env

if [ $? -eq 0 ]; then
    echo "✅ Backend environment validation passed"
else
    echo "❌ Backend environment validation failed"
    exit 1
fi

# Test frontend build
echo "🎨 Testing frontend build..."
cd ../LMS-Frontend

npm install
npm run build -- --configuration=production

if [ $? -eq 0 ]; then
    echo "✅ Frontend build successful"
    
    # Check if build output exists
    if [ -d "dist/dreamlms" ]; then
        echo "✅ Build output found in dist/dreamlms"
    else
        echo "❌ Build output not found in expected location"
        echo "📁 Available directories in dist/:"
        ls -la dist/ 2>/dev/null || echo "No dist directory found"
        exit 1
    fi
else
    echo "❌ Frontend build failed"
    exit 1
fi

echo ""
echo "🎉 All tests passed! Your code is ready for deployment."
echo "🚀 Push to master/main branch to trigger automatic deployment."
echo ""
echo "📋 Deployment checklist:"
echo "  ✅ Backend environment validation passed"
echo "  ✅ Frontend build successful"
echo "  ✅ Build output in correct location"
echo ""
echo "🔗 After deployment, your app will be available at:"
echo "  Frontend: https://learncomplexity.com"
echo "  Backend:  https://api.learncomplexity.com"