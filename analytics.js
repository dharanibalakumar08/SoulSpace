const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Mood = require('../models/Mood');
const Journal = require('../models/Journal');
const Habit = require('../models/Habit');
const FocusSession = require('../models/FocusSession');
const { generateWellnessInsights } = require('../services/openaiService');

router.use(protect);

// Get comprehensive dashboard analytics
router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user._id;
    const last30Days = new Date(); last30Days.setDate(last30Days.getDate() - 30);
    const last7Days = new Date(); last7Days.setDate(last7Days.getDate() - 7);

    const [moods, journals, habits, focusSessions] = await Promise.all([
      Mood.find({ user: userId, date: { $gte: last30Days } }).sort({ date: 1 }),
      Journal.find({ user: userId, date: { $gte: last30Days } }).select('sentiment date wordCount'),
      Habit.find({ user: userId, isActive: true }),
      FocusSession.find({ user: userId, date: { $gte: last30Days }, completed: true }),
    ]);

    // Mood score mapping
    const moodScores = { amazing: 9, happy: 8, good: 7, okay: 5, sad: 3, anxious: 3, stressed: 2, exhausted: 2, angry: 1 };

    // Weekly mood trend
    const weeklyMoodTrend = moods
      .filter(m => m.date >= last7Days)
      .map(m => ({ date: m.date.toISOString().split('T')[0], score: moodScores[m.mood] || 5, mood: m.mood, emoji: m.emoji }));

    // Mood distribution
    const moodDistribution = moods.reduce((acc, m) => {
      acc[m.mood] = (acc[m.mood] || 0) + 1; return acc;
    }, {});

    // Average mood score
    const avgMoodScore = moods.length
      ? Math.round(moods.reduce((sum, m) => sum + (moodScores[m.mood] || 5), 0) / moods.length * 10) / 10 : 0;

    // Focus stats
    const totalFocusMinutes = focusSessions.reduce((sum, s) => sum + (s.actualDuration || 0), 0);
    const avgProductivity = focusSessions.length
      ? focusSessions.reduce((sum, s) => sum + (s.productivityRating || 0), 0) / focusSessions.length : 0;

    // Habit completion rate
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const todayLogs = habits.flatMap(h => h.logs.filter(l => new Date(l.date).setHours(0,0,0,0) === today.getTime()));
    const habitCompletionRate = habits.length ? Math.round((todayLogs.filter(l => l.completed).length / habits.length) * 100) : 0;

    // Burnout detection
    const recentNegativeMoods = moods.filter(m => m.date >= last7Days && ['stressed', 'exhausted', 'anxious', 'sad', 'angry'].includes(m.mood));
    const burnoutScore = Math.min(100, Math.round((recentNegativeMoods.length / Math.max(moods.filter(m => m.date >= last7Days).length, 1)) * 100));
    const burnoutRisk = burnoutScore > 70 ? 'critical' : burnoutScore > 50 ? 'high' : burnoutScore > 30 ? 'moderate' : 'low';

    // Wellness score calculation
    const wellnessScore = Math.round(
      (avgMoodScore / 9) * 40 +
      Math.min(totalFocusMinutes / 1200, 1) * 25 +
      (habitCompletionRate / 100) * 20 +
      (journals.length / 20) * 15
    );

    res.json({
      summary: { avgMoodScore, totalFocusMinutes, totalFocusHours: Math.round(totalFocusMinutes / 60 * 10) / 10, habitCompletionRate, journalCount: journals.length, wellnessScore: Math.min(100, wellnessScore), burnoutRisk, burnoutScore },
      weeklyMoodTrend,
      moodDistribution,
      avgProductivity: Math.round(avgProductivity * 10) / 10,
      focusByDay: focusSessions.reduce((acc, s) => {
        const day = s.date.toISOString().split('T')[0];
        acc[day] = (acc[day] || 0) + (s.actualDuration || 0); return acc;
      }, {}),
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get AI wellness insights
router.get('/insights', async (req, res) => {
  try {
    const userId = req.user._id;
    const last14Days = new Date(); last14Days.setDate(last14Days.getDate() - 14);
    const [moodData, focusData, journalData] = await Promise.all([
      Mood.find({ user: userId, date: { $gte: last14Days } }).sort({ date: -1 }),
      FocusSession.aggregate([{ $match: { user: userId, completed: true, date: { $gte: last14Days } } }, { $group: { _id: null, avgHours: { $avg: { $divide: ['$actualDuration', 60] } } } }]),
      Journal.find({ user: userId, date: { $gte: last14Days } }).select('sentiment date'),
    ]);
    const insights = await generateWellnessInsights(moodData, focusData[0] || {}, journalData);
    res.json({ insights });
  } catch (err) { res.status(500).json({ error: 'Could not generate insights' }); }
});

module.exports = router;
