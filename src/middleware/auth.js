import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { get } from '../db/database.js';

export function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      phone: user.phone || null,
      email: user.email || null,
      full_name: user.full_name,
    },
    config.jwtSecret,
    { expiresIn: '7d' }
  );
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    const dbUser = get('SELECT id, role, phone, email, full_name, preferred_lang FROM users WHERE id = ?', [decoded.id]);
    if (!dbUser) {
      return res.status(401).json({ error: 'Account no longer exists.' });
    }
    req.user = dbUser;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Session expired or invalid token.' });
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }
    next();
  };
}
