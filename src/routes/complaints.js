import { Router } from 'express';
import { all, get, run } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/my', requireAuth, requireRole('vendor'), (req, res) => {
  const vendor = get('SELECT id FROM vendors WHERE user_id = ?', [req.user.id]);
  if (!vendor) {
    return res.json({ items: [] });
  }
  const items = all('SELECT * FROM complaints WHERE vendor_id = ? ORDER BY created_at DESC', [vendor.id]);
  res.json({ items });
});

router.post('/', requireAuth, requireRole('vendor'), (req, res) => {
  const vendor = get('SELECT id, user_id, vending_location FROM vendors WHERE user_id = ?', [req.user.id]);
  if (!vendor) {
    return res.status(400).json({ error: 'Please complete vendor registration before raising a grievance.' });
  }

  const { category, subject, description, location, priority = 'medium' } = req.body;
  if (!['harassment', 'eviction_threat', 'fee_issue', 'other'].includes(category)) {
    return res.status(400).json({ error: 'Invalid grievance category.' });
  }
  if (!subject?.trim() || !description?.trim()) {
    return res.status(400).json({ error: 'Subject and description are required.' });
  }

  const countRow = get('SELECT MAX(id) AS maxId FROM complaints');
  const nextNum = (countRow?.maxId || 0) + 1;
  const ticketNo = `CMP-2026-${String(nextNum).padStart(3, '0')}`;
  const nowIso = new Date().toISOString();

  const insertRes = run(
    `INSERT INTO complaints (ticket_no, vendor_id, category, subject, description, location, status, priority, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'open', ?, ?, ?)`,
    [
      ticketNo,
      vendor.id,
      category,
      subject.trim(),
      description.trim(),
      location?.trim() || vendor.vending_location,
      ['low', 'medium', 'high'].includes(priority) ? priority : 'medium',
      nowIso,
      nowIso,
    ]
  );

  run(
    `INSERT INTO notifications (user_id, title, message, type, is_read, link, created_at)
     VALUES (?, ?, ?, 'complaint', 0, '/vendor/complaints', ?)`,
    [req.user.id, `Grievance ${ticketNo} Filed`, `Your grievance "${subject.trim()}" has been logged with the TVC Grievance Cell.`, nowIso]
  );

  const created = get('SELECT * FROM complaints WHERE id = ?', [insertRes.lastInsertRowid]);
  res.status(201).json({ complaint: created });
});

router.get('/', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const { status = '', category = '', q = '' } = req.query;
  const where = [];
  const params = [];

  if (status) {
    where.push('c.status = ?');
    params.push(status);
  }
  if (category) {
    where.push('c.category = ?');
    params.push(category);
  }
  if (q) {
    where.push('(c.ticket_no LIKE ? OR c.subject LIKE ? OR v.full_name LIKE ? OR v.vendor_uid LIKE ?)');
    const term = `%${q}%`;
    params.push(term, term, term, term);
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const items = all(
    `SELECT c.*, v.full_name AS vendor_name, v.vendor_uid, v.phone AS vendor_phone, v.area AS vendor_area
     FROM complaints c
     JOIN vendors v ON c.vendor_id = v.id
     ${whereClause}
     ORDER BY c.created_at DESC`,
    params
  );

  res.json({ items });
});

router.patch('/:id', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const { status, assigned_to, officer_notes, priority } = req.body;
  const existing = get(
    `SELECT c.*, v.user_id AS vendor_user_id FROM complaints c JOIN vendors v ON c.vendor_id = v.id WHERE c.id = ?`,
    [req.params.id]
  );
  if (!existing) {
    return res.status(404).json({ error: 'Complaint not found.' });
  }

  const nextStatus = status && ['open', 'in_progress', 'resolved', 'closed'].includes(status) ? status : existing.status;
  const nextPriority = priority && ['low', 'medium', 'high'].includes(priority) ? priority : existing.priority;
  const nowIso = new Date().toISOString();

  run(
    `UPDATE complaints SET status = ?, priority = ?, assigned_to = ?, officer_notes = ?, updated_at = ? WHERE id = ?`,
    [
      nextStatus,
      nextPriority,
      assigned_to !== undefined ? assigned_to : existing.assigned_to,
      officer_notes !== undefined ? officer_notes : existing.officer_notes,
      nowIso,
      existing.id,
    ]
  );

  run(
    `INSERT INTO notifications (user_id, title, message, type, is_read, link, created_at)
     VALUES (?, ?, ?, 'complaint', 0, '/vendor/complaints', ?)`,
    [
      existing.vendor_user_id,
      `Grievance ${existing.ticket_no} Updated`,
      `Status changed to ${nextStatus.replace('_', ' ')}${officer_notes ? `: ${officer_notes}` : '.'}`,
      nowIso,
    ]
  );

  const updated = get('SELECT * FROM complaints WHERE id = ?', [existing.id]);
  res.json({ complaint: updated });
});

export default router;
