import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { SurveyProvider } from './contexts/SurveyContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateSurvey from './pages/CreateSurvey';
import EditSurvey from './pages/EditSurvey';
import SurveyAnalytics from './pages/SurveyAnalytics';
import FillSurvey from './pages/FillSurvey';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import TestSubmitResponse from './pages/TestSubmitResponse';

function App() {
  return (
    <AuthProvider>
      <SurveyProvider>
        <Router>
          <div className="min-h-screen bg-background">
            <Routes>
              {/* Public routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/survey/:shareUrl" element={<FillSurvey />} />
              <Route path="/test-submit" element={<TestSubmitResponse />} />
              
              {/* Protected routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/create-survey" element={
                <ProtectedRoute>
                  <Layout>
                    <CreateSurvey />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/edit-survey/:id" element={
                <ProtectedRoute>
                  <Layout>
                    <EditSurvey />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/survey/:id/analytics" element={
                <ProtectedRoute>
                  <Layout>
                    <SurveyAnalytics />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Layout>
                    <Profile />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/admin" element={
                <ProtectedRoute adminOnly>
                  <Layout>
                    <AdminDashboard />
                  </Layout>
                </ProtectedRoute>
              } />
            </Routes>
            
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#4ade80',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#ef4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </div>
        </Router>
      </SurveyProvider>
    </AuthProvider>
  );
}

export default App;
