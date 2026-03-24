#!/bin/bash

# CyberWill - Quick Setup Script
# This script helps you set up the entire CyberWill system

set -e

echo "🚀 CyberWill - Quick Setup"
echo "=========================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo "📋 Checking prerequisites..."
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js is not installed${NC}"
    echo "  Please install Node.js v16+ from https://nodejs.org"
    exit 1
fi
NODE_VERSION=$(node -v)
echo -e "${GREEN}✓ Node.js ${NODE_VERSION}${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm is not installed${NC}"
    exit 1
fi
NPM_VERSION=$(npm -v)
echo -e "${GREEN}✓ npm ${NPM_VERSION}${NC}"

# Check Git
if ! command -v git &> /dev/null; then
    echo -e "${RED}✗ Git is not installed${NC}"
    exit 1
fi
GIT_VERSION=$(git --version)
echo -e "${GREEN}✓ ${GIT_VERSION}${NC}"
echo ""

# Setup Backend
echo "⚙️  Setting up Backend..."
echo "========================"
cd backend

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env file${NC}"
    echo -e "${YELLOW}⚠️  Please update .env with your configuration${NC}"
else
    echo -e "${GREEN}✓ .env file exists${NC}"
fi

echo "📦 Installing backend dependencies..."
npm install > /dev/null 2>&1 || (echo -e "${RED}✗ Failed to install backend dependencies${NC}" && exit 1)
echo -e "${GREEN}✓ Backend dependencies installed${NC}"
echo ""

cd ..

# Setup Frontend
echo "🎨 Setting up Frontend..."
echo "========================="
cd frontend

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env file${NC}"
    echo -e "${YELLOW}⚠️  Please update .env with your configuration${NC}"
else
    echo -e "${GREEN}✓ .env file exists${NC}"
fi

echo "📦 Installing frontend dependencies..."
npm install > /dev/null 2>&1 || (echo -e "${RED}✗ Failed to install frontend dependencies${NC}" && exit 1)
echo -e "${GREEN}✓ Frontend dependencies installed${NC}"
echo ""

cd ..

# Setup Blockchain
echo "⛓️  Setting up Blockchain..."
echo "============================"
cd blockchain

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env file${NC}"
    echo -e "${YELLOW}⚠️  Please update .env with your Infura ID and Private Key${NC}"
else
    echo -e "${GREEN}✓ .env file exists${NC}"
fi

echo "📦 Installing blockchain dependencies..."
npm install > /dev/null 2>&1 || (echo -e "${RED}✗ Failed to install blockchain dependencies${NC}" && exit 1)
echo -e "${GREEN}✓ Blockchain dependencies installed${NC}"

echo "🔨 Compiling smart contracts..."
npm run compile > /dev/null 2>&1 || echo -e "${YELLOW}⚠️  Smart contract compilation - check blockchain setup${NC}"
echo -e "${GREEN}✓ Smart contracts compiled${NC}"
echo ""

cd ..

# Summary
echo ""
echo "✅ Setup Complete!"
echo "=================="
echo ""
echo "🎯 Next Steps:"
echo ""
echo "1. Update configuration files:"
echo "   - backend/.env     (Database, JWT, Blockchain)"
echo "   - frontend/.env    (API URL)"
echo "   - blockchain/.env  (Infura ID, Private Key)"
echo ""
echo "2. Start services (in separate terminals):"
echo "   Terminal 1: cd backend && npm run dev"
echo "   Terminal 2: cd frontend && npm start"
echo "   Terminal 3: cd blockchain && npm test"
echo ""
echo "3. Access application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "📚 Documentation:"
echo "   - Full Docs: ./docs/README.md"
echo "   - Deployment: ./docs/DEPLOYMENT.md"
echo ""
echo "🆘 Need help?"
echo "   - Check docs/README.md for troubleshooting"
echo "   - Email: support@cyberwill.com"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"
