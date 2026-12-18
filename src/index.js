import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { initDb } from './db/database.js';
import { seedDatabase } from './db/seed.js';

import authRoutes from './routes/auth.js';
import vendorRoutes from './routes/vendors.js';
import verifyRoutes from './routes/verify.js';
import complaintRoutes from './routes/complaints.js';
import schemeRoutes from './routes/schemes.js';
import zoneRoutes from './routes/zones.js';
import notificationRoutes from './routes/notifications.js';
import announcementRoutes from './routes/announcements.js';
import analyticsRoutes from './routes/analytics.js';

const app = express();

app.use(
  cors({
    origin: [config.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(config.uploadDir));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Street Vendor Digital Registry API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/verify', verifyRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/zones', zoneRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/analytics', analyticsRoutes);

// Global error handler (including Multer upload errors)
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File too large. Maximum size is 5 MB.' });
  }
  res.status(err.status || 400).json({ error: err.message || 'Something went wrong.' });
});

async function start() {
  await initDb();
  const seedResult = await seedDatabase({ force: false });
  if (seedResult.seeded) {
    console.log('[DB] Auto-seeded demo dataset:', seedResult);
  }

  app.listen(config.port, () => {
    console.log(`[Server] Running on http://localhost:${config.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
