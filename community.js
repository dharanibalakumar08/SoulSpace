const express = require('express');
const router = express.Router();
const CommunityPost = require('../models/CommunityPost');
const { protect } = require('../middleware/auth');
const { checkToxicity } = require('../services/huggingfaceService');

// Get posts (public with optional auth)
router.get('/', protect, async (req, res) => {
  try {
    const { category = 'all', limit = 20, skip = 0 } = req.query;
    const query = { isApproved: true };
    if (category !== 'all') query.category = category;
    const posts = await CommunityPost.find(query)
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(parseInt(limit)).skip(parseInt(skip))
      .select('-user -reactedBy'); // Hide user identity
    const total = await CommunityPost.countDocuments(query);
    res.json({ posts, total });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Create post
router.post('/', protect, async (req, res) => {
  try {
    const { content, type, category, tags } = req.body;
    // Check toxicity
    const toxicityScore = await checkToxicity(content);
    if (toxicityScore > 0.7) {
      return res.status(400).json({ error: 'Content flagged as potentially harmful. Please rephrase.' });
    }
    const avatarEmojis = ['🌸', '🌿', '🌊', '🍃', '🌙', '⭐', '🦋', '🌺', '🌻', '🍀'];
    const names = ['Calm Soul', 'Gentle Heart', 'Peaceful Mind', 'Brave Spirit', 'Kind Soul', 'Hopeful Star'];
    const post = await CommunityPost.create({
      user: req.user._id,
      content, type, category, tags, toxicityScore,
      anonymousName: names[Math.floor(Math.random() * names.length)],
      anonymousAvatar: avatarEmojis[Math.floor(Math.random() * avatarEmojis.length)],
    });
    res.status(201).json({ post: { ...post.toObject(), user: undefined, reactedBy: undefined } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// React to a post
router.post('/:id/react', protect, async (req, res) => {
  try {
    const { reaction } = req.body;
    const post = await CommunityPost.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const alreadyReacted = post.reactedBy.find(r => r.user.toString() === req.user._id.toString() && r.reaction === reaction);
    if (alreadyReacted) {
      post.reactions[reaction] = Math.max(0, post.reactions[reaction] - 1);
      post.reactedBy = post.reactedBy.filter(r => !(r.user.toString() === req.user._id.toString() && r.reaction === reaction));
    } else {
      post.reactions[reaction] = (post.reactions[reaction] || 0) + 1;
      post.reactedBy.push({ user: req.user._id, reaction });
    }
    await post.save();
    res.json({ reactions: post.reactions });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Flag a post
router.post('/:id/flag', protect, async (req, res) => {
  try {
    await CommunityPost.findByIdAndUpdate(req.params.id, { $inc: { flagCount: 1 }, isFlagged: true });
    res.json({ message: 'Post flagged for review' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
