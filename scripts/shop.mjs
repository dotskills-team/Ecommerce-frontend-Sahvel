// npm run shop: starts the local database, the backend and this website together. Ctrl+C stops what it started.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { connect } from 'node:net';
import { fileURLToPath } from 'node:url';

const web = fileURLToPath(new URL('..', import.meta.url));
const api = process.env.BACKEND_DIR ?? fileURLToPath(new URL('../../sahvel-backend', import.meta.url));
if (!existsSync(`${api}/src/server.ts`)) {
  console.error(`The backend was not found in ${api}. Clone it there, or set BACKEND_DIR.`);
  process.exit(1);
}
const missing = [`${api}/node_modules`, `${api}/.env`, `${web}/node_modules`, `${web}/.env.local`].filter((f) => !existsSync(f));
if (missing.length) {
  console.error(`First run npm install in both folders and make .env (backend) and .env.local (website). Missing:\n${missing.join('\n')}`);
  process.exit(1);
}

const open = (port) => new Promise((done) => {
  const socket = connect(port, '127.0.0.1');
  socket.once('connect', () => { socket.destroy(); done(true); }).once('error', () => done(false));
});
const started = [];
const stop = (code = 0) => { for (const p of started) p.kill(); process.exit(code); };
process.on('SIGINT', () => stop()).on('SIGTERM', () => stop());

async function run(name, port, cwd, args) {
  if (await open(port)) return console.log(`${name}: already running on port ${port}`);
  const child = spawn(process.execPath, args, { cwd, stdio: 'inherit' });
  started.push(child);
  child.once('exit', (code) => { console.error(`${name} stopped.`); stop(code ?? 1); });
  while (!(await open(port))) await new Promise((r) => setTimeout(r, 300));
  console.log(`${name}: ready`);
}

await run('Database', 27027, api, ['scripts/local-db.ts']);
await run('Backend', 4000, api, ['--env-file=.env', 'src/server.ts']);
await run('Website', 3000, web, ['node_modules/next/dist/bin/next', 'dev', '-p', '3000']);
console.log('\n  Website:    http://localhost:3000\n  Dashboard:  http://localhost:3000/dashboard\n  Ctrl+C stops everything.\n');
