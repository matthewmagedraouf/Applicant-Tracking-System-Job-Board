#!/bin/bash

echo "Starting LeanOn ATS Development Servers"
echo "====================================="

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"

# Function to check if port is in use
check_port() {
    local port=$1
    if command -v lsof > /dev/null; then
        lsof -ti:$port > /dev/null 2>&1
    elif command -v netstat > /dev/null; then
        netstat -an | grep ":$port " > /dev/null 2>&1
    else
        # Fallback: try to connect to the port
        (echo > /dev/tcp/localhost/$port) > /dev/null 2>&1
    fi
}

# Check if Django server is already running
if check_port 8000; then
    echo "⚠️  Django server already running on port 8000"
else
    echo "🚀 Starting Django Backend Server on port 8000..."
    cd "$SCRIPT_DIR"
    python manage.py runserver 8000 &
    DJANGO_PID=$!
    echo "Django server started with PID: $DJANGO_PID"
fi

# Wait a moment for Django to start
sleep 3

# Check if Next.js server is already running
if check_port 3000; then
    echo "⚠️  Next.js server already running on port 3000"
else
    echo "🚀 Starting Next.js Frontend Server on port 3000..."
    cd "$SCRIPT_DIR/frontend"
    npm run dev &
    NEXTJS_PID=$!
    echo "Next.js server started with PID: $NEXTJS_PID"
fi

echo ""
echo "🎉 Development servers are running:"
echo "   Backend:  http://localhost:8000"
echo "   Frontend: http://localhost:3000"
echo "   API Root: http://localhost:8000/api/"
echo ""
echo "Press Ctrl+C to stop all servers"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping development servers..."
    if [ ! -z "$DJANGO_PID" ]; then
        kill $DJANGO_PID 2>/dev/null || true
    fi
    if [ ! -z "$NEXTJS_PID" ]; then
        kill $NEXTJS_PID 2>/dev/null || true
    fi
    exit
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for user input
wait