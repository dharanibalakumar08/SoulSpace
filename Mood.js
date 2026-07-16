const mongoose = require('mongoose');

const moodSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  mood: {
    type: String,
    required: true,
    enum: ['amazing', 'happy', 'good', 'okay', 'sad', 'anxious', 'stressed', 'exhausted', 'angry'],
  },
  emoji: { type: String, required: true },
  intensity: {
    type: Number,
    required: true,
    min: 1,
    max: 10,
  },
  notes: {
    type: String,
    maxlength: 1000,
  },
  // AI analysis
  sentimentScore: { type: Number }, // -1 to 1
  sentimentLabel: { type: String }, // positive, negative, neutral
  emotions: [{
    label: String,
    score: Number,
  }],
  // Context tags
  tags: [{ type: String }],
  // Activities at time of mood
  activities: [{
    type: String,
    enum: ['work', 'exercise', 'meditation', 'social', 'reading', 'music', 'nature', 'food', 'sleep', 'hobby', 'other'],
  }],
  // Weather (optional context)
  weather: { type: String },
  // Time of day
  timeOfDay: {
    type: String,
    enum: ['morning', 'afternoon', 'evening', 'night'],
  },
  date: {
    type: Date,
    default: Date.now,
    index: true,
  },
}, {
  timestamps: true,
});

// Index for analytics queries
moodSchema.index({ user: 1, date: -1 });
moodSchema.index({ user: 1, mood: 1 });

module.exports = mongoose.model('Mood', moodSchema);
