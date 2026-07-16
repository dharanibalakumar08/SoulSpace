const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  room: { type: String, required: true, index: true },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  anonymousName: { type: String, default: 'Anonymous Soul' },
  anonymousAvatar: { type: String, default: '🌸' },
  content: { type: String, required: true, maxlength: 500 },
  type: {
    type: String,
    enum: ['text', 'system', 'emoji'],
    default: 'text',
  },
  reactions: [{
    emoji: String,
    count: { type: Number, default: 0 },
  }],
  isFlagged: { type: Boolean, default: false },
}, {
  timestamps: true,
});

messageSchema.index({ room: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
