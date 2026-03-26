const router = require('express').Router();
const auth = require('../middleware/auth');
const Mood = require('../models/Mood'); // ✅ FIXED
const User = require('../models/User');
const { XPEvent } = require('../models/XP'); // ✅ FIXED

router.post('/', auth, async (req, res) => {
  try {
    const { mood, emoji, score, note } = req.body;

    const entry = await Mood.create({
      user: req.user._id,
      mood,
      emoji,
      score,
      note
    });

    const user = await User.findById(req.user._id);

    await user.addXP(10, 'Mood check-in');

    // ✅ FIXED XP LOG
    await XPEvent.create({
      userId: user._id,
      amount: 10,
      source: 'mood',
      label: 'Mood check-in'
    });

    await user.save();

    res.status(201).json({ entry, xpGained: 10 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const moods = await Mood.find({ user: req.user._id })
      .sort({ createdAt: -1 }) // ✅ FIXED (better field)
      .limit(30);

    res.json(moods);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;