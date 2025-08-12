#!/bin/bash

# Git setup script for LMS project deployment

echo "🔧 Setting up Git repository for deployment..."

# Check if we're in the right directory
if [ ! -f "package.json" ] || [ ! -d "LMS-api" ] || [ ! -d "LMS-Frontend" ]; then
    echo "❌ Error: This doesn't appear to be the LMS project root directory"
    echo "Please run this script from the project root directory"
    exit 1
fi

# Initialize git if not already done
if [ ! -d ".git" ]; then
    echo "📁 Initializing Git repository..."
    git init
    git branch -M main
else
    echo "✅ Git repository already exists"
fi

# Check current remote
current_remote=$(git remote get-url origin 2>/dev/null || echo "none")
echo "Current remote: $current_remote"

if [ "$current_remote" != "none" ] && [[ "$current_remote" != *"LMS"* ]] && [[ "$current_remote" != *"learncomplexity"* ]]; then
    echo "⚠️ Warning: Current remote doesn't seem to be for this LMS project"
    echo "Current remote: $current_remote"
    echo ""
    echo "Do you want to:"
    echo "1. Keep current remote"
    echo "2. Remove current remote (you'll need to add the correct one)"
    echo "3. Exit and fix manually"
    read -p "Choose option (1-3): " choice
    
    case $choice in
        1)
            echo "Keeping current remote..."
            ;;
        2)
            echo "Removing current remote..."
            git remote remove origin
            echo "✅ Remote removed. Please add your LMS repository remote:"
            echo "   git remote add origin https://github.com/YOUR_USERNAME/YOUR_LMS_REPO.git"
            ;;
        3)
            echo "Exiting. Please fix the remote manually:"
            echo "   git remote set-url origin https://github.com/YOUR_USERNAME/YOUR_LMS_REPO.git"
            exit 0
            ;;
        *)
            echo "Invalid choice. Exiting."
            exit 1
            ;;
    esac
fi

# Add all files to git
echo "📝 Adding files to Git..."
git add .

# Check if there are any changes to commit
if git diff --staged --quiet; then
    echo "✅ No changes to commit (everything is already committed)"
else
    echo "💾 Committing changes..."
    git commit -m "Setup LMS deployment with CI/CD pipeline

- Added unified GitHub Actions workflow
- Fixed Angular production environment configuration  
- Enhanced CORS configuration for Google OAuth
- Added comprehensive deployment monitoring
- Fixed authentication issues
- Added deployment status checker"
fi

# Check if we can push
if git remote get-url origin >/dev/null 2>&1; then
    echo "🚀 Pushing to remote repository..."
    
    # Try to push
    if git push -u origin main; then
        echo "✅ Successfully pushed to remote repository!"
        echo ""
        echo "🎉 Git setup complete!"
        echo ""
        echo "📋 Next steps:"
        echo "1. Go to your GitHub repository"
        echo "2. Check the Actions tab to see the deployment workflow"
        echo "3. Configure GitHub Secrets if not already done"
        echo "4. Monitor the deployment progress"
        echo ""
        echo "🔍 To check deployment status, run:"
        echo "   node check-deployment-status.js --repo YOUR_USERNAME/YOUR_REPO_NAME"
    else
        echo "❌ Failed to push to remote repository"
        echo ""
        echo "This might be because:"
        echo "1. The remote repository doesn't exist"
        echo "2. You don't have push permissions"
        echo "3. The branch name is different (try 'master' instead of 'main')"
        echo ""
        echo "🔧 Try these commands:"
        echo "   git remote -v  # Check remote URL"
        echo "   git push -u origin master  # Try master branch"
        echo "   git push --set-upstream origin main  # Set upstream"
    fi
else
    echo "⚠️ No remote repository configured"
    echo ""
    echo "📝 To add your GitHub repository:"
    echo "   git remote add origin https://github.com/YOUR_USERNAME/YOUR_LMS_REPO.git"
    echo "   git push -u origin main"
fi

echo ""
echo "🔗 Useful commands:"
echo "   git status                    # Check repository status"
echo "   git log --oneline            # View commit history"
echo "   git remote -v                # Check remote repositories"
echo "   git push origin main         # Push changes to GitHub"