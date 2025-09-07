const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true
  },
  questionType: {
    type: String,
    enum: ['multiple-choice', 'single-choice', 'text', 'textarea', 'rating', 'dropdown', 'checkbox'],
    required: [true, 'Question type is required']
  },
  options: [{
    text: {
      type: String,
      required: true,
      trim: true
    },
    value: {
      type: String,
      required: true,
      trim: true
    }
  }],
  required: {
    type: Boolean,
    default: false
  },
  order: {
    type: Number,
    required: true
  },
  conditionalLogic: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  }
});

const surveySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Survey title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questions: [questionSchema],
  settings: {
    allowAnonymous: {
      type: Boolean,
      default: true
    },
    allowMultipleResponses: {
      type: Boolean,
      default: false
    },
    showProgressBar: {
      type: Boolean,
      default: true
    },
    randomizeQuestions: {
      type: Boolean,
      default: false
    },
    theme: {
      primaryColor: {
        type: String,
        default: '#3B82F6'
      },
      secondaryColor: {
        type: String,
        default: '#F3F4F6'
      },
      fontFamily: {
        type: String,
        default: 'Inter'
      }
    },
    branding: {
      logo: {
        type: String,
        default: ''
      },
      customCSS: {
        type: String,
        default: ''
      }
    }
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'closed'],
    default: 'draft'
  },
  publishedAt: {
    type: Date
  },
  closedAt: {
    type: Date
  },
  responseCount: {
    type: Number,
    default: 0
  },
  shareUrl: {
    type: String,
    unique: true,
    sparse: true
  }
}, {
  timestamps: true
});

// Generate share URL before saving
surveySchema.pre('save', function(next) {
  if (this.isNew && !this.shareUrl) {
    this.shareUrl = `survey-${this._id.toString().slice(-8)}`;
  }
  next();
});

// Update response count
surveySchema.methods.incrementResponseCount = function() {
  this.responseCount += 1;
  return this.save();
};

module.exports = mongoose.model('Survey', surveySchema);
