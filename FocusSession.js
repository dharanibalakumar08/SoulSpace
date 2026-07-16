const mongoose = require('mongoose');

const focusSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['pomodoro', 'deep_work', 'short_break', 'long_break'],
    default: 'pomodoro',
  },
  duration: { type: Number, required: true }, // minutes
  actualDuration: { type: Number }, // actual time spent
  task: { type: String, maxlength: 200 },
  completed: { type: Boolean, default: false },
  ambientSound: {
    type: String,
    enum: ['none', 'rain', 'forest', 'cafe', 'white_noise', 'piano', 'nature', 'temple_bells'],
    default: 'none',
  },
  // Mood before/after session
  moodBefore: { type: String },
  moodAfter: { type: String },
  // Productivity rating (1-5)
  productivityRating: { type: Number, min: 1, max: 5 },
  notes: { type: String, maxlength: 500 },
  startTime: { type: Date, default: Date.now },
  endTime: { type: Date },
  date: { type: Date, default: Date.now, index: true },
  // Interruptions
  interruptions: { type: Number, default: 0 },
}, {
  timestamps: true,
});

focusSessionSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('FocusSession', focusSessionSchema);
