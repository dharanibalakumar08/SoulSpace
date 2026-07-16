const mongoose = require('mongoose');

const wellnessAnalyticsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  week: { type: String, required: true }, // e.g. "2024-W08"
  year: { type: Number, required: true },
  weekNumber: { type: Number, required: true },
  // Mood analytics
  avgMoodScore: { type: Number }, // 1-9 scale
  moodDistribution: {
    amazing: { type: Number, default: 0 },
    happy: { type: Number, default: 0 },
    good: { type: Number, default: 0 },
    okay: { type: Number, default: 0 },
    sad: { type: Number, default: 0 },
    anxious: { type: Number, default: 0 },
    stressed: { type: Number, default: 0 },
    exhausted: { type: Number, default: 0 },
    angry: { type: Number, default: 0 },
  },
  // Focus analytics
  totalFocusHours: { type: Number, default: 0 },
  pomodoroCount: { type: Number, default: 0 },
  avgProductivityRating: { type: Number },
  // Habit analytics
  habitCompletionRate: { type: Number, default: 0 }, // percentage
  // Journal analytics
  journalCount: { type: Number, default: 0 },
  avgSentimentScore: { type: Number },
  // Meditation
  meditationMinutes: { type: Number, default: 0 },
  meditationSessions: { type: Number, default: 0 },
  // Burnout indicators
  burnoutRisk: {
    type: String,
    enum: ['low', 'moderate', 'high', 'critical'],
    default: 'low',
  },
  burnoutScore: { type: Number, default: 0 }, // 0-100
  // Overall wellness
  wellnessScore: { type: Number, default: 50 }, // 0-100
  // AI-generated insights
  aiInsights: [{ type: String }],
  aiSummary: { type: String },
  stressPatterns: [{ type: String }],
  happyPeriods: [{ type: String }],
}, {
  timestamps: true,
});

wellnessAnalyticsSchema.index({ user: 1, week: -1 });

module.exports = mongoose.model('WellnessAnalytics', wellnessAnalyticsSchema);
