#!/bin/bash

echo "🚀 Starting Local Dashboard Server"
echo "=================================="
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

# Start the server
echo "🌐 Starting server on http://localhost:3001"
echo ""
echo "📤 Upload scan results:"
echo "   python ../upload_to_dashboard.py"
echo ""
echo "Press Ctrl+C to stop"
echo ""

npm run dev