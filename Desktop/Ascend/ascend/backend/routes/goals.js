const router = require('express').Router();
const auth = require('../middleware/auth');
const Goal = require('../models/Goal');
const User = require('../models/User');
const { XPEvent } = require('../models/XP');

// GET all goals
router.get('/', auth, async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(goals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE goal
router.post('/', auth, async (req, res) => {
  try {
    const goal = await Goal.create({
      userId: req.user._id,
      ...req.body
    });

    const user = await User.findById(req.user._id);

    // Add XP
    user.addXP(20);
    await user.save();

    await XPEvent.create({
      userId: user._id,
      amount: 20,
      source: 'goal',
      label: 'Created goal'
    });

    res.status(201).json(goal);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE goal
router.patch('/:id', auth, async (req, res) => {
  try {
    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    // If completed → give XP
    if (goal.completed && !goal.xpAwarded) {
      const user = await User.findById(req.user._id);

      user.addXP(200);
      await user.save();

      await XPEvent.create({
        userId: user._id,
        amount: 200,
        source: 'goal',
        label: 'Completed goal: ' + goal.title
      });

      goal.xpAwarded = true;
      await goal.save();
    }

    res.json(goal);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE goal
router.delete('/:id', auth, async (req, res) => {
  try {
    await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    res.json({ message: 'Goal deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;