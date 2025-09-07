# 🚀 Complete Setup Guide for Survey Form Application

## Prerequisites
- Node.js 16+ installed
- MongoDB Atlas account
- Git (optional)

## Quick Start (Recommended)

### Option 1: Automated Setup (Windows)
```bash
# Run the setup script
setup.bat
```

### Option 2: Automated Setup (Mac/Linux)
```bash
# Make script executable and run
chmod +x setup.sh
./setup.sh
```

### Option 3: Manual Setup

1. **Install Dependencies:**
   ```bash
   npm run install-all
   ```

2. **Create Environment File:**
   - Create `server/.env` file
   - Copy content from `ENVIRONMENT_SETUP.md`
   - Replace MongoDB URI with your Atlas connection string

3. **Test Database Connection:**
   ```bash
   cd server
   node testConnection.js
   ```

4. **Create Admin User (Optional):**
   ```bash
   cd server
   node createAdmin.js
   ```

5. **Start Application:**
   ```bash
   npm run dev
   ```

## MongoDB Atlas Setup Steps

### 1. Create MongoDB Atlas Account
- Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
- Sign up for free account
- Choose M0 Sandbox (Free tier)

### 2. Create Cluster
- Click "Create Cluster"
- Choose M0 Sandbox
- Select AWS provider
- Choose region close to you
- Click "Create Cluster"

### 3. Create Database User
- Go to "Database Access"
- Click "Add New Database User"
- Username: `survey-app-user`
- Password: Generate strong password
- Privileges: "Atlas admin"
- Click "Add User"

### 4. Configure Network Access
- Go to "Network Access"
- Click "Add IP Address"
- Click "Allow Access from Anywhere" (0.0.0.0/0)
- Click "Confirm"

### 5. Get Connection String
- Go to "Clusters"
- Click "Connect" on your cluster
- Choose "Connect your application"
- Select "Node.js" and version "4.1 or later"
- Copy the connection string

### 6. Update Environment File
Replace the MongoDB URI in `server/.env`:
```env
MONGODB_URI=mongodb+srv://survey-app-user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/survey-form-app?retryWrites=true&w=majority
```

## Testing Your Setup

### 1. Test Database Connection
```bash
cd server
node testConnection.js
```

Expected output:
```
🔌 Testing MongoDB Atlas connection...
✅ Successfully connected to MongoDB Atlas
🧪 Testing database operations...
👥 Users in database: 0
📊 Surveys in database: 0
📝 Responses in database: 0
✅ Test user created successfully
✅ Test user deleted successfully
🎉 All database tests passed!
🚀 Your Survey Form App is ready to use!
```

### 2. Create Admin User
```bash
cd server
node createAdmin.js
```

Expected output:
```
✅ Connected to MongoDB Atlas
✅ Admin user created successfully!
📧 Email: admin@surveyapp.com
🔑 Password: admin123456
⚠️  Please change the password after first login!
```

### 3. Start Application
```bash
npm run dev
```

Expected output:
```
Server running on port 5000
MongoDB connected successfully
Vite dev server running on http://localhost:5173
```

## Access Your Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Admin Login:** admin@surveyapp.com / admin123456

## Troubleshooting

### Common Issues:

1. **"MongoDB connection error"**
   - Check your MongoDB URI in `.env` file
   - Verify database user credentials
   - Ensure IP address is whitelisted

2. **"JWT_SECRET not defined"**
   - Make sure `.env` file exists in `server/` directory
   - Check JWT_SECRET is set in `.env` file

3. **"Port already in use"**
   - Change PORT in `.env` file
   - Kill existing processes on port 5000

4. **"Module not found"**
   - Run `npm run install-all` to install all dependencies
   - Check if you're in the correct directory

### Getting Help:

1. Check the console output for error messages
2. Verify your `.env` file configuration
3. Test database connection with `testConnection.js`
4. Check MongoDB Atlas cluster status

## Next Steps

1. **Create your first survey** using the admin account
2. **Test the survey filling interface**
3. **Explore the analytics dashboard**
4. **Create additional user accounts**
5. **Customize the application** for your needs

## Production Deployment

For production deployment:

1. **Update environment variables:**
   - Use strong JWT_SECRET
   - Set NODE_ENV=production
   - Update CLIENT_URL to your domain

2. **Security considerations:**
   - Change default admin password
   - Use environment-specific MongoDB clusters
   - Enable MongoDB Atlas security features

3. **Deploy frontend** to Vercel/Netlify
4. **Deploy backend** to Heroku/Railway/DigitalOcean

Happy surveying! 🎉
