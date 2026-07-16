const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
  },
  password: {
    type: String,
    minlength: [8, 'Password must be at least 8 characters'],
    select: false,
  },
  googleId: {
    type: String,
    sparse: true,
  },
  avatar: {
    type: mongoose.Schema.Types.Mixed,
    default: { type: 'text', value: 'U' },
  },
  // Emotional Avatar State
  avatarMood: {
    type: String,
    default: 'neutral',
  },
  // Theme preference
  theme: {
    type: String,
    default: 'theme-cosmic-meditation',
  },
  // Settings and preferences
  preferences: {
    type: mongoose.Schema.Types.Mixed,
    default: { sound: true, notifications: true, privacy: false },
  },
  // Onboarding tutorial status
  needsOnboarding: {
    type: Boolean,
    default: true,
  },
  onboardingCompleted: {
    type: Boolean,
    default: false,
  },
  // Game progress and inventories
  gameProgress: {
    type: mongoose.Schema.Types.Mixed,
    default: {
      garden_items: [],
      forest_walk: { distance: 0, score: 0 }
    },
  },
  // Focus stats
  focusMinutes: {
    type: Number,
    default: 0,
  },
  // Profile
  bio: { type: String, maxlength: 200 },
  timezone: { type: String, default: 'UTC' },
  // Wellness score
  wellnessScore: { type: Number, default: 50, min: 0, max: 100 },
  // Streaks
  streaks: {
    meditation: { type: Number, default: 0 },
    journaling: { type: Number, default: 0 },
    habits: { type: Number, default: 0 },
    focus: { type: Number, default: 0 },
  },
  // Badges earned
  badges: [{ type: String }],
  // Notification preferences
  notifications: {
    moodReminder: { type: Boolean, default: true },
    meditationReminder: { type: Boolean, default: true },
    journalReminder: { type: Boolean, default: false },
    reminderTime: { type: String, default: '09:00' },
  },
  // Reset password
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  // Account
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: Date.now },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, {
  timestamps: true,
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
