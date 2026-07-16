const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  type: {
    type: String,
    enum: ['meditation', 'breathing', 'break', 'music', 'journal', 'exercise', 'sleep', 'social', 'productivity'],
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String, required: true },
  icon: { type: String, default: '✨' },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  },
  reason: { type: String }, // AI-generated reason
  isRead: { type: Boolean, default: false },
  isActedOn: { type: Boolean, default: false },
  expiresAt: { type: Date },
  generatedBy: {
    type: String,
    enum: ['ai', 'rule', 'burnout_detection'],
    default: 'ai',
  },
}, {
  timestamps: true,
});

recommendationSchema.index({ user: 1, isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Recommendation', recommendationSchema);
