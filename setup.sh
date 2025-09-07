#!/bin/bash

# Survey Form App Setup Script
echo "🚀 Setting up Survey Form Application..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install

# Install server dependencies
echo "📦 Installing server dependencies..."
cd server
npm install
cd ..

# Install client dependencies
echo "📦 Installing client dependencies..."
cd client
npm install
cd ..

echo "✅ All dependencies installed successfully!"

# Check if .env file exists
if [ ! -f "server/.env" ]; then
    echo "⚠️  .env file not found in server directory"
    echo "📝 Please create server/.env file with your MongoDB Atlas connection string"
    echo "📖 See ENVIRONMENT_SETUP.md for detailed instructions"
    echo ""
    echo "Example .env file content:"
    echo "MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/survey-form-app?retryWrites=true&w=majority"
    echo "JWT_SECRET=your-super-secret-jwt-key"
    echo "JWT_EXPIRE=7d"
    echo "CLIENT_URL=http://localhost:5173"
    echo "NODE_ENV=development"
    echo "PORT=5000"
    echo ""
    echo "After creating the .env file, run: npm run dev"
else
    echo "✅ .env file found"
    echo "🚀 Starting the application..."
    echo "📱 Frontend will be available at: http://localhost:5173"
    echo "🔧 Backend API will be available at: http://localhost:5000"
    echo ""
    npm run dev
fi
