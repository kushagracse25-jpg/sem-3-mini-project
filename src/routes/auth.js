import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { config } from '../config.js';
import { get, run } from '../db/database.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

function normalizePhone(raw = '') {
  return String(raw).replace(/\D/g, '').slice(-10);
}

router.post('/request-otp', (req, res) => {
  const phone = normalizePhone(req.body.phone);
  if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();

  run(
    `INSERT INTO otp_codes (phone, code, expires_at, used, created_at) VALUES (?, ?, ?, 0, ?)`,
    [phone, code, expiresAt, now.toISOString()]
  );

  if (config.demoOtpMode) {
    console.log(`[DEMO OTP] Mobile: ${phone} -> OTP: ${code}`);
  }

  const existingUser = get('SELECT id, full_name, role FROM users WHERE phone = ?', [phone]);

  return res.json({
    message: 'OTP sent successfully (Demo Mode).',
    phone,
    isExistingUser: Boolean(existingUser),
    demoOtp: config.demoOtpMode ? code : undefined,
  });
});

router.post('/verify-otp', (req, res) => {
  const phone = normalizePhone(req.body.phone);
  const otp = String(req.body.otp || '').trim();
  const fullName = String(req.body.full_name || '').trim();

  if (!/^[6-9]\d{9}$/.test(phone)) {
    return res.status(400).json({ error: 'Invalid 10-digit mobile number.' });
  }
  if (!/^\d{6}$/.test(otp)) {
    return res.status(400).json({ error: 'Please enter a valid 6-digit OTP.' });
  }

  const latestOtp = get(
    `SELECT * FROM otp_codes WHERE phone = ? AND used = 0 ORDER BY id DESC LIMIT 1`,
    [phone]
  );

  const isBypassDemoOtp = config.demoOtpMode && otp === '123456';
  if (!isBypassDemoOtp) {
    if (!latestOtp || latestOtp.code !== otp) {
      return res.status(401).json({ error: 'Incorrect OTP. Please try again.' });
    }
    if (new Date(latestOtp.expires_at).getTime() < Date.now()) {
      return res.status(401).json({ error: 'OTP has expired. Request a new OTP.' });
    }
    run(`UPDATE otp_codes SET used = 1 WHERE id = ?`, [latestOtp.id]);
  }

  let user = get('SELECT id, role, phone, email, full_name, preferred_lang FROM users WHERE phone = ?', [phone]);

  if (!user) {
    const insertName = fullName || `Vendor ${phone.slice(-4)}`;
    const nowIso = new Date().toISOString();
    const resInsert = run(
      `INSERT INTO users (role, phone, full_name, preferred_lang, created_at) VALUES (?, ?, ?, 'en', ?)`,
      ['vendor', phone, insertName, nowIso]
    );
    user = get('SELECT id, role, phone, email, full_name, preferred_lang FROM users WHERE id = ?', [resInsert.lastInsertRowid]);
  } else if (user.role !== 'vendor') {
    return res.status(403).json({ error: 'Officer/Admin accounts must sign in using email & password.' });
  }

  const vendor = get('SELECT * FROM vendors WHERE user_id = ?', [user.id]);
  const token = signToken(user);

  return res.json({
    token,
    user,
    vendor: vendor || null,
  });
});

router.post('/admin-login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const userRow = get('SELECT * FROM users WHERE LOWER(email) = ?', [email]);
  if (!userRow || !['admin', 'officer'].includes(userRow.role)) {
    return res.status(401).json({ error: 'Invalid officer credentials.' });
  }

  const valid = bcrypt.compareSync(password, userRow.password_hash || '');
  if (!valid) {
    return res.status(401).json({ error: 'Invalid officer credentials.' });
  }

  const user = {
    id: userRow.id,
    role: userRow.role,
    phone: userRow.phone,
    email: userRow.email,
    full_name: userRow.full_name,
    preferred_lang: userRow.preferred_lang,
  };

  const token = signToken(user);
  return res.json({ token, user });
});

router.get('/me', requireAuth, (req, res) => {
  const vendor = req.user.role === 'vendor'
    ? get('SELECT * FROM vendors WHERE user_id = ?', [req.user.id])
    : null;
  res.json({ user: req.user, vendor });
});

router.patch('/language', requireAuth, (req, res) => {
  const lang = req.body.lang;
  if (!['en', 'hi', 'kn'].includes(lang)) {
    return res.status(400).json({ error: 'Unsupported language.' });
  }
  run('UPDATE users SET preferred_lang = ? WHERE id = ?', [lang, req.user.id]);
  res.json({ preferred_lang: lang });
});

export default router;
