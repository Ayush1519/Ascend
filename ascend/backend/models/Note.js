const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  userId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:   { type: String, required: true },
  body:    { type: String, default: '' },
  tags:    { type: [String], default: [] },
  mood:    { type: String, default: '' },
  wordCount:{ type: Number, default: 0 }
}, { timestamps: true });

noteSchema.pre('save', function(next) {
  this.wordCount = this.body.trim().split(/\s+/).filter(Boolean).length;
  next();
});

module.exports = mongoose.model('Note', noteSchema);
