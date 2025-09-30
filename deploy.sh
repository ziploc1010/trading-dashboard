#!/bin/bash

# Deploy script for Google Cloud App Engine

echo "🚀 Deploying Pre-Market Scanner Dashboard to Google Cloud"
echo "=========================================================="

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ Google Cloud SDK not installed"
    echo "Install from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Build the React app
echo "📦 Building React app..."
cd client
npm install
npm run build
cd ..

# Install server dependencies
echo "📦 Installing server dependencies..."
npm install --production

# Deploy to App Engine
echo "☁️ Deploying to Google App Engine..."
gcloud app deploy --quiet

# Get the URL
echo ""
echo "✅ Deployment complete!"
echo ""
echo "Your dashboard is available at:"
gcloud app browse --no-launch-browser

echo ""
echo "To upload scan results from your local machine:"
echo "export DASHBOARD_URL=https://YOUR-PROJECT.appspot.com"
echo "python upload_to_dashboard.py"