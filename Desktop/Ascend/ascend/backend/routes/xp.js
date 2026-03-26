const router = require('express').Router();
const auth = require('../middleware/auth');
const { XPProfile, XPEvent } = require('../models/XP');

// GET current XP profile
router.get('/', auth, async (req, res) => {
  try {
    let profile = await XPProfile.findOne({ userId: req.user.id });
    if (!profile) profile = await new XPProfile({ userId: req.user.id }).save();
    const history = await XPEvent.find({ userId: req.user.id })
      .sort({ date: -1 }).limit(50);
    res.json({
      totalXP: profile.totalXP,
      currentXP: profile.currentXP,
      level: profile.level,
      levelTitle: profile.getLevelTitle(),
      streak: profile.streak,
      streakHistory: profile.streakHistory,
      xpToNextLevel: 1000,
      history
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// POST add XP
router.post('/add', auth, async (req, res) => {
  try {
    const { amount, source, label } = req.body;
    let profile = await XPProfile.findOne({ userId: req.user.id });
    if (!profile) profile = new XPProfile({ userId: req.user.id });

    profile.updateStreak();
    const leveled = profile.addXP(amount);
    await profile.save();

    await new XPEvent({ userId: req.user.id, amount, source, label }).save();

    res.json({
      totalXP: profile.totalXP,
      currentXP: profile.currentXP,
      level: profile.level,
      levelTitle: profile.getLevelTitle(),
      streak: profile.streak,
      leveled
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// GET weekly XP chart data
router.get('/weekly', auth, async (req, res) => {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - i);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      const events = await XPEvent.find({ userId: req.user.id, date: { $gte: d, $lt: next } });
      const total = events.reduce((s, e) => s + e.amount, 0);
      days.push({ date: d.toISOString().split('T')[0], xp: total, day: d.toLocaleDateString('en',{weekday:'short'}) });
    }
    res.json(days);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
