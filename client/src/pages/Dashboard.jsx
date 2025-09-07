import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSurvey } from '../contexts/SurveyContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  Plus, 
  BarChart3, 
  Eye, 
  Edit, 
  Trash2, 
  Share2, 
  Copy,
  Search,
  Filter,
  MoreVertical,
  Calendar,
  Users,
  TrendingUp
} from 'lucide-react';
import { formatDate, formatRelativeTime, surveyStatuses, generateShareUrl, copyToClipboard } from '../utils';

const Dashboard = () => {
  const { surveys, loading, fetchSurveys, deleteSurvey, publishSurvey, closeSurvey } = useSurvey();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  useEffect(() => {
    fetchSurveys({
      search: searchTerm,
      status: statusFilter,
      sortBy,
      sortOrder
    });
  }, [searchTerm, statusFilter, sortBy, sortOrder]);

  const handleDeleteSurvey = async (surveyId) => {
    if (window.confirm('Are you sure you want to delete this survey? This action cannot be undone.')) {
      try {
        await deleteSurvey(surveyId);
      } catch (error) {
        console.error('Failed to delete survey:', error);
      }
    }
  };

  const handlePublishSurvey = async (surveyId) => {
    try {
      await publishSurvey(surveyId);
    } catch (error) {
      console.error('Failed to publish survey:', error);
    }
  };

  const handleCloseSurvey = async (surveyId) => {
    try {
      await closeSurvey(surveyId);
    } catch (error) {
      console.error('Failed to close survey:', error);
    }
  };

  const handleCopyShareUrl = async (shareUrl) => {
    const fullUrl = generateShareUrl(shareUrl);
    const success = await copyToClipboard(fullUrl);
    if (success) {
      // Toast notification will be handled by the context
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = surveyStatuses[status];
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig.color}`}>
        {statusConfig.label}
      </span>
    );
  };

  const stats = {
    total: surveys.length,
    active: surveys.filter(s => s.status === 'active').length,
    draft: surveys.filter(s => s.status === 'draft').length,
    closed: surveys.filter(s => s.status === 'closed').length,
    totalResponses: surveys.reduce((sum, s) => sum + s.responseCount, 0)
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/create-survey"
            className="btn btn-primary btn-md"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Survey
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BarChart3 className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Surveys</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Surveys</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Calendar className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Draft Surveys</p>
              <p className="text-2xl font-bold text-gray-900">{stats.draft}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <Users className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Closed Surveys</p>
              <p className="text-2xl font-bold text-gray-900">{stats.closed}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Responses</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalResponses}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search surveys..."
                className="input pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <select
              className="input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="closed">Closed</option>
            </select>
            
            <select
              className="input"
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field);
                setSortOrder(order);
              }}
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="title-asc">Title A-Z</option>
              <option value="title-desc">Title Z-A</option>
              <option value="responseCount-desc">Most Responses</option>
            </select>
          </div>
        </div>
      </div>

      {/* Surveys List */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Your Surveys</h3>
          <p className="card-description">
            Manage and monitor your survey campaigns
          </p>
        </div>
        <div className="card-content">
          {surveys.length === 0 ? (
            <div className="text-center py-12">
              <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No surveys</h3>
              <p className="mt-1 text-sm text-gray-500">
                Get started by creating your first survey.
              </p>
              <div className="mt-6">
                <Link
                  to="/create-survey"
                  className="btn btn-primary btn-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Survey
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {surveys.map((survey) => (
                <div key={survey._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold text-gray-900">
                          {survey.title}
                        </h4>
                        {getStatusBadge(survey.status)}
                      </div>
                      
                      {survey.description && (
                        <p className="text-gray-600 mb-3">{survey.description}</p>
                      )}
                      
                      <div className="flex items-center gap-6 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Created {formatRelativeTime(survey.createdAt)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {survey.responseCount} responses
                        </div>
                        <div className="flex items-center gap-1">
                          <BarChart3 className="h-4 w-4" />
                          {survey.questions.length} questions
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      {survey.status === 'active' && (
                        <button
                          onClick={() => handleCopyShareUrl(survey.shareUrl)}
                          className="btn btn-outline btn-sm"
                          title="Copy share link"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      )}
                      
                      <Link
                        to={`/survey/${survey._id}/analytics`}
                        className="btn btn-outline btn-sm"
                        title="View analytics"
                      >
                        <BarChart3 className="h-4 w-4" />
                      </Link>
                      
                      {survey.status === 'draft' && (
                        <>
                          <Link
                            to={`/edit-survey/${survey._id}`}
                            className="btn btn-outline btn-sm"
                            title="Edit survey"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handlePublishSurvey(survey._id)}
                            className="btn btn-primary btn-sm"
                            title="Publish survey"
                          >
                            Publish
                          </button>
                        </>
                      )}
                      
                      {survey.status === 'active' && (
                        <button
                          onClick={() => handleCloseSurvey(survey._id)}
                          className="btn btn-outline btn-sm"
                          title="Close survey"
                        >
                          Close
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleDeleteSurvey(survey._id)}
                        className="btn btn-outline btn-sm text-red-600 hover:text-red-700"
                        title="Delete survey"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
