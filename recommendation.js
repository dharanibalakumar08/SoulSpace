const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Recommendation = require('../models/Recommendation');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const recs = await Recommendation.find({ user: req.user._id, isRead: false })
      .sort({ priority: -1, createdAt: -1 }).limit(10);
    res.json({ recommendations: recs });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id/read', async (req, res) => {
  try {
    await Recommendation.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true });
    res.json({ message: 'Marked as read' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
