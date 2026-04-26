const mongoose = require('mongoose');

const habitSchema = new mongoose.Schema({
  userId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    { type: String, required: true },
  icon:    { type: String, default: '⭐' },
  streak:  { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastDoneDate:  { type: Date, default: null },
  completedDates:{ type: [Date], default: [] },
  active:  { type: Boolean, default: true }
}, { timestamps: true });

habitSchema.methods.markDone = function() {
  const today = new Date(); today.setHours(0,0,0,0);
  const alreadyDone = this.completedDates.some(d => {
    const dd = new Date(d); dd.setHours(0,0,0,0);
    return dd.getTime() === today.getTime();
  });
  if (alreadyDone) return false;

  if (this.lastDoneDate) {
    const last = new Date(this.lastDoneDate); last.setHours(0,0,0,0);
    const diff = (today - last) / (1000*60*60*24);
    if (diff === 1) this.streak++;
    else this.streak = 1;
  } else { this.streak = 1; }

  if (this.streak > this.longestStreak) this.longestStreak = this.streak;
  this.lastDoneDate = today;
  this.completedDates.push(today);
  return true;
};

habitSchema.methods.isDoneToday = function() {
  const today = new Date(); today.setHours(0,0,0,0);
  return this.completedDates.some(d => {
    const dd = new Date(d); dd.setHours(0,0,0,0);
    return dd.getTime() === today.getTime();
  });
};

module.exports = mongoose.model('Habit', habitSchema);
