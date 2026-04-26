const router = require('express').Router();
const auth = require('../middleware/auth');
const Note = require('../models/Note');
const User = require('../models/User');
const { XPEvent } = require('../models/XP'); // ✅ FIXED

router.get('/', auth, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ isPinned: -1, createdAt: -1 });
    res.json(notes);
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const note = await Note.create({ user: req.user._id, ...req.body });

    const user = await User.findById(req.user._id);
    const xpAmount = 40;

    await user.addXP(xpAmount, 'Wrote a note');

    // ✅ FIXED XP LOG
    await XPEvent.create({
      userId: user._id,
      amount: xpAmount,
      source: 'note',
      label: 'Note: ' + note.title
    });

    user.totalNotes += 1;
    await user.save();

    res.status(201).json({ note, xpGained: xpAmount });
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

router.patch('/:id', auth, async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );

    if (!note) return res.status(404).json({ error: 'Note not found' });

    res.json(note);
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ message: 'Note deleted' });
  } catch (err) { 
    res.status(500).json({ error: err.message }); 
  }
});

module.exports = router;