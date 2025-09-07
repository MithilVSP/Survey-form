const express = require('express');
const { body, validationResult } = require('express-validator');
const Survey = require('../models/Survey');
const Response = require('../models/Response');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Helper to remove provided _id fields from questions and options
function sanitizeQuestions(questions) {
  if (!Array.isArray(questions)) return questions;
  return questions.map(q => {
    // shallow copy
    const clean = { ...q };
    if (clean._id) delete clean._id;
    if (Array.isArray(clean.options)) {
      clean.options = clean.options.map(opt => {
        const o = { ...opt };
        if (o._id) delete o._id;
        return o;
      });
    }
    return clean;
  });
}

// @route   GET /api/surveys
// @desc    Get all surveys for authenticated user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const query = { creator: req.user._id };

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const surveys = await Survey.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('creator', 'name email');

    const total = await Survey.countDocuments(query);

    res.json({
      surveys,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get surveys error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/surveys/:id
// @desc    Get single survey
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id)
      .populate('creator', 'name email');

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    // Check if user is creator or admin
    if (survey.creator._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(survey);
  } catch (error) {
    console.error('Get survey error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/surveys/public/:shareUrl
// @desc    Get survey by share URL for filling
// @access  Public
router.get('/public/:shareUrl', optionalAuth, async (req, res) => {
  try {
    const survey = await Survey.findOne({ 
      shareUrl: req.params.shareUrl,
      status: 'active'
    }).populate('creator', 'name');

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found or inactive' });
    }

    // Check if user already responded (if not anonymous)
    if (req.user && !survey.settings.allowMultipleResponses) {
      const existingResponse = await Response.findOne({
        survey: survey._id,
        respondent: req.user._id
      });

      if (existingResponse) {
        return res.status(400).json({ 
          message: 'You have already responded to this survey',
          hasResponded: true
        });
      }
    }

    res.json(survey);
  } catch (error) {
    console.error('Get public survey error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/surveys
// @desc    Create new survey
// @access  Private
router.post('/', auth, [
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title is required and must be less than 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters'),
  body('questions').isArray({ min: 1 }).withMessage('At least one question is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, questions, settings } = req.body;

    // Remove any provided _id fields from questions/options to avoid ObjectId casting errors
    const cleanQuestions = sanitizeQuestions(questions);

    const survey = new Survey({
      title,
      description,
      questions: cleanQuestions,
      settings: settings || {},
      creator: req.user._id
    });

    await survey.save();
    await survey.populate('creator', 'name email');

    res.status(201).json({
      message: 'Survey created successfully',
      survey
    });
  } catch (error) {
    console.error('Create survey error:', error);
    res.status(500).json({ message: 'Server error during survey creation' });
  }
});

// @route   PUT /api/surveys/:id
// @desc    Update survey
// @access  Private
router.put('/:id', auth, [
  body('title').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Title must be less than 100 characters'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const survey = await Survey.findById(req.params.id);

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    // Check if user is creator or admin
    if (survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Don't allow editing published surveys
    if (survey.status === 'active') {
      return res.status(400).json({ message: 'Cannot edit active survey' });
    }

    const { title, description, questions, settings } = req.body;

    if (title) survey.title = title;
    if (description !== undefined) survey.description = description;
    if (questions) survey.questions = sanitizeQuestions(questions);
    if (settings) survey.settings = { ...survey.settings, ...settings };

    await survey.save();
    await survey.populate('creator', 'name email');

    res.json({
      message: 'Survey updated successfully',
      survey
    });
  } catch (error) {
    console.error('Update survey error:', error);
    res.status(500).json({ message: 'Server error during survey update' });
  }
});

// @route   PUT /api/surveys/:id/publish
// @desc    Publish survey
// @access  Private
router.put('/:id/publish', auth, async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id);

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    // Check if user is creator or admin
    if (survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (survey.status === 'active') {
      return res.status(400).json({ message: 'Survey is already published' });
    }

    survey.status = 'active';
    survey.publishedAt = new Date();
    await survey.save();

    res.json({
      message: 'Survey published successfully',
      survey
    });
  } catch (error) {
    console.error('Publish survey error:', error);
    res.status(500).json({ message: 'Server error during survey publishing' });
  }
});

// @route   PUT /api/surveys/:id/close
// @desc    Close survey
// @access  Private
router.put('/:id/close', auth, async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id);

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    // Check if user is creator or admin
    if (survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    survey.status = 'closed';
    survey.closedAt = new Date();
    await survey.save();

    res.json({
      message: 'Survey closed successfully',
      survey
    });
  } catch (error) {
    console.error('Close survey error:', error);
    res.status(500).json({ message: 'Server error during survey closing' });
  }
});

// @route   DELETE /api/surveys/:id
// @desc    Delete survey
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id);

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    // Check if user is creator or admin
    if (survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Delete associated responses
    await Response.deleteMany({ survey: survey._id });

    await Survey.findByIdAndDelete(req.params.id);

    res.json({ message: 'Survey deleted successfully' });
  } catch (error) {
    console.error('Delete survey error:', error);
    res.status(500).json({ message: 'Server error during survey deletion' });
  }
});

