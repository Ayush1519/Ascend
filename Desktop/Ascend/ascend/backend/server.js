const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // ✅ load .env FIRST

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Use PORT from .env
const PORT = process.env.PORT || 5000;

// DB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// Routes
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/xp',      require('./routes/xp'));
app.use('/api/goals',   require('./routes/goals'));
app.use('/api/habits',  require('./routes/habits'));
app.use('/api/notes',   require('./routes/notes'));
app.use('/api/fitness', require('./routes/fitness'));
app.use('/api/mood',    require('./routes/mood'));
app.use('/api/coach',   require('./routes/coach'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 ASCEND backend running on port ${PORT}`);
});