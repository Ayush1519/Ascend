const mongoose = require('mongoose');

const fitnessSchema = new mongoose.Schema({
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:       { type: Date, default: Date.now },
  calories:   { type: Number, default: 0 },
  steps:      { type: Number, default: 0 },
  activeMin:  { type: Number, default: 0 },
  heartRate:  { type: Number, default: 0 },
  sleep:      { type: Number, default: 0 }, // hours
  water:      { type: Number, default: 0 }, // glasses
  workouts:   [{
    type:       { type: String },
    duration:   { type: Number }, // minutes
    calories:   { type: Number },
    loggedAt:   { type: Date, default: Date.now }
  }],
  foods: [{
    name:      { type: String },
    calories:  { type: Number },
    loggedAt:  { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Fitness', fitnessSchema);
