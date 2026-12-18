import { Router } from 'express';
import QRCode from 'qrcode';
import { all, get, run } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

function generateVendorUid() {
  const row = get('SELECT MAX(id) AS maxId FROM vendors');
  const nextNum = (row?.maxId || 0) + 1;
  return `SV-BLR-2026-${String(nextNum).padStart(4, '0')}`;
}

function generateCertificateNo(vendorId) {
  return `COV-2026-${String(vendorId).padStart(4, '0')}`;
}

router.post(
  '/register',
  requireAuth,
  requireRole('vendor'),
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'id_proof', maxCount: 1 },
  ]),
  (req, res) => {
    const {
      full_name,
      age,
      gender,
      aadhaar_last4,
      id_proof_type,
      vending_type,
      goods_category,
      goods_description,
      area,
      vending_location,
      years_of_vending,
      upi_id,
    } = req.body;

    if (!full_name || !vending_type || !goods_category || !area || !vending_location) {
      return res.status(400).json({ error: 'Please complete all required registration fields.' });
    }
    if (!['stationary', 'mobile'].includes(vending_type)) {
      return res.status(400).json({ error: 'Invalid vending type.' });
    }

    const photoFile = req.files?.photo?.[0];
    const idProofFile = req.files?.id_proof?.[0];

    const existing = get('SELECT * FROM vendors WHERE user_id = ?', [req.user.id]);
    const zone = get('SELECT id, center_lat, center_lng FROM zones WHERE area = ? LIMIT 1', [area]);
    const nowIso = new Date().toISOString();

    const photoUrl = photoFile ? `/uploads/${photoFile.filename}` : existing?.photo_url || '/uploads/demo/avatar-1.svg';
    const idProofUrl = idProofFile ? `/uploads/${idProofFile.filename}` : existing?.id_proof_url || '/uploads/demo/id-proof-sample.svg';

    if (existing) {
      if (existing.status === 'approved') {
        return res.status(400).json({ error: 'Your vendor registration is already approved.' });
      }
      run(
        `UPDATE vendors SET
          full_name = ?, age = ?, gender = ?, aadhaar_last4 = ?, id_proof_type = ?,
          photo_url = ?, id_proof_url = ?, vending_type = ?, goods_category = ?,
          goods_description = ?, area = ?, vending_location = ?, zone_id = ?,
          lat = ?, lng = ?, years_of_vending = ?, upi_id = ?, status = 'submitted',
          rejection_reason = NULL, updated_at = ?
         WHERE id = ?`,
        [
          full_name.trim(),
          Number(age) || 30,
          gender || 'Other',
          String(aadhaar_last4 || '0000').slice(-4),
          id_proof_type || 'Aadhaar Card',
          photoUrl,
          idProofUrl,
          vending_type,
          goods_category,
          goods_description || '',
          area,
          vending_location.trim(),
          zone?.id || null,
          zone?.center_lat || 12.9716,
          zone?.center_lng || 77.5946,
          Number(years_of_vending) || 1,
          upi_id || '',
          nowIso,
          existing.id,
        ]
      );
      run('UPDATE users SET full_name = ? WHERE id = ?', [full_name.trim(), req.user.id]);
      run(
        `INSERT INTO notifications (user_id, title, message, type, is_read, link, created_at)
         VALUES (?, ?, ?, 'approval', 0, '/vendor/dashboard', ?)`,
        [
          req.user.id,
          'Application Resubmitted',
          `Your updated application (${existing.vendor_uid}) has been submitted for TVC review.`,
          nowIso,
        ]
      );
      const updated = get('SELECT * FROM vendors WHERE id = ?', [existing.id]);
      return res.json({ vendor: updated });
    }

    const vendorUid = generateVendorUid();
    const insertRes = run(
      `INSERT INTO vendors (
        user_id, vendor_uid, full_name, phone, age, gender, aadhaar_last4, id_proof_type,
        photo_url, id_proof_url, vending_type, goods_category, goods_description,
        area, vending_location, zone_id, lat, lng, years_of_vending, upi_id,
        status, submitted_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'submitted', ?, ?)`,
      [
        req.user.id,
        vendorUid,
        full_name.trim(),
        req.user.phone,
        Number(age) || 30,
        gender || 'Other',
        String(aadhaar_last4 || '0000').slice(-4),
        id_proof_type || 'Aadhaar Card',
        photoUrl,
        idProofUrl,
        vending_type,
        goods_category,
        goods_description || '',
        area,
        vending_location.trim(),
        zone?.id || null,
        zone?.center_lat || 12.9716,
        zone?.center_lng || 77.5946,
        Number(years_of_vending) || 1,
        upi_id || '',
        nowIso,
        nowIso,
      ]
    );

    run('UPDATE users SET full_name = ? WHERE id = ?', [full_name.trim(), req.user.id]);
    run(
      `INSERT INTO notifications (user_id, title, message, type, is_read, link, created_at)
       VALUES (?, ?, ?, 'approval', 0, '/vendor/dashboard', ?)`,
      [
        req.user.id,
        'Application Submitted Successfully',
        `Your digital registration (${vendorUid}) is received and queued for field verification.`,
        nowIso,
      ]
    );

    const created = get('SELECT * FROM vendors WHERE id = ?', [insertRes.lastInsertRowid]);
    return res.status(201).json({ vendor: created });
  }
);

