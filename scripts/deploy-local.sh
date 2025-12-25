#!/bin/bash

# Noable Goods - Local Deployment Script
# This script helps you deploy the application locally using Docker

set -e

echo "🚀 Noable Goods - Local Deployment"
echo "=================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed!"
    echo "Please install Docker Desktop from https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo "✅ Docker found"

# Check if Docker Compose is available
if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not available!"
    echo "Please install Docker Compose or update Docker Desktop"
    exit 1
fi

echo "✅ Docker Compose found"
echo ""

# Create environment files if they don't exist
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating backend/.env from template..."
    cp backend/.env.example backend/.env
    echo "⚠️  Please update backend/.env with your configuration (especially SECRET_KEY)"
fi

if [ ! -f "frontend/.env.local" ]; then
    echo "📝 Creating frontend/.env.local from template..."
    cp frontend/.env.local.example frontend/.env.local
fi

echo ""
echo "🐳 Starting Docker containers..."
docker compose down
docker compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
if docker compose ps | grep -q "Up"; then
    echo ""
    echo "✅ Deployment successful!"
    echo ""
    echo "🌐 Access your application:"
    echo "   Frontend:  http://localhost:3000"
    echo "   Backend:   http://localhost:8000"
    echo "   API Docs:  http://localhost:8000/docs"
    echo ""
    echo "📊 View logs:"
    echo "   docker compose logs -f"
    echo ""
    echo "🛑 Stop services:"
    echo "   docker compose down"
    echo ""
    echo "👤 To create an admin user:"
    echo "   1. Register a user at http://localhost:3000/register"
    echo "   2. Run: docker exec -it noablegoods-db psql -U postgres -d noablegoods"
    echo "   3. Execute: UPDATE users SET is_admin = true WHERE username = 'your_username';"
    echo "   4. Type: \\q to exit"
    echo ""
else
    echo ""
    echo "❌ Some services failed to start!"
    echo "Check logs with: docker compose logs"
    exit 1
fi
