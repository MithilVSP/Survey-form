const express = require('express');
const { body, validationResult } = require('express-validator');
const Survey = require('../models/Survey');
const Response = require('../models/Response');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/responses
// @desc    Submit survey response
// @access  Public (with optional auth)
router.post('/', optionalAuth, [
  body('surveyId').isMongoId().withMessage('Valid survey ID is required'),
  body('answers').isArray({ min: 1 }).withMessage('At least one answer is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { surveyId, answers, metadata } = req.body;

    // Find survey
    const survey = await Survey.findById(surveyId);
    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    if (survey.status !== 'active') {
      return res.status(400).json({ message: 'Survey is not active' });
    }

    // Check if user already responded (if not anonymous and not allowing multiple responses)
    if (req.user && !survey.settings.allowMultipleResponses) {
      const existingResponse = await Response.findOne({
        survey: surveyId,
        respondent: req.user._id
      });

      if (existingResponse) {
        return res.status(400).json({ 
          message: 'You have already responded to this survey',
          hasResponded: true
        });
      }
    }

    // Validate answers against survey questions
    const questionIds = survey.questions.map(q => q._id.toString());
    const answerQuestionIds = answers.map(a => a.questionId.toString());
    
    const invalidQuestions = answerQuestionIds.filter(id => !questionIds.includes(id));
    if (invalidQuestions.length > 0) {
      return res.status(400).json({ 
        message: 'Invalid question IDs provided',
        invalidQuestions
      });
    }

    // Check required questions
    const requiredQuestions = survey.questions.filter(q => q.required);
    const answeredQuestionIds = answers.map(a => a.questionId.toString());
    const missingRequired = requiredQuestions.filter(q => 
      !answeredQuestionIds.includes(q._id.toString())
    );

    if (missingRequired.length > 0) {
      return res.status(400).json({ 
        message: 'Required questions not answered',
        missingQuestions: missingRequired.map(q => ({
          questionId: q._id,
          questionText: q.questionText
        }))
      });
    }

    // Create response
    const response = new Response({
      survey: surveyId,
      respondent: req.user ? req.user._id : null,
      answers,
      metadata: {
        ...metadata,
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent'),
        deviceType: getDeviceType(req.get('User-Agent')),
        startTime: metadata?.startTime ? new Date(metadata.startTime) : new Date(),
        endTime: new Date()
      },
      isAnonymous: !req.user,
      isComplete: true
    });

    await response.save();

    // Update survey response count
    await survey.incrementResponseCount();

    res.status(201).json({
      message: 'Response submitted successfully',
      responseId: response._id
    });
  } catch (error) {
    console.error('Submit response error:', error);
    res.status(500).json({ message: 'Server error during response submission' });
  }
});

// @route   GET /api/responses/survey/:surveyId
// @desc    Get responses for a survey
// @access  Private
router.get('/survey/:surveyId', auth, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;

    // Check if user owns the survey or is admin
    const survey = await Survey.findById(req.params.surveyId);
    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    if (survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const responses = await Response.find({ survey: req.params.surveyId })
      .populate('respondent', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Response.countDocuments({ survey: req.params.surveyId });

    res.json({
      responses,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get responses error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/responses/:id
// @desc    Get single response
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const response = await Response.findById(req.params.id)
      .populate('survey', 'title creator')
      .populate('respondent', 'name email');

    if (!response) {
      return res.status(404).json({ message: 'Response not found' });
    }

    // Check if user owns the survey or is admin
    if (response.survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(response);
  } catch (error) {
    console.error('Get response error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/responses/:id
// @desc    Delete response
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const response = await Response.findById(req.params.id)
      .populate('survey', 'creator');

    if (!response) {
      return res.status(404).json({ message: 'Response not found' });
    }

    // Check if user owns the survey or is admin
    if (response.survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Response.findByIdAndDelete(req.params.id);

    // Update survey response count
    const survey = await Survey.findById(response.survey._id);
    if (survey) {
      survey.responseCount = Math.max(0, survey.responseCount - 1);
      await survey.save();
    }

    res.json({ message: 'Response deleted successfully' });
  } catch (error) {
    console.error('Delete response error:', error);
    res.status(500).json({ message: 'Server error during response deletion' });
  }
});

// @route   GET /api/responses/export/:surveyId
// @desc    Export responses to CSV
// @access  Private
router.get('/export/:surveyId', auth, async (req, res) => {
  try {
    const { format = 'csv' } = req.query;

    // Check if user owns the survey or is admin
    const survey = await Survey.findById(req.params.surveyId);
    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    if (survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const responses = await Response.find({ survey: req.params.surveyId })
      .populate('respondent', 'name email')
      .sort({ createdAt: -1 });

    if (format === 'csv') {
      // Generate CSV
      const csvData = generateCSV(survey, responses);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${survey.title}-responses.csv"`);
      res.send(csvData);
    } else {
      // Return JSON
      res.json({
        survey: {
          id: survey._id,
          title: survey.title,
          description: survey.description
        },
        responses: responses.map(response => ({
          id: response._id,
          respondent: response.respondent ? {
            name: response.respondent.name,
            email: response.respondent.email
          } : null,
          isAnonymous: response.isAnonymous,
          answers: response.answers,
          metadata: response.metadata,
          createdAt: response.createdAt
        }))
      });
    }
  } catch (error) {
    console.error('Export responses error:', error);
    res.status(500).json({ message: 'Server error during export' });
  }
});

// Helper function to determine device type
function getDeviceType(userAgent) {
  if (!userAgent) return 'desktop';
  
  const mobileRegex = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
  const tabletRegex = /iPad|Android(?=.*\bMobile\b)/i;
  
  if (tabletRegex.test(userAgent)) return 'tablet';
  if (mobileRegex.test(userAgent)) return 'mobile';
  return 'desktop';
}

// Helper function to generate CSV
function generateCSV(survey, responses) {
  const headers = [
    'Response ID',
    'Respondent Name',
    'Respondent Email',
    'Submission Date',
    'Completion Time (seconds)',
    'Device Type',
    'IP Address'
  ];

  // Add question headers
  survey.questions.forEach((question, index) => {
    headers.push(`Q${index + 1}: ${question.questionText}`);
  });

  const rows = responses.map(response => {
    const row = [
      response._id,
      response.respondent?.name || 'Anonymous',
      response.respondent?.email || 'N/A',
      response.createdAt.toISOString(),
      response.metadata.completionTime || 0,
      response.metadata.deviceType || 'desktop',
      response.metadata.ipAddress || 'N/A'
    ];

    // Add answers
    survey.questions.forEach(question => {
      const answer = response.answers.find(a => 
        a.questionId.toString() === question._id.toString()
      );
      
      if (answer) {
        if (Array.isArray(answer.answer)) {
          row.push(answer.answer.join('; '));
        } else {
          row.push(answer.answer);
        }
      } else {
        row.push('');
      }
    });

    return row;
  });

  // Convert to CSV
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  return csvContent;
}

module.exports = router;
