import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSurvey } from '../contexts/SurveyContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { 
  Download, 
  Share2, 
  Users, 
  Clock, 
  TrendingUp, 
  Eye,
  ArrowLeft,
  Calendar,
  Smartphone,
  Monitor,
  Tablet
} from 'lucide-react';
import { formatDate, formatRelativeTime, generateShareUrl, copyToClipboard } from '../utils';

const SurveyAnalytics = () => {
  const { id } = useParams();
  const { currentSurvey, loading, fetchSurveyAnalytics, exportResponses } = useSurvey();
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  useEffect(() => {
    if (id) {
      fetchAnalytics();
    }
  }, [id]);

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const data = await fetchSurveyAnalytics(id);
      setAnalytics(data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleExport = async (format) => {
    try {
      await exportResponses(id, format);
    } catch (error) {
      console.error('Failed to export:', error);
    }
  };

  const handleCopyShareUrl = async () => {
    if (currentSurvey?.shareUrl) {
      const fullUrl = generateShareUrl(currentSurvey.shareUrl);
      const success = await copyToClipboard(fullUrl);
      if (success) {
        // Toast notification will be handled by the context
      }
    }
  };

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const getDeviceIcon = (deviceType) => {
    switch (deviceType) {
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      case 'tablet': return <Tablet className="h-4 w-4" />;
      case 'desktop': return <Monitor className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  if (loading || loadingAnalytics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentSurvey || !analytics) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Survey Not Found</h1>
        <p className="text-gray-600 mb-6">The survey you're looking for doesn't exist.</p>
        <Link to="/dashboard" className="btn btn-primary btn-md">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-2xl font-bold text-gray-900">{currentSurvey.title}</h1>
          </div>
          <p className="text-gray-600">Survey Analytics & Insights</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          <button
            onClick={handleCopyShareUrl}
            className="btn btn-outline btn-md"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Copy Link
          </button>
          <button
            onClick={() => handleExport('csv')}
            className="btn btn-outline btn-md"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Responses</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.totalResponses}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completion Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(analytics.completionRate)}%
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg. Time</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(analytics.averageCompletionTime)}s
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Eye className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Questions</p>
              <p className="text-2xl font-bold text-gray-900">{currentSurvey.questions.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Response Trends */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-4">Response Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={Object.entries(analytics.responsesByDay).map(([date, count]) => ({
            date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            responses: count
          }))}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Area type="monotone" dataKey="responses" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Device Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4">Device Types</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={Object.entries(analytics.responsesByDevice).map(([device, count]) => ({
                  name: device,
                  value: count
                }))}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {Object.entries(analytics.responsesByDevice).map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-4">Device Breakdown</h3>
          <div className="space-y-4">
            {Object.entries(analytics.responsesByDevice).map(([device, count]) => (
              <div key={device} className="flex items-center justify-between">
                <div className="flex items-center">
                  {getDeviceIcon(device)}
                  <span className="ml-2 text-sm font-medium text-gray-700 capitalize">
                    {device}
                  </span>
                </div>
                <div className="flex items-center">
                  <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${(count / analytics.totalResponses) * 100}%`
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Question Analytics */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-6">Question Analytics</h3>
        <div className="space-y-8">
          {analytics.questionAnalytics.map((questionAnalytics, index) => (
            <div key={questionAnalytics.questionId} className="border-b border-gray-200 pb-6 last:border-b-0">
              <div className="mb-4">
                <h4 className="text-md font-medium text-gray-900 mb-2">
                  Q{index + 1}: {questionAnalytics.questionText}
                </h4>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {questionAnalytics.questionType}
                  </span>
                  <span>{questionAnalytics.totalAnswers} responses</span>
                </div>
              </div>

              {/* Multiple Choice / Single Choice Charts */}
              {['multiple-choice', 'single-choice', 'dropdown', 'checkbox'].includes(questionAnalytics.questionType) && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-3">Response Distribution</h5>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={questionAnalytics.responses}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="value" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#3B82F6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-3">Response Details</h5>
                    <div className="space-y-2">
                      {questionAnalytics.responses.map((response, responseIndex) => (
                        <div key={responseIndex} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{response.value}</span>
                          <div className="flex items-center">
                            <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${response.percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-sm font-medium text-gray-900">
                              {response.count} ({response.percentage.toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Rating Chart */}
              {questionAnalytics.questionType === 'rating' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-3">Rating Distribution</h5>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={Object.entries(questionAnalytics.responses.distribution).map(([rating, count]) => ({
                        rating: `${rating} star${rating > 1 ? 's' : ''}`,
                        count
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="rating" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#F59E0B" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-3">Rating Summary</h5>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">Average Rating</span>
                        <span className="text-lg font-bold text-gray-900">
                          {questionAnalytics.responses.average.toFixed(1)} ⭐
                        </span>
                      </div>
                      <div className="space-y-2">
                        {Object.entries(questionAnalytics.responses.distribution).map(([rating, count]) => (
                          <div key={rating} className="flex items-center justify-between">
                            <span className="text-sm text-gray-700">{rating} star{rating > 1 ? 's' : ''}</span>
                            <div className="flex items-center">
                              <div className="w-24 bg-gray-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-yellow-400 h-2 rounded-full"
                                  style={{ 
                                    width: `${(count / questionAnalytics.totalAnswers) * 100}%` 
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-900">{count}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Text Responses */}
              {['text', 'textarea'].includes(questionAnalytics.questionType) && (
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-3">Text Responses</h5>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                    <p className="text-sm text-gray-600">
                      Text responses are available in the exported data. 
                      <button
                        onClick={() => handleExport('csv')}
                        className="text-blue-600 hover:text-blue-800 ml-1"
                      >
                        Export to view all responses.
                      </button>
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Responses */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-4">Recent Responses</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Respondent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Device
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Completion Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submitted
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analytics.responses.slice(0, 10).map((response) => (
                <tr key={response._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {response.respondent ? response.respondent.name : 'Anonymous'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                      {getDeviceIcon(response.metadata.deviceType)}
                      <span className="ml-2 capitalize">{response.metadata.deviceType}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {response.metadata.completionTime || 0}s
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatRelativeTime(response.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SurveyAnalytics;
