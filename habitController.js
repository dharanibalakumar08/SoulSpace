const Habit = require('../models/Habit');

// ─── Create Habit ─────────────────────────────────────────────────────────────
exports.createHabit = async (req, res) => {
  try {
    const habit = await Habit.create({ ...req.body, user: req.user._id });
    res.status(201).json({ habit });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Get All Habits ───────────────────────────────────────────────────────────
exports.getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user._id, isActive: true }).sort({ order: 1 });
    res.json({ habits });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Log Habit Completion ─────────────────────────────────────────────────────
exports.logHabit = async (req, res) => {
  try {
    const { date, value, note } = req.body;
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ error: 'Habit not found' });

    const logDate = new Date(date || Date.now());
    logDate.setHours(0, 0, 0, 0);

    // Check if already logged today
    const existingIdx = habit.logs.findIndex(l => {
      const d = new Date(l.date); d.setHours(0, 0, 0, 0);
      return d.getTime() === logDate.getTime();
    });

    const completed = value >= habit.targetValue;

    if (existingIdx > -1) {
      habit.logs[existingIdx] = { date: logDate, value: value || 1, completed, note };
    } else {
      habit.logs.push({ date: logDate, value: value || 1, completed, note });
    }

    // Recalculate streak
    habit.totalCompleted = habit.logs.filter(l => l.completed).length;
    habit.currentStreak = calculateStreak(habit.logs);
    habit.longestStreak = Math.max(habit.longestStreak, habit.currentStreak);

    await habit.save();
    res.json({ habit });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Update Habit ─────────────────────────────────────────────────────────────
exports.updateHabit = async (req, res) => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );
    if (!habit) return res.status(404).json({ error: 'Habit not found' });
    res.json({ habit });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Delete Habit ─────────────────────────────────────────────────────────────
exports.deleteHabit = async (req, res) => {
  try {
    await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isActive: false }
    );
    res.json({ message: 'Habit removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─── Helper: Calculate Streak ─────────────────────────────────────────────────
function calculateStreak(logs) {
  const completedDates = logs
    .filter(l => l.completed)
    .map(l => new Date(l.date).setHours(0, 0, 0, 0))
    .sort((a, b) => b - a);

  if (!completedDates.length) return 0;

  let streak = 0;
  let current = new Date().setHours(0, 0, 0, 0);

  for (const date of completedDates) {
    if (date === current || date === current - 86400000) {
      streak++;
      current = date - 86400000;
    } else break;
  }
  return streak;
}
