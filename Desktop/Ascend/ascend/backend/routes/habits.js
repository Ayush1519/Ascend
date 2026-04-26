const router = require('express').Router();
const auth = require('../middleware/auth');
const Habit = require('../models/Habit');
const User = require('../models/User');
const { XPEvent } = require('../models/XP'); // ✅ FIXED IMPORT

router.get('/', auth, async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user._id, isActive: true });
    const today = new Date().toDateString();

    const result = habits.map(h => ({
      ...h.toObject(),
      completedToday: h.lastCompleted
        ? new Date(h.lastCompleted).toDateString() === today
        : false
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const habit = await Habit.create({ user: req.user._id, ...req.body });
    res.status(201).json(habit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/complete', auth, async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ error: 'Habit not found' });

    const today = new Date().toDateString();
    const alreadyDone =
      habit.lastCompleted &&
      new Date(habit.lastCompleted).toDateString() === today;

    if (alreadyDone) {
      habit.completionLog = habit.completionLog.filter(
        c => new Date(c.date).toDateString() !== today
      );
      habit.totalCompletions = Math.max(0, habit.totalCompletions - 1);
      habit.lastCompleted =
        habit.completionLog.length > 0
          ? habit.completionLog[habit.completionLog.length - 1].date
          : null;
      habit.currentStreak = Math.max(0, habit.currentStreak - 1);

      await habit.save();

      return res.json({
        habit: { ...habit.toObject(), completedToday: false },
        xpGained: 0
      });
    }

    habit.markComplete();
    await habit.save();

    const xpAmount = habit.xpPerCompletion || 30;
    const user = await User.findById(req.user._id);

    const xpResult = await user.addXP(
      xpAmount,
      'Completed habit: ' + habit.name
    );

    // ✅ FIXED XP LOGGING
    await XPEvent.create({
      userId: user._id,
      amount: xpAmount,
      source: 'habit',
      label: 'Habit: ' + habit.name
    });

    res.json({
      habit: { ...habit.toObject(), completedToday: true },
      xpGained: xpAmount,
      ...xpResult
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );

    res.json(habit);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isActive: false }
    );

    res.json({ message: 'Habit removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;