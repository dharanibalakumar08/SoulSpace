const express = require('express');
const router = express.Router();
const habitController = require('../controllers/habitController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', habitController.createHabit);
router.get('/', habitController.getHabits);
router.post('/:id/log', habitController.logHabit);
router.put('/:id', habitController.updateHabit);
router.delete('/:id', habitController.deleteHabit);

module.exports = router;
