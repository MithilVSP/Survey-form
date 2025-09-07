const mongoose = require('mongoose');
const User = require('./models/User');
const Survey = require('./models/Survey');
const Response = require('./models/Response');
require('dotenv').config();

const testConnection = async () => {
  try {
    console.log('🔌 Testing MongoDB Atlas connection...');
    
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Successfully connected to MongoDB Atlas');

    // Test database operations
    console.log('🧪 Testing database operations...');

    // Test User model
    const userCount = await User.countDocuments();
    console.log(`👥 Users in database: ${userCount}`);

    // Test Survey model
    const surveyCount = await Survey.countDocuments();
    console.log(`📊 Surveys in database: ${surveyCount}`);

    // Test Response model
    const responseCount = await Response.countDocuments();
    console.log(`📝 Responses in database: ${responseCount}`);

    // Test creating a test user (will be deleted)
    const testUser = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpassword',
      role: 'user'
    });

    await testUser.save();
    console.log('✅ Test user created successfully');

    // Delete test user
    await User.deleteOne({ email: 'test@example.com' });
    console.log('✅ Test user deleted successfully');

    console.log('🎉 All database tests passed!');
    console.log('🚀 Your Survey Form App is ready to use!');

  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    console.error('🔧 Please check your MongoDB Atlas connection string');
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
};

// Run the test
testConnection();
