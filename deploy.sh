#!/bin/bash
# Quick deployment script for T-Shirt CRM

set -e

echo "🚀 T-Shirt CRM Deployment Script"
echo "=================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running on server
if [ ! -d ".git" ]; then
    echo -e "${YELLOW}⚠️  This script should be run in the project directory${NC}"
    exit 1
fi

echo -e "${GREEN}✓ In correct directory${NC}"

# Pull latest changes
echo "Pulling latest changes from GitHub..."
git pull origin main

# Activate venv
echo "Activating virtual environment..."
source venv/bin/activate

# Install/update dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Restart service
echo "Restarting T-Shirt CRM service..."
sudo systemctl restart tshirt-crm

# Check status
echo -e "${GREEN}✓ Deployment complete!${NC}"
sudo systemctl status tshirt-crm
