const mongoose = require('mongoose');

const communityPostSchema = new mongoose.Schema({
  // Anonymous - no direct user reference shown publicly
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  anonymousName: { type: String, default: 'Anonymous Soul' },
  anonymousAvatar: { type: String, default: '🌸' },
  content: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  type: {
    type: String,
    enum: ['post', 'quote', 'achievement', 'gratitude', 'encouragement'],
    default: 'post',
  },
  category: {
    type: String,
    enum: ['general', 'exam_stress', 'anxiety', 'productivity', 'career', 'relationships', 'positivity'],
    default: 'general',
  },
  // Reactions (no user data, just counts)
  reactions: {
    heart: { type: Number, default: 0 },
    hug: { type: Number, default: 0 },
    strength: { type: Number, default: 0 },
    peace: { type: Number, default: 0 },
  },
  // Who reacted (to prevent duplicates)
  reactedBy: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reaction: { type: String },
  }],
  // Moderation
  isFlagged: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: true },
  flagCount: { type: Number, default: 0 },
  toxicityScore: { type: Number, default: 0 },
  comments: [{
    anonymousName: { type: String, default: 'Anonymous Soul' },
    anonymousAvatar: { type: String, default: '🌿' },
    content: { type: String, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  }],
  tags: [{ type: String }],
  isPinned: { type: Boolean, default: false },
}, {
  timestamps: true,
});

communityPostSchema.index({ createdAt: -1, isApproved: 1 });
communityPostSchema.index({ category: 1, createdAt: -1 });

module.exports = mongoose.model('CommunityPost', communityPostSchema);
