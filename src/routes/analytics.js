import { Router } from 'express';
import { all, get } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/public', (_req, res) => {
  const totalVendors = get('SELECT COUNT(*) AS count FROM vendors')?.count || 0;
  const approvedVendors = get("SELECT COUNT(*) AS count FROM vendors WHERE status = 'approved'")?.count || 0;
  const totalZones = get("SELECT COUNT(*) AS count FROM zones WHERE zone_type = 'vending'")?.count || 0;
  const resolvedComplaints = get("SELECT COUNT(*) AS count FROM complaints WHERE status IN ('resolved', 'closed')")?.count || 0;

  res.json({
    totalVendors,
    approvedVendors,
    totalZones,
    resolvedComplaints,
  });
});

router.get('/admin', requireAuth, requireRole('admin', 'officer'), (_req, res) => {
  const totalVendors = get('SELECT COUNT(*) AS count FROM vendors')?.count || 0;
  const approvedVendors = get("SELECT COUNT(*) AS count FROM vendors WHERE status = 'approved'")?.count || 0;
  const pendingVendors = get("SELECT COUNT(*) AS count FROM vendors WHERE status IN ('submitted', 'under_review')")?.count || 0;
  const submittedVendors = get("SELECT COUNT(*) AS count FROM vendors WHERE status = 'submitted'")?.count || 0;
  const underReviewVendors = get("SELECT COUNT(*) AS count FROM vendors WHERE status = 'under_review'")?.count || 0;
  const rejectedVendors = get("SELECT COUNT(*) AS count FROM vendors WHERE status = 'rejected'")?.count || 0;
  const openComplaints = get("SELECT COUNT(*) AS count FROM complaints WHERE status IN ('open', 'in_progress')")?.count || 0;
  const totalComplaints = get('SELECT COUNT(*) AS count FROM complaints')?.count || 0;

  const byArea = all(
    `SELECT area AS name, COUNT(*) AS total,
      SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved
     FROM vendors GROUP BY area ORDER BY total DESC`
  );

  const byCategory = all(
    `SELECT goods_category AS name, COUNT(*) AS value FROM vendors GROUP BY goods_category ORDER BY value DESC`
  );

  const byType = all(
    `SELECT vending_type AS name, COUNT(*) AS value FROM vendors GROUP BY vending_type`
  );

  const complaintStatus = all(
    `SELECT status AS name, COUNT(*) AS value FROM complaints GROUP BY status`
  );

  // Group applications by week-bucket over recent 8 weeks for a smooth area chart
  const vendorsAll = all('SELECT submitted_at, status FROM vendors ORDER BY submitted_at ASC');
  const now = Date.now();
  const buckets = Array.from({ length: 8 }, (_, idx) => {
    const weekOffset = 7 - idx;
    const labelDate = new Date(now - weekOffset * 7 * 86400000);
    return {
      label: labelDate.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      applications: 0,
      approved: 0,
    };
  });

  for (const v of vendorsAll) {
    const diffDays = Math.floor((now - new Date(v.submitted_at).getTime()) / 86400000);
    const weekIdx = Math.min(7, Math.max(0, 7 - Math.floor(diffDays / 7)));
    buckets[weekIdx].applications += 1;
    if (v.status === 'approved') buckets[weekIdx].approved += 1;
  }

  res.json({
    summary: {
      totalVendors,
      approvedVendors,
      pendingVendors,
      submittedVendors,
      underReviewVendors,
      rejectedVendors,
      openComplaints,
      totalComplaints,
    },
    byArea,
    byCategory,
    byType,
    complaintStatus,
    applicationsOverTime: buckets,
  });
});

export default router;
