const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { XPProfile } = require('../models/XP');
const Habit = require('../models/Habit');
const auth = require('../middleware/auth');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET || 'ascend_secret', { expiresIn: '30d' });

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });

    const user = await new User({ name, email, password }).save();
    await new XPProfile({ userId: user._id }).save();

    // Seed default habits
    const defaults = [
      { name:'Meditation', icon:'🧘' },
      { name:'Reading', icon:'📖' },
      { name:'Exercise', icon:'🏃' },
      { name:'Journaling', icon:'✍️' },
      { name:'Early Sleep', icon:'😴' },
      { name:'Learn Something', icon:'🎓' },
    ];
    await Habit.insertMany(defaults.map(h => ({ ...h, userId: user._id })));

    res.status(201).json({ token: sign(user._id), user: { id: user._id, name: user.name, email: user.email } });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    res.json({ token: sign(user._id), user: { id: user._id, name: user.name, email: user.email } });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Me
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
