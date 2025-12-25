#!/bin/bash

# Script to create an admin user

set -e

echo "👤 Create Admin User"
echo "==================="
echo ""

if [ -z "$1" ]; then
    echo "Usage: ./create-admin.sh <username>"
    echo "Example: ./create-admin.sh john_doe"
    exit 1
fi

USERNAME=$1

echo "Creating admin privileges for user: $USERNAME"
echo ""

# Check if using Docker
if docker ps | grep -q noablegoods-db; then
    echo "Using Docker database..."
    docker exec -it noablegoods-db psql -U postgres -d noablegoods -c "UPDATE users SET is_admin = true WHERE username = '$USERNAME';"
else
    echo "Using local database..."
    psql -U postgres -d noablegoods -c "UPDATE users SET is_admin = true WHERE username = '$USERNAME';"
fi

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ User '$USERNAME' is now an admin!"
else
    echo ""
    echo "❌ Failed to create admin. Make sure the user exists."
    echo "Register at http://localhost:3000/register first."
fi
