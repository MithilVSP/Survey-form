# Survey Form Web Application

A comprehensive Survey Form Web Application built with React, Node.js, Express, and MongoDB Atlas. This application allows users to create, distribute, and analyze surveys with real-time analytics and responsive design.

## Features

### Core Features
- **Survey Creation**: Intuitive drag-and-drop survey builder with multiple question types
- **Question Types**: Multiple choice, single choice, text input, rating scales, dropdowns, checkboxes
- **Real-time Analytics**: Comprehensive dashboard with visual reports and insights
- **Multi-channel Distribution**: Share via links, email, social media, or embed on websites
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **User Authentication**: Secure JWT-based authentication with role-based access
- **Data Export**: Export survey responses to CSV and Excel formats
- **Admin Panel**: Complete user and survey management for administrators

### Question Types Supported
- Multiple Choice
- Single Choice
- Text Input (Short & Long)
- Rating Scale (1-5 stars)
- Dropdown Selection
- Checkbox (Multiple selections)

### Analytics Features
- Response trends over time
- Device type breakdown
- Question-by-question analytics
- Completion rates and timing
- Visual charts and graphs
- Real-time response monitoring

## Technology Stack

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Data visualization library
- **React Hook Form** - Form handling
- **Axios** - HTTP client
- **Lucide React** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Token authentication
- **Bcrypt** - Password hashing
- **Express Validator** - Input validation
- **CORS** - Cross-origin resource sharing
- **Helmet** - Security middleware

## Project Structure

```
survey-form-app/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── contexts/       # React contexts
│   │   ├── pages/          # Page components
│   │   ├── utils/          # Utility functions
│   │   └── styles/         # CSS styles
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js backend
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── package.json
│   └── index.js
└── package.json           # Root package.json
```

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd survey-form-app
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (root, server, client)
npm run install-all
```

### 3. Environment Configuration

Create a `.env` file in the `server` directory:

```env
MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/survey-form-app?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
PORT=5000
```

### 4. MongoDB Atlas Setup

1. Create a MongoDB Atlas account at [mongodb.com](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Create a database user with read/write permissions
4. Whitelist your IP address (or use 0.0.0.0/0 for development)
5. Get your connection string and update the `MONGODB_URI` in your `.env` file

### 5. Run the Application

#### Development Mode (Both Frontend & Backend)
```bash
npm run dev
```

#### Run Separately
```bash
# Backend only
npm run server

# Frontend only
npm run client
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Surveys
- `GET /api/surveys` - Get user's surveys
- `POST /api/surveys` - Create new survey
- `GET /api/surveys/:id` - Get survey by ID
- `PUT /api/surveys/:id` - Update survey
- `PUT /api/surveys/:id/publish` - Publish survey
- `PUT /api/surveys/:id/close` - Close survey
- `DELETE /api/surveys/:id` - Delete survey
- `GET /api/surveys/public/:shareUrl` - Get public survey
- `GET /api/surveys/:id/analytics` - Get survey analytics

### Responses
- `POST /api/responses` - Submit survey response
- `GET /api/responses/survey/:surveyId` - Get survey responses
- `GET /api/responses/:id` - Get single response
- `DELETE /api/responses/:id` - Delete response
- `GET /api/responses/export/:surveyId` - Export responses

### Admin (Admin users only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/stats/overview` - Get system overview

## Usage Guide

### Creating a Survey

1. **Sign up/Login** to your account
2. **Click "Create Survey"** from the dashboard
3. **Add survey information** (title, description)
4. **Add questions** by selecting question types
5. **Configure settings** (anonymous responses, progress bar, etc.)
6. **Save and publish** your survey

### Sharing a Survey

1. **Publish your survey** to make it active
2. **Copy the share link** from the dashboard
3. **Distribute** via email, social media, or embed on your website
4. **Monitor responses** in real-time through the analytics dashboard

### Analyzing Results

1. **View analytics** from the survey dashboard
2. **Check response trends** and completion rates
3. **Analyze question-by-question** results
4. **Export data** to CSV for further analysis

## User Roles

### Regular User
- Create and manage surveys
- View analytics for own surveys
- Export survey data
- Manage profile settings

### Admin User
- All regular user permissions
- Manage all users in the system
- View system-wide analytics
- Access admin dashboard

## Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - Bcrypt for secure password storage
- **Input Validation** - Server-side validation for all inputs
- **CORS Protection** - Configured for secure cross-origin requests
- **Rate Limiting** - Protection against brute force attacks
- **Helmet Security** - Security headers and protection

## Deployment

### Frontend Deployment (Vercel/Netlify)
1. Build the frontend: `cd client && npm run build`
2. Deploy the `dist` folder to your hosting service
3. Update `CLIENT_URL` in backend environment variables

### Backend Deployment (Heroku/Railway/DigitalOcean)
1. Set environment variables in your hosting platform
2. Deploy the `server` directory
3. Ensure MongoDB Atlas allows connections from your hosting IP

### Environment Variables for Production
```env
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
JWT_EXPIRE=7d
CLIENT_URL=https://your-frontend-domain.com
NODE_ENV=production
PORT=5000
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints

## Roadmap

- [ ] Advanced question logic and branching
- [ ] Multi-language support
- [ ] Advanced reporting features
- [ ] Integration with third-party services
- [ ] Mobile app development
- [ ] Advanced analytics and AI insights