router.get('/me', requireAuth, requireRole('vendor'), async (req, res) => {
  const vendor = get(
    `SELECT v.*, z.name AS zone_name, z.zone_type, z.timings AS zone_timings
     FROM vendors v
     LEFT JOIN zones z ON v.zone_id = z.id
     WHERE v.user_id = ?`,
    [req.user.id]
  );

  if (!vendor) {
    return res.json({ vendor: null });
  }

  const verifyUrl = `${req.headers.origin || 'http://localhost:5173'}/verify?id=${vendor.vendor_uid}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 320,
    margin: 2,
    color: { dark: '#0A0A0A', light: '#FFFFFF' },
  });

  const upiString = vendor.upi_id
    ? `upi://pay?pa=${encodeURIComponent(vendor.upi_id)}&pn=${encodeURIComponent(vendor.full_name)}&cu=INR`
    : null;
  const upiQrDataUrl = upiString
    ? await QRCode.toDataURL(upiString, { width: 260, margin: 2 })
    : null;

  return res.json({ vendor, qrDataUrl, upiQrDataUrl, verifyUrl });
});

router.get('/', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const {
    q = '',
    area = '',
    vending_type = '',
    status = '',
    category = '',
    sort = 'newest',
    page = '1',
    limit = '10',
  } = req.query;

  const where = [];
  const params = [];

  if (q) {
    where.push('(v.full_name LIKE ? OR v.vendor_uid LIKE ? OR v.phone LIKE ? OR v.vending_location LIKE ?)');
    const term = `%${q}%`;
    params.push(term, term, term, term);
  }
  if (area) {
    where.push('v.area = ?');
    params.push(area);
  }
  if (vending_type) {
    where.push('v.vending_type = ?');
    params.push(vending_type);
  }
  if (status) {
    where.push('v.status = ?');
    params.push(status);
  }
  if (category) {
    where.push('v.goods_category = ?');
    params.push(category);
  }

  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderMap = {
    newest: 'v.submitted_at DESC, v.id DESC',
    oldest: 'v.submitted_at ASC, v.id ASC',
    name: 'v.full_name ASC',
    years: 'v.years_of_vending DESC',
  };
  const orderBy = orderMap[sort] || orderMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const offset = (pageNum - 1) * limitNum;

  const totalRow = get(`SELECT COUNT(*) AS total FROM vendors v ${whereClause}`, params);
  const items = all(
    `SELECT v.*, z.name AS zone_name, z.zone_type
     FROM vendors v
     LEFT JOIN zones z ON v.zone_id = z.id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, limitNum, offset]
  );

  res.json({
    items,
    total: totalRow?.total || 0,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.max(1, Math.ceil((totalRow?.total || 0) / limitNum)),
  });
});

router.get('/export', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const { status = '', area = '' } = req.query;
  const where = [];
  const params = [];
  if (status) {
    where.push('status = ?');
    params.push(status);
  }
  if (area) {
    where.push('area = ?');
    params.push(area);
  }
  const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const rows = all(`SELECT * FROM vendors ${whereClause} ORDER BY id ASC`, params);
  res.json({ rows });
});

router.get('/:id', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const vendor = get(
    `SELECT v.*, z.name AS zone_name, z.zone_type, z.timings AS zone_timings
     FROM vendors v
     LEFT JOIN zones z ON v.zone_id = z.id
     WHERE v.id = ?`,
    [req.params.id]
  );
  if (!vendor) {
    return res.status(404).json({ error: 'Vendor not found.' });
  }
  const complaints = all('SELECT * FROM complaints WHERE vendor_id = ? ORDER BY created_at DESC', [vendor.id]);
  res.json({ vendor, complaints });
});

router.patch('/:id/status', requireAuth, requireRole('admin', 'officer'), (req, res) => {
  const { status, rejection_reason = '', admin_remarks = '' } = req.body;
  if (!['submitted', 'under_review', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  const vendor = get('SELECT * FROM vendors WHERE id = ?', [req.params.id]);
  if (!vendor) {
    return res.status(404).json({ error: 'Vendor not found.' });
  }

  if (status === 'rejected' && !rejection_reason.trim()) {
    return res.status(400).json({ error: 'A rejection reason is required.' });
  }

  const now = new Date();
  const nowIso = now.toISOString();
  const validFrom = status === 'approved' ? nowIso : vendor.valid_from;
  const validUntil = status === 'approved'
    ? new Date(now.getTime() + 2 * 365 * 86400000).toISOString()
    : vendor.valid_until;
  const certNo = status === 'approved'
    ? vendor.certificate_no || generateCertificateNo(vendor.id)
    : vendor.certificate_no;

  run(
    `UPDATE vendors SET
      status = ?,
      certificate_no = ?,
      rejection_reason = ?,
      admin_remarks = ?,
      reviewed_by = ?,
      reviewed_at = ?,
      valid_from = ?,
      valid_until = ?,
      updated_at = ?
     WHERE id = ?`,
    [
      status,
      certNo,
      status === 'rejected' ? rejection_reason.trim() : null,
      admin_remarks.trim() || vendor.admin_remarks,
      req.user.id,
      nowIso,
      validFrom,
      validUntil,
      nowIso,
      vendor.id,
    ]
  );

  const notifMap = {
    under_review: {
      title: 'Application Under Review',
      message: `Your application ${vendor.vendor_uid} is now being reviewed by ${req.user.full_name}.`,
    },
    approved: {
      title: 'Certificate of Vending Approved!',
      message: `Congratulations! Application ${vendor.vendor_uid} is approved. Certificate ${certNo} is ready for download.`,
    },
    rejected: {
      title: 'Application Requires Action',
      message: `Application ${vendor.vendor_uid} was not approved: ${rejection_reason.trim()}`,
    },
  };

  if (notifMap[status]) {
    run(
      `INSERT INTO notifications (user_id, title, message, type, is_read, link, created_at)
       VALUES (?, ?, ?, 'approval', 0, '/vendor/dashboard', ?)`,
      [vendor.user_id, notifMap[status].title, notifMap[status].message, nowIso]
    );
  }

  const updated = get('SELECT * FROM vendors WHERE id = ?', [vendor.id]);
  res.json({ vendor: updated });
});

export default router;
