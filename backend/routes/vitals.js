const express = require('express');
const { query, run } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Add vitals
router.post('/add', authenticateToken, requireRole(['OWNER']), async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      blood_pressure,
      heart_rate,
      temperature,
      weight,
      height,
      blood_sugar,
      notes
    } = req.body;

    const result = await run(
      `INSERT INTO vitals (user_id, blood_pressure, heart_rate, temperature, weight, height, blood_sugar, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, blood_pressure || null, heart_rate || null, temperature || null, weight || null, height || null, blood_sugar || null, notes || null]
    );

    res.status(201).json({
      message: 'Vitals recorded successfully',
      vitals_id: result.lastID
    });
  } catch (error) {
    console.error('Add vitals error:', error);
    res.status(500).json({ error: 'Failed to record vitals' });
  }
});

// Fetch vitals
router.get('/fetch', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 100, offset = 0 } = req.query;

    const vitals = await query(
      `SELECT id, blood_pressure, heart_rate, temperature, weight, height, blood_sugar, notes, recorded_at
       FROM vitals
       WHERE user_id = ?
       ORDER BY recorded_at DESC
       LIMIT ? OFFSET ?`,
      [userId, parseInt(limit), parseInt(offset)]
    );

    res.json({ vitals, count: vitals.length });
  } catch (error) {
    console.error('Fetch vitals error:', error);
    res.status(500).json({ error: 'Failed to fetch vitals' });
  }
});

// Get vitals by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const vitalsId = req.params.id;
    const userId = req.user.id;

    const { get } = require('../db');
    const vitals = await get(
      'SELECT * FROM vitals WHERE id = ? AND user_id = ?',
      [vitalsId, userId]
    );

    if (!vitals) {
      return res.status(404).json({ error: 'Vitals not found' });
    }

    res.json({ vitals });
  } catch (error) {
    console.error('Get vitals error:', error);
    res.status(500).json({ error: 'Failed to fetch vitals' });
  }
});

module.exports = router;