// @route   GET /api/surveys/:id/analytics
// @desc    Get survey analytics
// @access  Private
router.get('/:id/analytics', auth, async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id);

    if (!survey) {
      return res.status(404).json({ message: 'Survey not found' });
    }

    // Check if user is creator or admin
    if (survey.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const responses = await Response.find({ survey: survey._id })
      .populate('respondent', 'name email')
      .sort({ createdAt: -1 });

    // Calculate analytics
    const analytics = {
      totalResponses: responses.length,
      completionRate: responses.filter(r => r.isComplete).length / Math.max(responses.length, 1) * 100,
      averageCompletionTime: responses.reduce((sum, r) => sum + (r.metadata.completionTime || 0), 0) / Math.max(responses.length, 1),
      responsesByDevice: responses.reduce((acc, r) => {
        acc[r.metadata.deviceType] = (acc[r.metadata.deviceType] || 0) + 1;
        return acc;
      }, {}),
      responsesByDay: responses.reduce((acc, r) => {
        const day = r.createdAt.toISOString().split('T')[0];
        acc[day] = (acc[day] || 0) + 1;
        return acc;
      }, {}),
      questionAnalytics: survey.questions.map(question => {
        const questionResponses = responses.map(r => 
          r.answers.find(a => a.questionId.toString() === question._id.toString())
        ).filter(Boolean);

        let analytics = {
          questionId: question._id,
          questionText: question.questionText,
          questionType: question.questionType,
          totalAnswers: questionResponses.length,
          responses: []
        };

        if (['multiple-choice', 'single-choice', 'dropdown', 'checkbox'].includes(question.questionType)) {
          const optionCounts = {};
          question.options.forEach(option => {
            optionCounts[option.value] = 0;
          });

          questionResponses.forEach(response => {
            if (Array.isArray(response.answer)) {
              response.answer.forEach(ans => {
                if (optionCounts.hasOwnProperty(ans)) {
                  optionCounts[ans]++;
                }
              });
            } else if (optionCounts.hasOwnProperty(response.answer)) {
              optionCounts[response.answer]++;
            }
          });

          analytics.responses = Object.entries(optionCounts).map(([value, count]) => ({
            value,
            count,
            percentage: questionResponses.length > 0 ? (count / questionResponses.length) * 100 : 0
          }));
        } else if (question.questionType === 'rating') {
          const ratings = questionResponses.map(r => parseInt(r.answer)).filter(r => !isNaN(r));
          analytics.responses = {
            average: ratings.length > 0 ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length : 0,
            distribution: ratings.reduce((acc, r) => {
              acc[r] = (acc[r] || 0) + 1;
              return acc;
            }, {})
          };
        }

        return analytics;
      })
    };

    res.json({
      survey: {
        id: survey._id,
        title: survey.title,
        status: survey.status,
        createdAt: survey.createdAt,
        publishedAt: survey.publishedAt
      },
      analytics,
      responses: responses.slice(0, 100) // Limit to recent 100 responses
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
