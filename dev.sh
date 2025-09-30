#!/bin/bash

echo "🚀 Starting Development Servers with Hot Reload"
echo "=============================================="
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing server dependencies..."
    npm install
fi

if [ ! -d "client/node_modules" ]; then
    echo "📦 Installing client dependencies..."
    cd client
    npm install
    cd ..
fi

# Start both servers concurrently
echo "Starting servers..."
echo "📡 Backend API: http://localhost:3001"
echo "🎨 Frontend UI: http://localhost:3000 (with hot reload)"
echo ""
echo "The frontend will proxy API calls to the backend"
echo "Press Ctrl+C to stop both servers"
echo ""

# Use concurrently to run both servers
npx concurrently "npm run dev" "cd client && npm start"