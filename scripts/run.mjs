// Starts the site on this computer. Makes .env.local on the first run, and starts a small
// local MongoDB (saved in .data/db) when no MONGODB_URI is set.
import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import { parseEnv } from 'node:util';
import { readFileSync } from 'node:fs';

const mode = process.argv[2] ?? 'dev', args = process.argv.slice(3), PORT = 27027;
if (!existsSync('.env.local')) {
  writeFileSync('.env.local', `# Private settings. Never upload or share this file.\n# Paste your MongoDB Atlas link after the = when you have one. Empty = local test database.\nMONGODB_URI=\n\n# The password for /admin\nADMIN_PASSWORD=${randomBytes(9).toString('base64url')}\n\nSESSION_SECRET=${randomBytes(32).toString('hex')}\n`, { mode: 0o600 });
  console.log('Made .env.local. Your admin password is inside it.');
}
const env = { ...parseEnv(readFileSync('.env.local', 'utf8')), ...process.env };
let mongo;
if (!env.MONGODB_URI) {
  const busy = await new Promise((ok) => { const s = net.connect(PORT, '127.0.0.1', () => { s.destroy(); ok(true); }).on('error', () => ok(false)); });
  if (!busy) {
    console.log('Starting the local database (the first time downloads MongoDB)...');
    const { MongoMemoryServer } = await import('mongodb-memory-server-core');
    mkdirSync('.data/db', { recursive: true });
    mongo = await MongoMemoryServer.create({ instance: { dbPath: '.data/db', port: PORT, storageEngine: 'wiredTiger' } });
  }
  env.MONGODB_URI = `mongodb://127.0.0.1:${PORT}/`;
}
const next = (...a) => new Promise((ok) => { const p = spawn(process.execPath, ['node_modules/next/dist/bin/next', ...a], { stdio: 'inherit', env }); child = p; p.on('exit', (c) => ok(c ?? 0)); });
let child, code = 0;
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => child?.kill(s));
if (mode === 'preview') { env.LOCAL_PREVIEW = '1'; code = await next('build'); if (!code) code = await next('start', ...args); } else code = await next(mode, ...args);
await mongo?.stop({ doCleanup: false });
process.exit(code);
