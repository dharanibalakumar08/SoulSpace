const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

router.use(protect);

// Generate PDF report (returns data; PDF generation handled on frontend with jsPDF)
router.get('/weekly', async (req, res) => {
  try {
    const Mood = require('../models/Mood');
    const Journal = require('../models/Journal');
    const Habit = require('../models/Habit');
    const FocusSession = require('../models/FocusSession');
    const userId = req.user._id;
    const startDate = new Date(); startDate.setDate(startDate.getDate() - 7);

    const [moods, journals, habits, sessions] = await Promise.all([
      Mood.find({ user: userId, date: { $gte: startDate } }).sort({ date: 1 }),
      Journal.find({ user: userId, date: { $gte: startDate } }).select('title date wordCount sentiment'),
      Habit.find({ user: userId, isActive: true }),
      FocusSession.find({ user: userId, date: { $gte: startDate }, completed: true }),
    ]);

    const moodScores = { amazing: 9, happy: 8, good: 7, okay: 5, sad: 3, anxious: 3, stressed: 2, exhausted: 2, angry: 1 };
    const avgMood = moods.length ? moods.reduce((s, m) => s + (moodScores[m.mood] || 5), 0) / moods.length : 0;
    const totalFocusHours = sessions.reduce((s, f) => s + (f.actualDuration || 0), 0) / 60;
    const habitData = habits.map(h => ({
      name: h.name, icon: h.icon, streak: h.currentStreak,
      completedThisWeek: h.logs.filter(l => new Date(l.date) >= startDate && l.completed).length,
    }));

    res.json({
      user: { name: req.user.name, email: req.user.email },
      period: { start: startDate.toISOString(), end: new Date().toISOString() },
      moodSummary: { avg: Math.round(avgMood * 10) / 10, total: moods.length, trend: moods.map(m => ({ date: m.date, mood: m.mood, emoji: m.emoji })) },
      journalSummary: { count: journals.length, totalWords: journals.reduce((s, j) => s + (j.wordCount || 0), 0) },
      focusSummary: { totalHours: Math.round(totalFocusHours * 10) / 10, sessions: sessions.length },
      habitSummary: habitData,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
