const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:     { type: String, required: true },
  category:  { type: String, enum: ['fitness','mind','career','health','other'], default: 'other' },
  target:    { type: String, default: '' },
  current:   { type: Number, default: 0 },
  total:     { type: Number, default: 100 },
  unit:      { type: String, default: '%' },
  deadline:  { type: Date },
  completed: { type: Boolean, default: false },
  completedAt:{ type: Date },
  color:     { type: String, default: '#7c5cfc' }
}, { timestamps: true });

module.exports = mongoose.model('Goal', goalSchema);
