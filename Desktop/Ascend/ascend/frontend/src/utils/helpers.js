export const XP_REWARDS = {
  goal_complete: 75,
  goal_create: 20,
  habit_done: 30,
  note_save: 40,
  food_log: 10,
  workout_log: 75,
  water_glass: 5,
  mood_log: 10,
  daily_goal: 35,
};

export const LEVEL_TITLES = [
  '', 'Newcomer', 'Starter', 'Committed', 'Consistent',
  'Momentum Builder', 'Dedicated', 'Iron Will',
  'Peak Performer', 'Elite', 'Champion', 'Ascendant', 'Legend'
];

export const getLevelTitle = (level) => LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length - 1)] || 'Legend';

export const formatDate = (d) => {
  const date = new Date(d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export const formatTime = (d) => {
  return new Date(d).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

export const timeAgo = (d) => {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return formatDate(d);
};

export const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "It is not the mountain we conquer, but ourselves.", author: "Edmund Hillary" },
  { text: "Self-discipline is the magic power that makes you virtually unstoppable.", author: "Dan Kennedy" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "The only bad workout is the one that didn't happen.", author: "Unknown" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "Motivation gets you going, but discipline keeps you growing.", author: "John C. Maxwell" },
];
