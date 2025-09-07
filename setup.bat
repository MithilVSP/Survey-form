@echo off
REM Survey Form App Setup Script for Windows

echo 🚀 Setting up Survey Form Application...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js detected

REM Install root dependencies
echo 📦 Installing root dependencies...
npm install

REM Install server dependencies
echo 📦 Installing server dependencies...
cd server
npm install
cd ..

REM Install client dependencies
echo 📦 Installing client dependencies...
cd client
npm install
cd ..

echo ✅ All dependencies installed successfully!

REM Check if .env file exists
if not exist "server\.env" (
    echo ⚠️  .env file not found in server directory
    echo 📝 Please create server\.env file with your MongoDB Atlas connection string
    echo 📖 See ENVIRONMENT_SETUP.md for detailed instructions
    echo.
    echo Example .env file content:
    echo MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/survey-form-app?retryWrites=true^&w=majority
    echo JWT_SECRET=your-super-secret-jwt-key
    echo JWT_EXPIRE=7d
    echo CLIENT_URL=http://localhost:5173
    echo NODE_ENV=development
    echo PORT=5000
    echo.
    echo After creating the .env file, run: npm run dev
) else (
    echo ✅ .env file found
    echo 🚀 Starting the application...
    echo 📱 Frontend will be available at: http://localhost:5173
    echo 🔧 Backend API will be available at: http://localhost:5000
    echo.
    npm run dev
)

pause
