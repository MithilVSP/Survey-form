const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema({
  survey: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Survey',
    required: true
  },
  respondent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null // null for anonymous responses
  },
  answers: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },
    answer: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    questionType: {
      type: String,
      required: true
    }
  }],
  metadata: {
    ipAddress: {
      type: String
    },
    userAgent: {
      type: String
    },
    deviceType: {
      type: String,
      enum: ['desktop', 'tablet', 'mobile'],
      default: 'desktop'
    },
    completionTime: {
      type: Number, // in seconds
      default: 0
    },
    startTime: {
      type: Date,
      default: Date.now
    },
    endTime: {
      type: Date,
      default: Date.now
    }
  },
  isComplete: {
    type: Boolean,
    default: true
  },
  isAnonymous: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for efficient queries
responseSchema.index({ survey: 1, createdAt: -1 });
responseSchema.index({ respondent: 1, createdAt: -1 });

// Calculate completion time
responseSchema.pre('save', function(next) {
  if (this.metadata.startTime && this.metadata.endTime) {
    this.metadata.completionTime = Math.round(
      (this.metadata.endTime - this.metadata.startTime) / 1000
    );
  }
  next();
});

module.exports = mongoose.model('Response', responseSchema);
