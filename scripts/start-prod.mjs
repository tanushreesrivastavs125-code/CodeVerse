import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT_DIR = process.cwd();
const FRONTEND_INDEX = path.join(ROOT_DIR, 'frontend', 'dist', 'index.html');
const BACKEND_ENV_FILE = path.join(ROOT_DIR, 'backend', '.env');

// Force production runtime before loading config modules; never invoke Vite or local dev MongoDB binaries
process.env.NODE_ENV = 'production';
if (!process.env.SERVE_FRONTEND) {
  process.env.SERVE_FRONTEND = 'true';
}

// Load backend/.env if present without overriding environment variables already injected by the host
if (fs.existsSync(BACKEND_ENV_FILE)) {
  const require = createRequire(import.meta.url);
  const dotenvPath = require.resolve('dotenv', { paths: [path.join(ROOT_DIR, 'backend'), ROOT_DIR] });
  const dotenv = require(dotenvPath);
  dotenv.config({ path: BACKEND_ENV_FILE, override: false });
}

if (!fs.existsSync(FRONTEND_INDEX)) {
  console.error(
    '[Production] Missing built frontend bundle at frontend/dist/index.html. Run "npm run build:frontend" before starting production.'
  );
  process.exit(1);
}

const [{ config }, { startServer }] = await Promise.all([
  import('../backend/src/config/env.js'),
  import('../backend/src/server.js')
]);

console.log('============================================================');
console.log('  CodeVerse Production Server');
console.log('============================================================');
console.log(`[Production] Serving static SPA + API gateway on port ${config.port}`);
console.log(`[Production] Proxy trust: ${String(config.trustProxy)} | Cookie secure: ${String(config.cookieSecure)} | SameSite: ${config.cookieSameSite}`);

try {
  await startServer(config.port);
} catch (err) {
  console.error(`[Production] Startup aborted: ${err.message}`);
  process.exit(1);
}
