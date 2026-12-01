const fs = require('fs');
const path = require('path');

// Simple zero-dependency .env loader
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx !== -1) {
          const key = trimmed.slice(0, eqIdx).trim();
          let val = trimmed.slice(eqIdx + 1).trim();
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
          }
          if (process.env[key] === undefined) {
            process.env[key] = val;
          }
        }
      }
    } catch (_) {}
  }
}

loadEnv();

const rootDir = path.resolve(__dirname, '..');

const config = {
  PORT: parseInt(process.env.PORT, 10) || 3000,
  HOST: process.env.HOST || '0.0.0.0',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
  MANAGER_PASSWORD: process.env.MANAGER_PASSWORD || '',
  WAITER_PASSWORD: process.env.WAITER_PASSWORD || '',
  KITCHEN_PASSWORD: process.env.KITCHEN_PASSWORD || '',
  DATA_FILE: process.env.DATA_FILE ? path.resolve(rootDir, process.env.DATA_FILE) : path.join(rootDir, 'data.json'),
  SESSION_FILE: process.env.SESSION_FILE ? path.resolve(rootDir, process.env.SESSION_FILE) : path.join(rootDir, 'src', '.sessions.json'),
  PUBLIC_DIR: path.join(rootDir, 'public'),
  FRONTEND_DIR: path.join(rootDir, 'frontend'),
  BACKUP_DIR: path.join(rootDir, 'backups'),
  BACKUP_ENABLED: process.env.BACKUP_ENABLED !== 'false',
  BACKUP_INTERVAL_MS: (parseInt(process.env.BACKUP_INTERVAL_MIN, 10) || 60) * 60 * 1000,
  MAX_BACKUPS: parseInt(process.env.MAX_BACKUPS, 10) || 24,
  MAX_BODY_SIZE_BYTES: (parseInt(process.env.MAX_BODY_SIZE_MB, 10) || 25) * 1024 * 1024,
  SESSION_TTL_MS: Math.min(168, Math.max(1, Number.parseInt(process.env.SESSION_TTL_HOURS, 10) || 12)) * 60 * 60 * 1000,
  LOGIN_LOCKOUT_TIME_MS: 15 * 60 * 1000, // 15 minutes lockout
  LOGIN_MAX_FAILURES: 5,
  ORDER_DEBOUNCE_MS: 3000, // 3s per IP
  SSE_HEARTBEAT_MS: 20000, // 20s keepalive ping
  CORS_ORIGINS: (process.env.CORS_ORIGIN || '').split(',').map(v => v.trim()).filter(Boolean),
  TRUST_PROXY: process.env.TRUST_PROXY === 'true',
  NODE_ENV: process.env.NODE_ENV || 'production',
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'false' ? false : (process.env.COOKIE_SECURE === 'true' || (process.env.NODE_ENV || 'production') === 'production')
};

module.exports = config;
