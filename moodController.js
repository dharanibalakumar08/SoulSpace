const Mood = require('../models/Mood');
const { analyzeSentiment } = require('../services/huggingfaceService');

// ─── Create Mood ──────────────────────────────────────────────────────────────
exports.createMood = async (req, res) => {
  try {
    const { mood, emoji, intensity, notes, tags, activities, weather, timeOfDay } = req.body;

    // Sentiment analysis on notes if provided
    let sentimentData = {};
    if (notes) {
      try {
        sentimentData = await analyzeSentiment(notes);
      } catch (e) { /* silent fail */ }
    }

    const newMood = await Mood.create({
      user: req.user._id,
      mood, emoji, intensity, notes, tags, activities, weather, timeOfDay,
      ...sentimentData,
    });

    res.status(201).json({ message: 'Mood logged successfully', mood: newMood });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get Mood History ─────────────────────────────────────────────────────────
exports.getMoods = async (req, res) => {
  try {
    const { limit = 30, skip = 0, startDate, endDate } = req.query;
    const query = { user: req.user._id };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    const moods = await Mood.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    const total = await Mood.countDocuments(query);
    res.json({ moods, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get Today's Mood ─────────────────────────────────────────────────────────
exports.getTodayMood = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const mood = await Mood.findOne({
      user: req.user._id,
      date: { $gte: today, $lt: tomorrow },
    }).sort({ date: -1 });

    res.json({ mood });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get Mood Calendar (Heatmap data) ────────────────────────────────────────
exports.getMoodCalendar = async (req, res) => {
  try {
    const { year, month } = req.query;
    const startDate = new Date(year || new Date().getFullYear(), month ? month - 1 : 0, 1);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + (month ? 1 : 12), 0);

    const moods = await Mood.find({
      user: req.user._id,
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });

    // Group by date
    const calendar = {};
    moods.forEach(m => {
      const dateKey = m.date.toISOString().split('T')[0];
      if (!calendar[dateKey] || m.date > calendar[dateKey].date) {
        calendar[dateKey] = { mood: m.mood, intensity: m.intensity, emoji: m.emoji };
      }
    });

    res.json({ calendar });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get Mood Trends ──────────────────────────────────────────────────────────
exports.getMoodTrends = async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const moods = await Mood.find({
      user: req.user._id,
      date: { $gte: startDate },
    }).sort({ date: 1 });

    // Map mood to numeric score
    const moodScores = { amazing: 9, happy: 8, good: 7, okay: 5, sad: 3, anxious: 3, stressed: 2, exhausted: 2, angry: 1 };
    const trends = moods.map(m => ({
      date: m.date.toISOString().split('T')[0],
      score: moodScores[m.mood] || 5,
      mood: m.mood,
      intensity: m.intensity,
      emoji: m.emoji,
    }));

    res.json({ trends });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Update Mood ──────────────────────────────────────────────────────────────
exports.updateMood = async (req, res) => {
  try {
    const mood = await Mood.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!mood) return res.status(404).json({ error: 'Mood not found' });
    res.json({ mood });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Delete Mood ──────────────────────────────────────────────────────────────
exports.deleteMood = async (req, res) => {
  try {
    const mood = await Mood.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!mood) return res.status(404).json({ error: 'Mood not found' });
    res.json({ message: 'Mood deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
