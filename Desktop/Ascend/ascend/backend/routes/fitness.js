const router = require('express').Router();
const auth = require('../middleware/auth');
const Fitness = require('../models/Fitness');

const todayQuery = () => {
  const s = new Date(); s.setHours(0,0,0,0);
  const e = new Date(); e.setHours(23,59,59,999);
  return { $gte: s, $lte: e };
};

router.get('/', auth, async (req, res) => {
  try {
    let record = await Fitness.findOne({ userId: req.user.id, date: todayQuery() });
    if (!record) record = { calories:0, steps:0, activeMin:0, heartRate:0, sleep:0, water:0, workouts:[], foods:[] };
    res.json(record);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/history', auth, async (req, res) => {
  try {
    const records = await Fitness.find({ userId: req.user.id }).sort({ date: -1 }).limit(30);
    res.json(records);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/update', auth, async (req, res) => {
  try {
    const record = await Fitness.findOneAndUpdate(
      { userId: req.user.id, date: todayQuery() },
      { $set: { ...req.body, userId: req.user.id } },
      { upsert: true, new: true }
    );
    res.json(record);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/workout', auth, async (req, res) => {
  try {
    const record = await Fitness.findOneAndUpdate(
      { userId: req.user.id, date: todayQuery() },
      { $push: { workouts: req.body }, $set: { userId: req.user.id } },
      { upsert: true, new: true }
    );
    res.json(record);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/food', auth, async (req, res) => {
  try {
    const record = await Fitness.findOneAndUpdate(
      { userId: req.user.id, date: todayQuery() },
      { $push: { foods: req.body }, $inc: { calories: req.body.calories || 0 }, $set: { userId: req.user.id } },
      { upsert: true, new: true }
    );
    res.json(record);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/water', auth, async (req, res) => {
  try {
    const record = await Fitness.findOneAndUpdate(
      { userId: req.user.id, date: todayQuery() },
      { $set: { water: req.body.water, userId: req.user.id } },
      { upsert: true, new: true }
    );
    res.json(record);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
