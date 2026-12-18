import { Router } from 'express';
import { all, get, run } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', (_req, res) => {
  const rows = all(`
    SELECT z.*,
      (SELECT COUNT(*) FROM vendors v WHERE v.zone_id = z.id AND v.status = 'approved') AS active_vendors
    FROM zones z
    ORDER BY z.id ASC
  `);

  const items = rows.map((z) => ({
    ...z,
    polygon_coords: z.polygon_coords ? JSON.parse(z.polygon_coords) : [],
  }));

  res.json({ items });
});

router.post('/', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const {
    name,
    area,
    zone_type,
    capacity = 50,
    timings = '06:00 AM - 09:30 PM',
    description = '',
    center_lat,
    center_lng,
    radius_meters = 250,
  } = req.body;

  if (!name?.trim() || !area?.trim() || !['vending', 'restricted', 'no_vending'].includes(zone_type)) {
    return res.status(400).json({ error: 'Valid name, area, and zone_type are required.' });
  }

  const lat = Number(center_lat) || 12.9716;
  const lng = Number(center_lng) || 77.5946;
  const d = 0.0018;
  const polygonCoords = JSON.stringify([
    [lat + d, lng - d],
    [lat + d, lng + d],
    [lat - d, lng + d],
    [lat - d, lng - d],
  ]);

  const insertRes = run(
    `INSERT INTO zones (name, area, zone_type, capacity, timings, description, center_lat, center_lng, radius_meters, polygon_coords, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name.trim(),
      area.trim(),
      zone_type,
      zone_type === 'no_vending' ? 0 : Number(capacity) || 50,
      timings,
      description,
      lat,
      lng,
      Number(radius_meters) || 250,
      polygonCoords,
      new Date().toISOString(),
    ]
  );

  const created = get('SELECT * FROM zones WHERE id = ?', [insertRes.lastInsertRowid]);
  res.status(201).json({
    zone: { ...created, polygon_coords: JSON.parse(created.polygon_coords || '[]'), active_vendors: 0 },
  });
});

router.patch('/:id', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const existing = get('SELECT * FROM zones WHERE id = ?', [req.params.id]);
  if (!existing) {
    return res.status(404).json({ error: 'Zone not found.' });
  }

  const { name, area, zone_type, capacity, timings, description, center_lat, center_lng } = req.body;
  const nextType = zone_type && ['vending', 'restricted', 'no_vending'].includes(zone_type) ? zone_type : existing.zone_type;

  run(
    `UPDATE zones SET name = ?, area = ?, zone_type = ?, capacity = ?, timings = ?, description = ?, center_lat = ?, center_lng = ? WHERE id = ?`,
    [
      name?.trim() || existing.name,
      area?.trim() || existing.area,
      nextType,
      nextType === 'no_vending' ? 0 : capacity !== undefined ? Number(capacity) : existing.capacity,
      timings || existing.timings,
      description !== undefined ? description : existing.description,
      center_lat !== undefined ? Number(center_lat) : existing.center_lat,
      center_lng !== undefined ? Number(center_lng) : existing.center_lng,
      existing.id,
    ]
  );

  const updated = get('SELECT * FROM zones WHERE id = ?', [existing.id]);
  res.json({ zone: { ...updated, polygon_coords: JSON.parse(updated.polygon_coords || '[]') } });
});

router.delete('/:id', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const existing = get('SELECT id FROM zones WHERE id = ?', [req.params.id]);
  if (!existing) {
    return res.status(404).json({ error: 'Zone not found.' });
  }
  run('UPDATE vendors SET zone_id = NULL WHERE zone_id = ?', [existing.id]);
  run('DELETE FROM zones WHERE id = ?', [existing.id]);
  res.json({ deleted: true });
});

export default router;
