#!/bin/bash

# Clean install script for fixing dependency and cache issues
# Usage: ./scripts/clean-install.sh

echo "🧹 Starting clean installation..."
echo ""

echo "📦 Removing node_modules..."
rm -rf node_modules

echo "🗑️  Removing .next build cache..."
rm -rf .next

echo "🗑️  Removing package-lock.json..."
rm -f package-lock.json

echo "🗑️  Clearing npm cache..."
npm cache clean --force

echo ""
echo "📥 Installing dependencies..."
npm install

echo ""
echo "🔧 Generating Prisma Client..."
npx prisma generate

echo ""
echo "✅ Clean installation complete!"
echo ""
echo "Next steps:"
echo "1. npm run dev - Start development server"
echo "2. Clear browser cookies and cache"
echo "3. Reload the page"
