const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  name: { type: String, required: true, maxlength: 100 },
  icon: { type: String, default: '⭐' },
  category: {
    type: String,
    enum: ['water', 'sleep', 'exercise', 'meditation', 'reading', 'screentime', 'nutrition', 'social', 'custom'],
    default: 'custom',
  },
  targetValue: { type: Number, default: 1 },
  targetUnit: { type: String, default: 'times' },
  frequency: {
    type: String,
    enum: ['daily', 'weekly'],
    default: 'daily',
  },
  color: { type: String, default: '#6366f1' },
  logs: [{
    date: { type: Date, required: true },
    value: { type: Number, default: 1 },
    completed: { type: Boolean, default: false },
    note: { type: String },
  }],
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  totalCompleted: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  reminderTime: { type: String },
  order: { type: Number, default: 0 },
}, {
  timestamps: true,
});

habitSchema.index({ user: 1, isActive: 1 });

module.exports = mongoose.model('Habit', habitSchema);
