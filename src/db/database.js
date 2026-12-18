import fs from 'fs';
import path from 'path';
import initSqlJs from 'sql.js';
import { config } from '../config.js';

let dbInstance = null;

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL CHECK(role IN ('vendor', 'admin', 'officer')),
  phone TEXT UNIQUE,
  email TEXT UNIQUE,
  password_hash TEXT,
  full_name TEXT NOT NULL,
  preferred_lang TEXT DEFAULT 'en',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS otp_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  phone TEXT NOT NULL,
  code TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS zones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  zone_type TEXT NOT NULL CHECK(zone_type IN ('vending', 'restricted', 'no_vending')),
  capacity INTEGER DEFAULT 50,
  timings TEXT DEFAULT '06:00 AM - 10:00 PM',
  description TEXT,
  center_lat REAL NOT NULL,
  center_lng REAL NOT NULL,
  radius_meters INTEGER DEFAULT 300,
  polygon_coords TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vendors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  vendor_uid TEXT UNIQUE NOT NULL,
  certificate_no TEXT UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INTEGER,
  gender TEXT,
  aadhaar_last4 TEXT,
  id_proof_type TEXT DEFAULT 'Aadhaar Card',
  photo_url TEXT,
  id_proof_url TEXT,
  vending_type TEXT NOT NULL CHECK(vending_type IN ('stationary', 'mobile')),
  goods_category TEXT NOT NULL,
  goods_description TEXT,
  area TEXT NOT NULL,
  vending_location TEXT NOT NULL,
  zone_id INTEGER REFERENCES zones(id),
  lat REAL,
  lng REAL,
  years_of_vending INTEGER DEFAULT 1,
  upi_id TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted', 'under_review', 'approved', 'rejected')),
  rejection_reason TEXT,
  admin_remarks TEXT,
  reviewed_by INTEGER REFERENCES users(id),
  reviewed_at TEXT,
  valid_from TEXT,
  valid_until TEXT,
  submitted_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS complaints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_no TEXT UNIQUE NOT NULL,
  vendor_id INTEGER NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK(category IN ('harassment', 'eviction_threat', 'fee_issue', 'other')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'in_progress', 'resolved', 'closed')),
  priority TEXT DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
  assigned_to TEXT,
  officer_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS schemes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  ministry TEXT NOT NULL,
  category TEXT NOT NULL,
  benefit_summary TEXT NOT NULL,
  description TEXT NOT NULL,
  eligibility_rules TEXT NOT NULL,
  documents_required TEXT NOT NULL,
  apply_url TEXT,
  max_benefit_amount TEXT,
  active INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  is_read INTEGER DEFAULT 0,
  link TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  created_by INTEGER REFERENCES users(id),
  created_at TEXT NOT NULL
);
`;

export async function initDb() {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();
  const dbDir = path.dirname(config.dbPath);
  fs.mkdirSync(dbDir, { recursive: true });
  fs.mkdirSync(config.uploadDir, { recursive: true });

  if (fs.existsSync(config.dbPath)) {
    const fileBuffer = fs.readFileSync(config.dbPath);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  dbInstance.run('PRAGMA foreign_keys = ON;');
  dbInstance.run(SCHEMA_SQL);
  saveDb();

  return dbInstance;
}

export function saveDb() {
  if (!dbInstance) return;
  const data = dbInstance.export();
  fs.writeFileSync(config.dbPath, Buffer.from(data));
}

function getDb() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return dbInstance;
}

export function all(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function get(sql, params = []) {
  const rows = all(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function run(sql, params = [], { persist = true } = {}) {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();

  const changesRes = db.exec('SELECT changes() AS changes, last_insert_rowid() AS lastId');
  const changes = changesRes[0]?.values?.[0]?.[0] ?? 0;
  const lastInsertRowid = changesRes[0]?.values?.[0]?.[1] ?? 0;

  if (persist) {
    saveDb();
  }

  return { changes, lastInsertRowid };
}

export function exec(sql) {
  const db = getDb();
  db.run(sql);
  saveDb();
}
