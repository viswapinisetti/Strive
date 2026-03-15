const express = require('express');
const pool = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// ── Allowed tables ────────────────────────────────────────────────────────────
const ALLOWED_TABLES = ['tasks', 'habits', 'books', 'workouts', 'skills', 'hobbies', 'journal_entries'];

// ── Default sort column per table ─────────────────────────────────────────────
const ORDER_BY = {
  tasks:           'created_at',
  habits:          'created_at',
  books:           'created_at',
  workouts:        'date',
  skills:          'created_at',
  hobbies:         'created_at',
  journal_entries: 'date',
};

// ── Validate table middleware ─────────────────────────────────────────────────
function validateTable(req, res, next) {
  if (!ALLOWED_TABLES.includes(req.params.table)) {
    return res.status(400).json({ error: 'Invalid table name' });
  }
  next();
}

// ── GET /api/:table — fetch all rows for current user ─────────────────────────
router.get('/:table', validateTable, async (req, res) => {
  const { table } = req.params;
  const orderCol = ORDER_BY[table] || 'created_at';
  try {
    const { rows } = await pool.query(
      `SELECT * FROM "${table}" WHERE user_id = $1 ORDER BY ${orderCol} DESC`,
      [req.userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(`GET ${table} error:`, err);
    res.status(500).json({ error: `Failed to fetch ${table}` });
  }
});

// ── POST /api/:table — insert a new row ───────────────────────────────────────
router.post('/:table', validateTable, async (req, res) => {
  const { table } = req.params;
  const body = { ...req.body, user_id: req.userId };
  const keys = Object.keys(body);
  const values = Object.values(body);
  const cols = keys.map((k) => `"${k}"`).join(', ');
  const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');

  try {
    const { rows } = await pool.query(
      `INSERT INTO "${table}" (${cols}) VALUES (${placeholders}) RETURNING *`,
      values
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(`POST ${table} error:`, err);
    res.status(500).json({ error: `Failed to insert into ${table}` });
  }
});

// ── PUT /api/:table/:id — update a row ────────────────────────────────────────
router.put('/:table/:id', validateTable, async (req, res) => {
  const { table, id } = req.params;
  const updates = req.body;
  const keys = Object.keys(updates);
  if (keys.length === 0) return res.status(400).json({ error: 'No fields to update' });

  const setClauses = keys.map((k, i) => `"${k}" = $${i + 1}`).join(', ');
  const values = [...Object.values(updates), id, req.userId];

  try {
    const { rows } = await pool.query(
      `UPDATE "${table}" SET ${setClauses} WHERE id = $${keys.length + 1} AND user_id = $${keys.length + 2} RETURNING *`,
      values
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Row not found or not owned by user' });
    res.json(rows[0]);
  } catch (err) {
    console.error(`PUT ${table}/${id} error:`, err);
    res.status(500).json({ error: `Failed to update ${table}` });
  }
});

// ── DELETE /api/:table/:id — delete a row ─────────────────────────────────────
router.delete('/:table/:id', validateTable, async (req, res) => {
  const { table, id } = req.params;
  try {
    const { rowCount } = await pool.query(
      `DELETE FROM "${table}" WHERE id = $1 AND user_id = $2`,
      [id, req.userId]
    );
    if (rowCount === 0) return res.status(404).json({ error: 'Row not found or not owned by user' });
    res.json({ success: true });
  } catch (err) {
    console.error(`DELETE ${table}/${id} error:`, err);
    res.status(500).json({ error: `Failed to delete from ${table}` });
  }
});

module.exports = router;
