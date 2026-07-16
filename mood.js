const express = require('express');
const router = express.Router();
const moodController = require('../controllers/moodController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', moodController.createMood);
router.get('/', moodController.getMoods);
router.get('/today', moodController.getTodayMood);
router.get('/calendar', moodController.getMoodCalendar);
router.get('/trends', moodController.getMoodTrends);
router.put('/:id', moodController.updateMood);
router.delete('/:id', moodController.deleteMood);

module.exports = router;
