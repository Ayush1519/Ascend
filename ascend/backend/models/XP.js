const mongoose = require('mongoose');

const xpEventSchema = new mongoose.Schema({
  userId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:   { type: Number, required: true },
  source:   { type: String, required: true }, // 'goal', 'habit', 'note', 'fitness', 'mood', 'water'
  label:    { type: String, default: '' },
  date:     { type: Date, default: Date.now }
});

const xpProfileSchema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  totalXP:      { type: Number, default: 0 },
  currentXP:    { type: Number, default: 0 },   // XP within current level
  level:        { type: Number, default: 1 },
  streak:       { type: Number, default: 0 },
  lastActiveDate:{ type: Date, default: null },
  streakHistory:{ type: [Date], default: [] }
}, { timestamps: true });

const XP_PER_LEVEL = 1000;

const levelTitles = [
  '', 'Newcomer', 'Starter', 'Committed', 'Consistent',
  'Momentum Builder', 'Dedicated', 'Iron Will',
  'Peak Performer', 'Elite', 'Champion', 'Ascendant'
];

xpProfileSchema.methods.getLevelTitle = function() {
  return levelTitles[Math.min(this.level, levelTitles.length - 1)] || 'Legend';
};

xpProfileSchema.methods.addXP = function(amount) {
  this.totalXP += amount;
  this.currentXP += amount;
  let leveled = false;
  while (this.currentXP >= XP_PER_LEVEL) {
    this.currentXP -= XP_PER_LEVEL;
    this.level++;
    leveled = true;
  }
  return leveled;
};

xpProfileSchema.methods.updateStreak = function() {
  const today = new Date();
  today.setHours(0,0,0,0);
  if (this.lastActiveDate) {
    const last = new Date(this.lastActiveDate);
    last.setHours(0,0,0,0);
    const diff = (today - last) / (1000*60*60*24);
    if (diff === 1) this.streak += 1;
    else if (diff > 1) this.streak = 1;
  } else {
    this.streak = 1;
  }
  this.lastActiveDate = today;
  if (!this.streakHistory.find(d => new Date(d).toDateString() === today.toDateString())) {
    this.streakHistory.push(today);
  }
};

module.exports = {
  XPEvent: mongoose.model('XPEvent', xpEventSchema),
  XPProfile: mongoose.model('XPProfile', xpProfileSchema),
  XP_PER_LEVEL,
  levelTitles
};
