const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { chatWithAI } = require('../services/openaiService');

router.use(protect);

// Chat with AI wellness assistant
router.post('/chat', async (req, res) => {
  try {
    const { messages, context } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }
    const reply = await chatWithAI(messages, context);
    res.json({
      reply,
      disclaimer: 'SoulSpace AI is not a medical professional. For serious mental health concerns, please seek professional help.',
    });
  } catch (err) {
    // Fallback response
    const fallbacks = [
      "I'm here for you 💙 Sometimes just taking a few deep breaths can help ground us. Would you like to try a breathing exercise?",
      "Thank you for sharing that with me. Remember that every feeling is valid and temporary. What's one small thing that might help right now?",
      "I hear you. You're doing better than you think. Would you like to explore some calming techniques together?",
    ];
    res.json({ reply: fallbacks[Math.floor(Math.random() * fallbacks.length)], disclaimer: 'SoulSpace AI is not a medical professional.' });
  }
});

module.exports = router;
