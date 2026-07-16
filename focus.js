const express = require('express');
const router = express.Router();
const FocusSession = require('../models/FocusSession');
const { protect } = require('../middleware/auth');

router.use(protect);

// Start a focus session
router.post('/start', async (req, res) => {
  try {
    const session = await FocusSession.create({ ...req.body, user: req.user._id });
    res.status(201).json({ session });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Complete a focus session
router.put('/:id/complete', async (req, res) => {
  try {
    const { actualDuration, productivityRating, moodAfter, notes, interruptions } = req.body;
    const session = await FocusSession.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { completed: true, endTime: new Date(), actualDuration, productivityRating, moodAfter, notes, interruptions },
      { new: true }
    );
    if (!session) return res.status(404).json({ error: 'Session not found' });
    res.json({ session });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get session history
router.get('/', async (req, res) => {
  try {
    const { limit = 20, skip = 0, days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    const sessions = await FocusSession.find({ user: req.user._id, date: { $gte: startDate } })
      .sort({ date: -1 }).limit(parseInt(limit)).skip(parseInt(skip));
    const stats = await FocusSession.aggregate([
      { $match: { user: req.user._id, completed: true, date: { $gte: startDate } } },
      { $group: {
        _id: null,
        totalMinutes: { $sum: '$actualDuration' },
        totalSessions: { $sum: 1 },
        avgProductivity: { $avg: '$productivityRating' },
        totalPomodoros: { $sum: { $cond: [{ $eq: ['$type', 'pomodoro'] }, 1, 0] } },
      }}
    ]);
    res.json({ sessions, stats: stats[0] || {} });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Focus analytics by day
router.get('/analytics', async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    const analytics = await FocusSession.aggregate([
      { $match: { user: req.user._id, completed: true, date: { $gte: startDate } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        totalMinutes: { $sum: '$actualDuration' },
        sessions: { $sum: 1 },
        avgProductivity: { $avg: '$productivityRating' },
      }},
      { $sort: { '_id': 1 } }
    ]);
    res.json({ analytics });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
