const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
router.use(authMiddleware);

// ── Multer storage config ─────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', req.userId);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files allowed'));
    }
    cb(null, true);
  },
});

// ── GET /api/profile — get current user profile ───────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM profiles WHERE user_id = $1',
      [req.userId]
    );
    if (rows.length === 0) {
      // Auto-create profile if missing
      const { rows: created } = await pool.query(
        'INSERT INTO profiles (user_id) VALUES ($1) RETURNING *',
        [req.userId]
      );
      return res.json(created[0]);
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('GET profile error:', err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ── PUT /api/profile — update profile ─────────────────────────────────────────
router.put('/', async (req, res) => {
  const { name, bio, current_status, interests, hobbies } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE profiles 
       SET name = $1, bio = $2, current_status = $3, interests = $4, hobbies = $5 
       WHERE user_id = $6 
       RETURNING *`,
      [name || null, bio || null, current_status || null, interests || [], hobbies || [], req.userId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Profile not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error('PUT profile error:', err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ── POST /api/profile/avatar — upload avatar ──────────────────────────────────
router.post('/avatar', upload.single('avatar'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const avatarUrl = `${process.env.FRONTEND_URL?.replace(':8080', ':5000') || 'http://localhost:5000'}/uploads/${req.userId}/${req.file.filename}?t=${Date.now()}`;

  try {
    await pool.query(
      'UPDATE profiles SET avatar_url = $1 WHERE user_id = $2',
      [avatarUrl, req.userId]
    );
    res.json({ avatar_url: avatarUrl });
  } catch (err) {
    console.error('Avatar upload error:', err);
    res.status(500).json({ error: 'Failed to save avatar URL' });
  }
});

module.exports = router;
