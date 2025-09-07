import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const SurveyContext = createContext();

export const useSurvey = () => {
  const context = useContext(SurveyContext);
  if (!context) {
    throw new Error('useSurvey must be used within a SurveyProvider');
  }
  return context;
};

export const SurveyProvider = ({ children }) => {
  const [surveys, setSurveys] = useState([]);
  const [currentSurvey, setCurrentSurvey] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchSurveys = async (params = {}) => {
    setLoading(true);
    try {
      const response = await axios.get('/api/surveys', { params });
      setSurveys(response.data.surveys);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch surveys:', error);
      toast.error('Failed to load surveys');
      return { surveys: [], total: 0 };
    } finally {
      setLoading(false);
    }
  };

  const fetchSurvey = async (id) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/surveys/${id}`);
      setCurrentSurvey(response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch survey:', error);
      toast.error('Failed to load survey');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicSurvey = async (shareUrl) => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/surveys/public/${shareUrl}`);
      setCurrentSurvey(response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch public survey:', error);
      toast.error('Failed to load survey');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const createSurvey = async (surveyData) => {
    try {
      const response = await axios.post('/api/surveys', surveyData);
      toast.success('Survey created successfully');
      return response.data.survey;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create survey';
      toast.error(message);
      throw error;
    }
  };

  const updateSurvey = async (id, surveyData) => {
    try {
      const response = await axios.put(`/api/surveys/${id}`, surveyData);
      toast.success('Survey updated successfully');
      return response.data.survey;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update survey';
      toast.error(message);
      throw error;
    }
  };

  const publishSurvey = async (id) => {
    try {
      const response = await axios.put(`/api/surveys/${id}/publish`);
      toast.success('Survey published successfully');
      return response.data.survey;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to publish survey';
      toast.error(message);
      throw error;
    }
  };

  const closeSurvey = async (id) => {
    try {
      const response = await axios.put(`/api/surveys/${id}/close`);
      toast.success('Survey closed successfully');
      return response.data.survey;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to close survey';
      toast.error(message);
      throw error;
    }
  };

  const deleteSurvey = async (id) => {
    try {
      await axios.delete(`/api/surveys/${id}`);
      toast.success('Survey deleted successfully');
      setSurveys(surveys.filter(survey => survey._id !== id));
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete survey';
      toast.error(message);
      throw error;
    }
  };

  const submitResponse = async (responseData) => {
    try {
      const response = await axios.post('/api/responses', responseData);
      toast.success('Response submitted successfully');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit response';
      toast.error(message);
      throw error;
    }
  };

  const fetchSurveyAnalytics = async (id) => {
    try {
      const response = await axios.get(`/api/surveys/${id}/analytics`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      toast.error('Failed to load analytics');
      return null;
    }
  };

  const exportResponses = async (surveyId, format = 'csv') => {
    try {
      const response = await axios.get(`/api/responses/export/${surveyId}?format=${format}`, {
        responseType: format === 'csv' ? 'blob' : 'json'
      });
      
      if (format === 'csv') {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `survey-responses.${format}`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        toast.success('Responses exported successfully');
      } else {
        return response.data;
      }
    } catch (error) {
      console.error('Failed to export responses:', error);
      toast.error('Failed to export responses');
      throw error;
    }
  };

  const value = {
    surveys,
    currentSurvey,
    loading,
    fetchSurveys,
    fetchSurvey,
    fetchPublicSurvey,
    createSurvey,
    updateSurvey,
    publishSurvey,
    closeSurvey,
    deleteSurvey,
    submitResponse,
    fetchSurveyAnalytics,
    exportResponses,
    setCurrentSurvey
  };

  return (
    <SurveyContext.Provider value={value}>
      {children}
    </SurveyContext.Provider>
  );
};
