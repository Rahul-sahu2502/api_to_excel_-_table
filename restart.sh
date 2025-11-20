#!/bin/bash

echo "🔄 Restarting API to Excel Server..."
echo ""

# Find and kill existing node process
echo "🛑 Stopping existing server..."
pkill -f "node ./bin/www" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Stopped old server"
    sleep 1
else
    echo "ℹ️  No server was running"
fi

echo ""
echo "🚀 Starting fresh server on port 3001..."
echo ""

# Start server
PORT=3001 npm start
