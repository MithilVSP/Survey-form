import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSurvey } from '../contexts/SurveyContext';
import { 
  Plus, 
  Trash2, 
  GripVertical, 
  Settings, 
  Eye,
  Save,
  Play,
  ArrowLeft
} from 'lucide-react';
import { questionTypes, generateRandomId } from '../utils';

const EditSurvey = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentSurvey, loading, fetchSurvey, updateSurvey, publishSurvey } = useSurvey();
  
  const [surveyData, setSurveyData] = useState(null);
  const [activeTab, setActiveTab] = useState('questions');
  const [draggedQuestion, setDraggedQuestion] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) {
      fetchSurvey(id);
    }
  }, [id]);

  useEffect(() => {
    if (currentSurvey) {
      setSurveyData(currentSurvey);
    }
  }, [currentSurvey]);

  const addQuestion = (type) => {
    const newQuestion = {
      _id: generateRandomId(),
      questionText: '',
      questionType: type,
      options: type === 'multiple-choice' || type === 'single-choice' || type === 'dropdown' || type === 'checkbox' 
        ? [{ text: 'Option 1', value: 'option1' }, { text: 'Option 2', value: 'option2' }]
        : [],
      required: false,
      order: surveyData.questions.length
    };
    
    setSurveyData(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
  };

  const updateQuestion = (questionId, updates) => {
    setSurveyData(prev => ({
      ...prev,
      questions: prev.questions.map(q => 
        q._id === questionId ? { ...q, ...updates } : q
      )
    }));
  };

  const deleteQuestion = (questionId) => {
    setSurveyData(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q._id !== questionId)
        .map((q, index) => ({ ...q, order: index }))
    }));
  };

  const addOption = (questionId) => {
    const question = surveyData.questions.find(q => q._id === questionId);
    const newOption = {
      text: `Option ${question.options.length + 1}`,
      value: `option${question.options.length + 1}`
    };
    
    updateQuestion(questionId, {
      options: [...question.options, newOption]
    });
  };

  const updateOption = (questionId, optionIndex, updates) => {
    const question = surveyData.questions.find(q => q._id === questionId);
    const newOptions = [...question.options];
    newOptions[optionIndex] = { ...newOptions[optionIndex], ...updates };
    
    updateQuestion(questionId, { options: newOptions });
  };

  const deleteOption = (questionId, optionIndex) => {
    const question = surveyData.questions.find(q => q._id === questionId);
    const newOptions = question.options.filter((_, index) => index !== optionIndex);
    
    updateQuestion(questionId, { options: newOptions });
  };

  const handleDragStart = (e, questionId) => {
    setDraggedQuestion(questionId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, targetQuestionId) => {
    e.preventDefault();
    
    if (draggedQuestion === targetQuestionId) return;
    
    const questions = [...surveyData.questions];
    const draggedIndex = questions.findIndex(q => q._id === draggedQuestion);
    const targetIndex = questions.findIndex(q => q._id === targetQuestionId);
    
    const draggedQuestionData = questions[draggedIndex];
    questions.splice(draggedIndex, 1);
    questions.splice(targetIndex, 0, draggedQuestionData);
    
    // Update order
    const reorderedQuestions = questions.map((q, index) => ({ ...q, order: index }));
    
    setSurveyData(prev => ({
      ...prev,
      questions: reorderedQuestions
    }));
    
    setDraggedQuestion(null);
  };

  const handleSave = async () => {
    if (!surveyData.title.trim()) {
      alert('Please enter a survey title');
      return;
    }
    
    if (surveyData.questions.length === 0) {
      alert('Please add at least one question');
      return;
    }
    
    // Validate questions
    for (const question of surveyData.questions) {
      if (!question.questionText.trim()) {
        alert('Please fill in all question texts');
        return;
      }
      
      if (['multiple-choice', 'single-choice', 'dropdown', 'checkbox'].includes(question.questionType)) {
        if (question.options.length < 2) {
          alert('Please add at least 2 options for multiple choice questions');
          return;
        }
        
        for (const option of question.options) {
          if (!option.text.trim()) {
            alert('Please fill in all option texts');
            return;
          }
        }
      }
    }
    
    setSaving(true);
    
    try {
      await updateSurvey(id, surveyData);
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to save survey:', error);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      await publishSurvey(id);
      navigate('/dashboard');
    } catch (error) {
      console.error('Failed to publish survey:', error);
    }
  };

  const renderQuestion = (question, index) => {
    return (
      <div
        key={question._id}
        draggable
        onDragStart={(e) => handleDragStart(e, question._id)}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, question._id)}
        className="card p-6 mb-4 hover:shadow-md transition-shadow"
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 cursor-move">
            <GripVertical className="h-5 w-5 text-gray-400" />
          </div>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-gray-500">Question {index + 1}</span>
              <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                {questionTypes.find(t => t.value === question.questionType)?.label}
              </span>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={question.required}
                  onChange={(e) => updateQuestion(question._id, { required: e.target.checked })}
                  className="mr-2"
                />
                <span className="text-sm text-gray-600">Required</span>
              </label>
            </div>
            
            <input
              type="text"
              placeholder="Enter your question..."
              className="input w-full mb-4"
              value={question.questionText}
              onChange={(e) => updateQuestion(question._id, { questionText: e.target.value })}
            />
            
            {/* Options for choice-based questions */}
            {['multiple-choice', 'single-choice', 'dropdown', 'checkbox'].includes(question.questionType) && (
              <div className="space-y-2">
                {question.options.map((option, optionIndex) => (
                  <div key={optionIndex} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder={`Option ${optionIndex + 1}`}
                      className="input flex-1"
                      value={option.text}
                      onChange={(e) => updateOption(question._id, optionIndex, { text: e.target.value })}
                    />
                    <button
                      onClick={() => deleteOption(question._id, optionIndex)}
                      className="btn btn-outline btn-sm text-red-600 hover:text-red-700"
                      disabled={question.options.length <= 2}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                
                <button
                  onClick={() => addOption(question._id)}
                  className="btn btn-outline btn-sm"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Option
                </button>
              </div>
            )}
            
            {/* Rating scale preview */}
            {question.questionType === 'rating' && (
              <div className="flex items-center space-x-2 text-gray-500">
                <span>1</span>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
                <span>5</span>
              </div>
            )}
          </div>
          
          <button
            onClick={() => deleteQuestion(question._id)}
            className="btn btn-outline btn-sm text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!surveyData) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Survey Not Found</h1>
        <p className="text-gray-600 mb-6">The survey you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="btn btn-primary btn-md"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Edit Survey</h1>
          </div>
          <p className="text-gray-600">Modify your survey questions and settings</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-outline btn-md"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
          {surveyData.status === 'draft' && (
            <button
              onClick={handlePublish}
              className="btn btn-primary btn-md"
            >
              <Play className="h-4 w-4 mr-2" />
              Publish Survey
            </button>
          )}
        </div>
      </div>

      {/* Survey Info */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold mb-4">Survey Information</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Survey Title *
            </label>
            <input
              type="text"
              placeholder="Enter survey title..."
              className="input w-full"
              value={surveyData.title}
              onChange={(e) => setSurveyData(prev => ({ ...prev, title: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              placeholder="Enter survey description..."
              className="input w-full min-h-[100px] resize-none"
              value={surveyData.description}
              onChange={(e) => setSurveyData(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('questions')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'questions'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Questions ({surveyData.questions.length})
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'settings'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Settings
          </button>
        </nav>
      </div>

      {/* Questions Tab */}
      {activeTab === 'questions' && (
        <div>
          {/* Question Types */}
          <div className="card p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Add Question</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {questionTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => addQuestion(type.value)}
                  className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <span className="text-2xl mb-2">{type.icon}</span>
                  <span className="text-sm font-medium text-gray-700">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Questions List */}
          <div>
            {surveyData.questions.length === 0 ? (
              <div className="card p-12 text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No questions yet</h3>
                <p className="text-gray-600 mb-6">Add your first question to get started</p>
                <button
                  onClick={() => addQuestion('multiple-choice')}
                  className="btn btn-primary btn-md"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Question
                </button>
              </div>
            ) : (
              surveyData.questions.map((question, index) => renderQuestion(question, index))
            )}
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold mb-6">Survey Settings</h3>
          
          <div className="space-y-6">
            <div>
              <h4 className="text-md font-medium text-gray-900 mb-4">Response Settings</h4>
              <div className="space-y-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={surveyData.settings.allowAnonymous}
                    onChange={(e) => setSurveyData(prev => ({
                      ...prev,
                      settings: { ...prev.settings, allowAnonymous: e.target.checked }
                    }))}
                    className="mr-3"
                  />
                  <span className="text-sm text-gray-700">Allow anonymous responses</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={surveyData.settings.allowMultipleResponses}
                    onChange={(e) => setSurveyData(prev => ({
                      ...prev,
                      settings: { ...prev.settings, allowMultipleResponses: e.target.checked }
                    }))}
                    className="mr-3"
                  />
                  <span className="text-sm text-gray-700">Allow multiple responses per user</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={surveyData.settings.showProgressBar}
                    onChange={(e) => setSurveyData(prev => ({
                      ...prev,
                      settings: { ...prev.settings, showProgressBar: e.target.checked }
                    }))}
                    className="mr-3"
                  />
                  <span className="text-sm text-gray-700">Show progress bar</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={surveyData.settings.randomizeQuestions}
                    onChange={(e) => setSurveyData(prev => ({
                      ...prev,
                      settings: { ...prev.settings, randomizeQuestions: e.target.checked }
                    }))}
                    className="mr-3"
                  />
                  <span className="text-sm text-gray-700">Randomize question order</span>
                </label>
              </div>
            </div>
            
            <div>
              <h4 className="text-md font-medium text-gray-900 mb-4">Theme Settings</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Primary Color
                  </label>
                  <input
                    type="color"
                    value={surveyData.settings.theme.primaryColor}
                    onChange={(e) => setSurveyData(prev => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        theme: { ...prev.settings.theme, primaryColor: e.target.value }
                      }
                    }))}
                    className="w-full h-10 border border-gray-300 rounded"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Secondary Color
                  </label>
                  <input
                    type="color"
                    value={surveyData.settings.theme.secondaryColor}
                    onChange={(e) => setSurveyData(prev => ({
                      ...prev,
                      settings: {
                        ...prev.settings,
                        theme: { ...prev.settings.theme, secondaryColor: e.target.value }
                      }
                    }))}
                    className="w-full h-10 border border-gray-300 rounded"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditSurvey;
