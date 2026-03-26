const router = require('express').Router();
const auth = require('../middleware/auth');
const https = require('https');

router.post('/ask', auth, async (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message) return res.status(400).json({ message: 'Message required' });

    const systemPrompt = `You are APEX, an elite AI personal coach inside ASCEND — a self-improvement app. 
You know the user's stats: Level ${context?.level || 1}, Streak ${context?.streak || 0} days, XP ${context?.xp || 0}.
Be motivating, specific, concise (2-4 sentences). Use emojis naturally. 
Focus on actionable advice for fitness, habits, mindset, goals, and personal growth.
Never be generic — tailor advice to what the user tells you.`;

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
      // Smart fallback responses if no API key
      const fallbacks = [
        `Great question! With ${context?.streak || 0} days of streak, you're building real momentum. The key now is to protect your morning routine — that's where champions are made. 💪`,
        `Based on your progress at Level ${context?.level || 1}, I'd recommend focusing on one keystone habit this week. Everything else flows from consistency in that one thing. 🎯`,
        `You're doing better than you think. ${context?.streak || 0} day streak means you've already beaten 90% of people who start. Now push for the next milestone — momentum compounds! 🔥`,
        `Recovery is part of growth. If you're feeling tired, a 20-min walk still counts as movement. Small consistent actions beat intense sporadic ones every time. 🌱`,
        `Your XP of ${context?.xp || 0} today tells me you're putting in the work. Level up your sleep tonight — 7-8 hours and tomorrow's performance will be 40% better. 😴⚡`,
      ];
      return res.json({ reply: fallbacks[Math.floor(Math.random() * fallbacks.length)] });
    }

    // Real Anthropic API call
    const body = JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 200,
      system: systemPrompt,
      messages: [{ role: 'user', content: message }]
    });

    const options = {
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const apiReq = https.request(options, (apiRes) => {
      let data = '';
      apiRes.on('data', chunk => data += chunk);
      apiRes.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const reply = parsed.content?.[0]?.text || 'Keep pushing forward! You got this. 💪';
          res.json({ reply });
        } catch {
          res.json({ reply: 'Stay consistent — that is the entire secret to success! 🔥' });
        }
      });
    });

    apiReq.on('error', () => res.json({ reply: 'Every rep counts. Every habit compounds. Keep going! 💪' }));
    apiReq.write(body);
    apiReq.end();

  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
