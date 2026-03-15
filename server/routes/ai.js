const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// ── Gemini client (instantiated once at module load) ──────────────────────────
let _genAI = null;
let _model = null;

function getModel() {
  if (!_model) {
    _genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    _model = _genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }
  return _model;
}

// ── POST /api/ai/insights ─────────────────────────────────────────────────────
router.post('/insights', async (req, res) => {
  const { stats } = req.body;

  if (!stats) return res.status(400).json({ error: 'Stats object required' });

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your-gemini-api-key') {
    return res.status(503).json({ error: 'Gemini API key not configured. Please set GEMINI_API_KEY in server/.env' });
  }

  try {
    const model = getModel();

    const prompt = `
You are a personal productivity coach for the Strive app. Analyze the following user activity data and provide 3-4 concise, encouraging, and actionable insights. Be specific and reference the actual numbers. Use a warm, motivating tone. Keep the total response under 200 words.

User Activity Summary:
- Tasks completed today: ${stats.completedToday} out of ${stats.todayTasks}
- Total pending tasks: ${stats.pendingTasks}
- Weekly productivity score: ${stats.weekScore}%
- Books currently reading: ${stats.booksReading}
- Books completed: ${stats.booksCompleted}
- Habits completed today: ${stats.todayHabits} out of ${stats.totalHabits}
- Workouts this week: ${stats.weekWorkouts}
- Skills being tracked: ${stats.totalSkills}

Provide actionable insights:
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    res.json({ insights: text });
  } catch (err) {
    console.error('Gemini API error:', err);
    res.status(500).json({ error: 'Failed to generate AI insights. Check your Gemini API key.' });
  }
});

module.exports = router;
