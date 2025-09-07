# Environment Configuration Guide

## Step 1: Create .env file in server directory

Create a file named `.env` in the `server/` directory with the following content:

```env
# MongoDB Atlas Configuration
MONGODB_URI=mongodb+srv://survey-app-user:YOUR_PASSWORD_HERE@cluster0.xxxxx.mongodb.net/survey-form-app?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Application Configuration
CLIENT_URL=http://localhost:5173
NODE_ENV=development
PORT=5000
```

## Step 2: Replace the placeholders

1. **Replace `YOUR_PASSWORD_HERE`** with the password you created for the database user
2. **Replace `cluster0.xxxxx.mongodb.net`** with your actual cluster URL from MongoDB Atlas
3. **Replace `your-super-secret-jwt-key-change-this-in-production`** with a strong secret key (you can generate one at https://randomkeygen.com/)

## Step 3: Example of a complete .env file

```env
MONGODB_URI=mongodb+srv://survey-app-user:MySecurePassword123@cluster0.abc123.mongodb.net/survey-form-app?retryWrites=true&w=majority
JWT_SECRET=MySuperSecretJWTKeyForSurveyApp2024!
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
PORT=5000
```

## Important Notes:

- Never commit the `.env` file to version control
- The `.env` file should be in the `server/` directory, not the root
- Make sure there are no spaces around the `=` sign
- Don't use quotes around the values unless they contain spaces
