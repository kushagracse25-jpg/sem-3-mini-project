import { Router } from 'express';
import QRCode from 'qrcode';
import { get } from '../db/database.js';

const router = Router();

router.get('/:identifier', async (req, res) => {
  const id = String(req.params.identifier || '').trim().toUpperCase();
  if (!id) {
    return res.status(400).json({ error: 'Please provide a Vendor ID or Certificate No.' });
  }

  const vendor = get(
    `SELECT
      v.id, v.vendor_uid, v.certificate_no, v.full_name, v.photo_url,
      v.vending_type, v.goods_category, v.goods_description,
      v.area, v.vending_location, v.years_of_vending, v.upi_id,
      v.status, v.valid_from, v.valid_until, v.submitted_at,
      z.name AS zone_name, z.zone_type, z.timings AS zone_timings
     FROM vendors v
     LEFT JOIN zones z ON v.zone_id = z.id
     WHERE UPPER(v.vendor_uid) = ? OR UPPER(v.certificate_no) = ?`,
    [id, id]
  );

  if (!vendor) {
    return res.status(404).json({ error: 'No registered vendor found matching this ID.' });
  }

  const verifyUrl = `${req.headers.origin || 'http://localhost:5173'}/verify?id=${vendor.vendor_uid}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 280, margin: 2 });

  let upiQrDataUrl = null;
  let upiDeepLink = null;
  if (vendor.upi_id && vendor.status === 'approved') {
    upiDeepLink = `upi://pay?pa=${encodeURIComponent(vendor.upi_id)}&pn=${encodeURIComponent(vendor.full_name)}&cu=INR`;
    upiQrDataUrl = await QRCode.toDataURL(upiDeepLink, {
      width: 260,
      margin: 2,
      color: { dark: '#0A0A0A', light: '#FFFFFF' },
    });
  }

  return res.json({
    vendor,
    qrDataUrl,
    upiQrDataUrl,
    upiDeepLink,
  });
});

export default router;
