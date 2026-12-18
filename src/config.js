import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const config = {
  port: Number(process.env.PORT) || 5000,
  jwtSecret: process.env.JWT_SECRET || 'dev-only-liquid-glass-vendor-portal-secret',
  dbPath: path.resolve(ROOT_DIR, process.env.DB_PATH || './data/registry.db'),
  uploadDir: path.resolve(ROOT_DIR, process.env.UPLOAD_DIR || './uploads'),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  demoOtpMode: process.env.DEMO_OTP_MODE !== 'false',
};
