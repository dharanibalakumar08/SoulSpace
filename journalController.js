const Journal = require('../models/Journal');
const { generateJournalPrompt, analyzeJournalEntry, generateWeeklySummary } = require('../services/openaiService');
const { analyzeSentiment } = require('../services/huggingfaceService');

// ─── Create Journal Entry ─────────────────────────────────────────────────────
exports.createJournal = async (req, res) => {
  try {
    const { title, content, contentHTML, moodAtWriting, tags, isPrivate } = req.body;

    // Run AI analysis in parallel
    const [sentimentData, aiAnalysis] = await Promise.allSettled([
      analyzeSentiment(content),
      analyzeJournalEntry(content),
    ]);

    const journal = await Journal.create({
      user: req.user._id,
      title, content, contentHTML, moodAtWriting, tags,
      isPrivate: isPrivate !== false,
      sentiment: sentimentData.status === 'fulfilled' ? sentimentData.value : {},
      reflectionQuestions: aiAnalysis.status === 'fulfilled' ? aiAnalysis.value.reflectionQuestions : [],
      keywords: aiAnalysis.status === 'fulfilled' ? aiAnalysis.value.keywords : [],
    });

    res.status(201).json({ message: 'Journal entry saved', journal });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get All Journals ─────────────────────────────────────────────────────────
exports.getJournals = async (req, res) => {
  try {
    const { limit = 20, skip = 0, startDate, endDate } = req.query;
    const query = { user: req.user._id };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    const journals = await Journal.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .select('-contentHTML'); // Don't return HTML in list view
    const total = await Journal.countDocuments(query);
    res.json({ journals, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get Single Journal ───────────────────────────────────────────────────────
exports.getJournal = async (req, res) => {
  try {
    const journal = await Journal.findOne({ _id: req.params.id, user: req.user._id });
    if (!journal) return res.status(404).json({ error: 'Journal not found' });
    res.json({ journal });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get AI Writing Prompt ────────────────────────────────────────────────────
exports.getPrompt = async (req, res) => {
  try {
    const { mood, context } = req.query;
    const prompt = await generateJournalPrompt(mood, context);
    res.json({ prompt });
  } catch (err) {
    // Fallback prompts
    const fallbacks = [
      "What's one thing that made you smile today, no matter how small?",
      "Describe a moment today where you felt most like yourself.",
      "What emotion is most present for you right now? Where do you feel it in your body?",
      "If today had a color, what would it be and why?",
      "What's something you're grateful for that you haven't acknowledged lately?",
    ];
    res.json({ prompt: fallbacks[Math.floor(Math.random() * fallbacks.length)] });
  }
};

// ─── Update Journal ───────────────────────────────────────────────────────────
exports.updateJournal = async (req, res) => {
  try {
    const journal = await Journal.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!journal) return res.status(404).json({ error: 'Journal not found' });
    res.json({ journal });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Delete Journal ───────────────────────────────────────────────────────────
exports.deleteJournal = async (req, res) => {
  try {
    const journal = await Journal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!journal) return res.status(404).json({ error: 'Journal not found' });
    res.json({ message: 'Journal entry deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get Weekly AI Summary ────────────────────────────────────────────────────
exports.getWeeklySummary = async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    const journals = await Journal.find({
      user: req.user._id,
      date: { $gte: startDate },
    }).select('content date mood');

    if (!journals.length) {
      return res.json({ summary: 'No journal entries this week. Start writing to get AI insights!' });
    }

    const summary = await generateWeeklySummary(journals);
    res.json({ summary });
  } catch (err) {
    res.status(500).json({ error: 'Could not generate summary' });
  }
};
