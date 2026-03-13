#!/bin/bash
set -e

echo "AXEL Deployment Script"
echo "======================"

# Check if .env file exists
if [ ! -f .env ]; then
    echo "Error: .env file not found"
    echo "Please create .env from .env.example"
    exit 1
fi

# Load environment variables
source .env

# Check required variables
required_vars=("DATABASE_URL" "NEXTAUTH_SECRET" "NEXTAUTH_URL")
for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        echo "Error: $var is not set in .env"
        exit 1
    fi
done

echo "Environment variables validated"

# Pull latest changes
echo "Pulling latest changes..."
git pull origin $(git branch --show-current)

# Build and start containers
echo "Building Docker containers..."
cd infrastructure
docker compose down
docker compose build --no-cache
docker compose up -d

# Wait for services to be healthy
echo "Waiting for services to be healthy..."
sleep 10

# Check health
echo "Checking application health..."
for i in {1..30}; do
    if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
        echo "Application is healthy!"
        docker compose ps
        exit 0
    fi
    echo "Waiting... ($i/30)"
    sleep 2
done

echo "Application failed to start"
docker compose logs app
exit 1
