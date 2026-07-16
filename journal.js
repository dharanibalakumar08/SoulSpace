const express = require('express');
const router = express.Router();
const journalController = require('../controllers/journalController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', journalController.createJournal);
router.get('/', journalController.getJournals);
router.get('/prompt', journalController.getPrompt);
router.get('/weekly-summary', journalController.getWeeklySummary);
router.get('/:id', journalController.getJournal);
router.put('/:id', journalController.updateJournal);
router.delete('/:id', journalController.deleteJournal);

module.exports = router;
