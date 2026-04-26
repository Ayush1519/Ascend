# ⚡ ASCEND — Self-Improvement OS

A full-stack gamified self-improvement app with real AI coaching, Bluetooth smart watch integration, and persistent data.

## 🏗️ Project Structure

```
ascend/
├── backend/
│   ├── models/          # MongoDB Mongoose models
│   ├── routes/          # Express API routes
│   ├── middleware/       # JWT auth middleware
│   ├── server.js        # Main entry point
│   ├── .env.example     # Environment variables template
│   └── package.json
└── frontend/
    ├── src/
│   ├── components/  # Reusable UI components
│   ├── context/     # React context (global state)
│   ├── pages/       # All 6 main pages
│   ├── utils/       # API client, helpers
│   ├── App.jsx      # Router
│   ├── main.jsx
│   └── index.css    # Global styles + CSS variables
    ├── index.html
    ├── vite.config.js
    └── package.json
```

## 🚀 Setup & Installation

### 1. MongoDB
Install MongoDB locally: https://www.mongodb.com/try/download/community
Or use MongoDB Atlas (free cloud): https://www.mongodb.com/atlas

### 2. Backend Setup
```bash
cd ascend/backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and secrets
npm run dev
```

### 3. Frontend Setup
```bash
cd ascend/frontend
npm install
npm run dev
```

### 4. Open in browser
```
http://localhost:5173
```

## ⚙️ Environment Variables (backend/.env)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ascend
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
ANTHROPIC_API_KEY=your_anthropic_api_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

> **ANTHROPIC_API_KEY** is optional — the app works with smart fallback responses without it.
> To get a real key: https://console.anthropic.com

## 🔑 Features

| Feature | Details |
|---|---|
| **Auth** | JWT-based register/login, 30-day token |
| **XP System** | Every action earns XP, 1000 XP = Level Up |
| **Gamification** | Level titles, streaks, achievements, sparkle animation |
| **Dashboard** | Daily goals, streak calendar, water tracker, stats |
| **Fitness** | Workout logger, calorie tracking, sleep/steps |
| **Bluetooth** | Real Web Bluetooth API for smartwatch HR |
| **Goals** | Create, track progress, deadlines, categories |
| **Notes** | Full editor with tags, autosave, word count |
| **AI Coach** | Real Anthropic API (or smart fallbacks) |
| **Habits** | 6 default habits + custom, streak tracking |
| **Analytics** | XP chart, achievements, level roadmap |

## 📡 API Endpoints

```
POST /api/auth/register     → Create account
POST /api/auth/login        → Sign in
GET  /api/auth/me           → Get profile

GET  /api/xp                → XP profile + history
POST /api/xp/add            → Add XP { amount, source, label }
GET  /api/xp/weekly         → 7-day XP chart data

GET  /api/goals             → All goals
POST /api/goals             → Create goal
PATCH /api/goals/:id        → Update progress
DELETE /api/goals/:id       → Delete goal

GET  /api/habits            → All habits
POST /api/habits            → Create habit
POST /api/habits/:id/complete → Mark done today
DELETE /api/habits/:id      → Remove habit

GET  /api/notes             → All notes
POST /api/notes             → Create note
PATCH /api/notes/:id        → Update note
DELETE /api/notes/:id       → Delete note

GET  /api/fitness           → Today's fitness data
POST /api/fitness/update    → Update steps/sleep/activeMin
POST /api/fitness/workout   → Log workout
POST /api/fitness/food      → Log food item
POST /api/fitness/water     → Update water count
GET  /api/fitness/history   → Last 30 days

POST /api/mood              → Log mood
GET  /api/mood              → Mood history

POST /api/coach/ask         → Ask AI coach
```

## 📦 Production Deployment

**Backend:** Deploy to Railway, Render, or Heroku
**Frontend:** Deploy to Vercel or Netlify (set `VITE_API_URL` env var)
**Database:** Use MongoDB Atlas free tier

For Vercel frontend, update `vite.config.js` proxy to point to your deployed backend URL.
