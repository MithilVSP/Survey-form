import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSurvey } from '../contexts/SurveyContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Circle, 
  Square, 
  CheckSquare,
  Star,
  ChevronDown
} from 'lucide-react';

const FillSurvey = () => {
  const { shareUrl } = useParams();
  const navigate = useNavigate();
  const { currentSurvey, loading, fetchPublicSurvey, submitResponse } = useSurvey();
  const { user } = useAuth();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(new Date());
  const [hasResponded, setHasResponded] = useState(false);

  useEffect(() => {
    if (shareUrl) {
      fetchPublicSurvey(shareUrl);
    }
  }, [shareUrl]);

  useEffect(() => {
    if (currentSurvey?.hasResponded) {
      setHasResponded(true);
    }
  }, [currentSurvey]);

  const handleAnswerChange = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < currentSurvey.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    
    try {
      const responseData = {
        surveyId: currentSurvey._id,
        answers: Object.entries(answers).map(([questionId, answer]) => ({
          questionId,
          answer,
          questionType: currentSurvey.questions.find(q => q._id === questionId)?.questionType
        })),
        metadata: {
          startTime: startTime.toISOString(),
          endTime: new Date().toISOString(),
          deviceType: getDeviceType()
        }
      };

      await submitResponse(responseData);
      
      // Show success message and redirect
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error('Failed to submit response:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const getDeviceType = () => {
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  };

  const renderQuestion = (question) => {
    const currentAnswer = answers[question._id];

    switch (question.questionType) {
      case 'multiple-choice':
      case 'single-choice':
        return (
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <label
                key={index}
                className={`flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                  currentAnswer === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                }`}
              >
                <input
                  type={question.questionType === 'multiple-choice' ? 'checkbox' : 'radio'}
                  name={`question-${question._id}`}
                  value={option.value}
                  checked={question.questionType === 'multiple-choice' 
                    ? Array.isArray(currentAnswer) && currentAnswer.includes(option.value)
                    : currentAnswer === option.value
                  }
                  onChange={(e) => {
                    if (question.questionType === 'multiple-choice') {
                      const newAnswer = Array.isArray(currentAnswer) ? [...currentAnswer] : [];
                      if (e.target.checked) {
                        newAnswer.push(option.value);
                      } else {
                        const index = newAnswer.indexOf(option.value);
                        if (index > -1) newAnswer.splice(index, 1);
                      }
                      handleAnswerChange(question._id, newAnswer);
                    } else {
                      handleAnswerChange(question._id, option.value);
                    }
                  }}
                  className="sr-only"
                />
                <div className="flex items-center">
                  {question.questionType === 'multiple-choice' ? (
                    <Square className="h-5 w-5 mr-3 text-gray-400" />
                  ) : (
                    <Circle className="h-5 w-5 mr-3 text-gray-400" />
                  )}
                  <span className="text-gray-900">{option.text}</span>
                </div>
              </label>
            ))}
          </div>
        );

      case 'text':
        return (
          <input
            type="text"
            className="input w-full"
            placeholder="Enter your answer..."
            value={currentAnswer || ''}
            onChange={(e) => handleAnswerChange(question._id, e.target.value)}
          />
        );

      case 'textarea':
        return (
          <textarea
            className="input w-full min-h-[120px] resize-none"
            placeholder="Enter your answer..."
            value={currentAnswer || ''}
            onChange={(e) => handleAnswerChange(question._id, e.target.value)}
          />
        );

      case 'rating':
        const maxRating = 5;
        return (
          <div className="flex items-center space-x-2">
            {Array.from({ length: maxRating }, (_, index) => (
              <button
                key={index}
                type="button"
                className={`p-1 ${
                  (currentAnswer || 0) > index ? 'text-yellow-400' : 'text-gray-300'
                } hover:text-yellow-400 transition-colors`}
                onClick={() => handleAnswerChange(question._id, index + 1)}
              >
                <Star className="h-8 w-8 fill-current" />
              </button>
            ))}
            <span className="ml-4 text-sm text-gray-600">
              {currentAnswer ? `${currentAnswer} star${currentAnswer > 1 ? 's' : ''}` : 'Select rating'}
            </span>
          </div>
        );

      case 'dropdown':
        return (
          <div className="relative">
            <select
              className="input w-full appearance-none pr-8"
              value={currentAnswer || ''}
              onChange={(e) => handleAnswerChange(question._id, e.target.value)}
            >
              <option value="">Select an option...</option>
              {question.options.map((option, index) => (
                <option key={index} value={option.value}>
                  {option.text}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <label
                key={index}
                className={`flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50 ${
                  Array.isArray(currentAnswer) && currentAnswer.includes(option.value) 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200'
                }`}
              >
                <input
                  type="checkbox"
                  value={option.value}
                  checked={Array.isArray(currentAnswer) && currentAnswer.includes(option.value)}
                  onChange={(e) => {
                    const newAnswer = Array.isArray(currentAnswer) ? [...currentAnswer] : [];
                    if (e.target.checked) {
                      newAnswer.push(option.value);
                    } else {
                      const index = newAnswer.indexOf(option.value);
                      if (index > -1) newAnswer.splice(index, 1);
                    }
                    handleAnswerChange(question._id, newAnswer);
                  }}
                  className="sr-only"
                />
                <div className="flex items-center">
                  <CheckSquare className="h-5 w-5 mr-3 text-gray-400" />
                  <span className="text-gray-900">{option.text}</span>
                </div>
              </label>
            ))}
          </div>
        );

      default:
        return <div>Unsupported question type</div>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!currentSurvey) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Survey Not Found</h1>
          <p className="text-gray-600 mb-6">The survey you're looking for doesn't exist or is no longer active.</p>
          <button
            onClick={() => navigate('/')}
            className="btn btn-primary btn-md"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (hasResponded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Already Responded</h1>
          <p className="text-gray-600 mb-6">
            You have already submitted a response to this survey.
          </p>
          <button
            onClick={() => navigate('/')}
            className="btn btn-primary btn-md"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = currentSurvey.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / currentSurvey.questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === currentSurvey.questions.length - 1;
  const canProceed = currentQuestion?.required 
    ? answers[currentQuestion._id] && 
      (Array.isArray(answers[currentQuestion._id]) 
        ? answers[currentQuestion._id].length > 0 
        : answers[currentQuestion._id].toString().trim() !== '')
    : true;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </button>
            <div className="text-sm text-gray-500">
              {user ? `Signed in as ${user.name}` : 'Anonymous'}
            </div>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{currentSurvey.title}</h1>
          {currentSurvey.description && (
            <p className="text-gray-600">{currentSurvey.description}</p>
          )}
          
          {/* Progress Bar */}
          {currentSurvey.settings.showProgressBar && (
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>Question {currentQuestionIndex + 1} of {currentSurvey.questions.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Question */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {currentQuestion.questionText}
              {currentQuestion.required && (
                <span className="text-red-500 ml-1">*</span>
              )}
            </h2>
          </div>
          
          <div className="mb-8">
            {renderQuestion(currentQuestion)}
          </div>
          
          {/* Navigation */}
          <div className="flex justify-between items-center">
            <button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              className="btn btn-outline btn-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </button>
            
            <div className="flex space-x-2">
              {currentSurvey.questions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestionIndex(index)}
                  className={`w-3 h-3 rounded-full ${
                    index === currentQuestionIndex 
                      ? 'bg-blue-600' 
                      : answers[currentSurvey.questions[index]._id] 
                        ? 'bg-green-500' 
                        : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
            
            {isLastQuestion ? (
              <button
                onClick={handleSubmit}
                disabled={!canProceed || submitting}
                className="btn btn-primary btn-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </div>
                ) : (
                  'Submit Survey'
                )}
              </button>
            ) : (
              <button
                onClick={handleNext}
                disabled={!canProceed}
                className="btn btn-primary btn-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FillSurvey;
