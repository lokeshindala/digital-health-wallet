const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { query, run, get } = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and image files are allowed'));
    }
  }
});

// Upload report
router.post('/upload', authenticateToken, requireRole(['OWNER']), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'File is required' });
    }

    const { report_type, report_date, vitals_data } = req.body;
    const userId = req.user.id;

    const result = await run(
      `INSERT INTO reports (user_id, file_path, file_name, file_type, report_type, report_date, vitals_data)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        req.file.path,
        req.file.originalname,
        req.file.mimetype,
        report_type || null,
        report_date || null,
        vitals_data ? JSON.stringify(vitals_data) : null
      ]
    );

    res.status(201).json({
      message: 'Report uploaded successfully',
      report: {
        id: result.lastID,
        file_name: req.file.originalname,
        report_type,
        report_date
      }
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to upload report' });
  }
});

// List reports (own + shared)
router.get('/list', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get own reports
    const ownReports = await query(
      `SELECT id, file_name, file_type, report_type, report_date, vitals_data, created_at
       FROM reports WHERE user_id = ? ORDER BY created_at DESC`,
      [userId]
    );

    // Get shared reports
    const sharedReports = await query(
      `SELECT r.id, r.file_name, r.file_type, r.report_type, r.report_date, r.vitals_data, r.created_at,
              u.email as shared_by_email
       FROM reports r
       JOIN shared_reports sr ON r.id = sr.report_id
       JOIN users u ON sr.shared_by_user_id = u.id
       WHERE sr.shared_with_user_id = ? ORDER BY r.created_at DESC`,
      [userId]
    );

    const reports = [
      ...ownReports.map(r => ({ ...r, is_shared: false })),
      ...sharedReports.map(r => ({ ...r, is_shared: true }))
    ];

    res.json({ reports });
  } catch (error) {
    console.error('List reports error:', error);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// Get report file
router.get('/:id/file', authenticateToken, async (req, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user.id;

    // Check if user owns the report or has shared access
    const report = await get(
      `SELECT r.* FROM reports r
       WHERE r.id = ? AND (
         r.user_id = ? OR
         EXISTS (
           SELECT 1 FROM shared_reports sr
           WHERE sr.report_id = r.id AND sr.shared_with_user_id = ?
         )
       )`,
      [reportId, userId, userId]
    );

    if (!report) {
      return res.status(404).json({ error: 'Report not found or access denied' });
    }

    if (!fs.existsSync(report.file_path)) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.sendFile(path.resolve(report.file_path));
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({ error: 'Failed to fetch file' });
  }
});

// Share report
router.post('/:id/share', authenticateToken, requireRole(['OWNER']), async (req, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user.id;
    const { shared_with_email } = req.body;

    if (!shared_with_email) {
      return res.status(400).json({ error: 'shared_with_email is required' });
    }

    // Verify report ownership
    const report = await get('SELECT * FROM reports WHERE id = ? AND user_id = ?', [reportId, userId]);
    if (!report) {
      return res.status(404).json({ error: 'Report not found or access denied' });
    }

    // Find user to share with
    const sharedWithUser = await get('SELECT id FROM users WHERE email = ?', [shared_with_email]);
    if (!sharedWithUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (sharedWithUser.id === userId) {
      return res.status(400).json({ error: 'Cannot share with yourself' });
    }

    // Share report
    try {
      await run(
        'INSERT INTO shared_reports (report_id, shared_with_user_id, shared_by_user_id) VALUES (?, ?, ?)',
        [reportId, sharedWithUser.id, userId]
      );

      res.json({ message: 'Report shared successfully' });
    } catch (error) {
      if (error.message.includes('UNIQUE constraint')) {
        return res.status(400).json({ error: 'Report already shared with this user' });
      }
      throw error;
    }
  } catch (error) {
    console.error('Share report error:', error);
    res.status(500).json({ error: 'Failed to share report' });
  }
});

// Get report metadata
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const reportId = req.params.id;
    const userId = req.user.id;

    const report = await get(
      `SELECT r.* FROM reports r
       WHERE r.id = ? AND (
         r.user_id = ? OR
         EXISTS (
           SELECT 1 FROM shared_reports sr
           WHERE sr.report_id = r.id AND sr.shared_with_user_id = ?
         )
       )`,
      [reportId, userId, userId]
    );

    if (!report) {
      return res.status(404).json({ error: 'Report not found or access denied' });
    }

    const reportData = {
      id: report.id,
      file_name: report.file_name,
      file_type: report.file_type,
      report_type: report.report_type,
      report_date: report.report_date,
      vitals_data: report.vitals_data ? JSON.parse(report.vitals_data) : null,
      created_at: report.created_at
    };

    res.json({ report: reportData });
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

module.exports = router;

