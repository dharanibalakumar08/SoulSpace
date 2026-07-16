const mongoose = require('mongoose');

const journalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    maxlength: 200,
    default: '',
  },
  content: {
    type: String,
    required: [true, 'Journal content is required'],
  },
  // Rich text content (HTML from editor)
  contentHTML: { type: String },
  // AI-generated prompt used
  prompt: { type: String },
  // AI Analysis
  sentiment: {
    score: { type: Number }, // -1 to 1
    label: { type: String },
    emotions: [{
      label: String,
      score: Number,
    }],
  },
  // AI-generated reflection questions
  reflectionQuestions: [{ type: String }],
  // AI summary for weekly report
  aiSummary: { type: String },
  // Keywords extracted
  keywords: [{ type: String }],
  // Mood at time of writing
  moodAtWriting: {
    type: String,
    enum: ['amazing', 'happy', 'good', 'okay', 'sad', 'anxious', 'stressed', 'exhausted', 'angry'],
  },
  // Privacy
  isPrivate: { type: Boolean, default: true },
  // Tags
  tags: [{ type: String }],
  date: {
    type: Date,
    default: Date.now,
    index: true,
  },
  wordCount: { type: Number, default: 0 },
}, {
  timestamps: true,
});

journalSchema.index({ user: 1, date: -1 });

// Calculate word count before saving
journalSchema.pre('save', function (next) {
  if (this.content) {
    this.wordCount = this.content.trim().split(/\s+/).length;
  }
  next();
});

module.exports = mongoose.model('Journal', journalSchema);
