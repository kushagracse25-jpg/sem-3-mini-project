import { Router } from 'express';
import { all, get, run, saveDb } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', (_req, res) => {
  const items = all(
    `SELECT a.*, u.full_name AS author_name
     FROM announcements a
     LEFT JOIN users u ON a.created_by = u.id
     ORDER BY a.created_at DESC`
  );
  res.json({ items });
});

router.post('/', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const { title, message, category = 'general' } = req.body;
  if (!title?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Title and message are required.' });
  }

  const nowIso = new Date().toISOString();
  const insertRes = run(
    `INSERT INTO announcements (title, message, category, created_by, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [title.trim(), message.trim(), category, req.user.id, nowIso]
  );

  // Broadcast to all vendor accounts
  const vendorUsers = all("SELECT id FROM users WHERE role = 'vendor'");
  for (const vu of vendorUsers) {
    run(
      `INSERT INTO notifications (user_id, title, message, type, is_read, link, created_at)
       VALUES (?, ?, ?, 'announcement', 0, '/vendor/dashboard', ?)`,
      [vu.id, title.trim(), message.trim(), nowIso],
      { persist: false }
    );
  }
  saveDb();

  const created = get('SELECT * FROM announcements WHERE id = ?', [insertRes.lastInsertRowid]);
  res.status(201).json({ announcement: created, broadcastCount: vendorUsers.length });
});

export default router;
