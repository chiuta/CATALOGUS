// Checks that every homepage (and source URL) still answers. Needs network access.
// Usage: node tools/check-links.mjs [--concurrency 8] [--timeout 15000]
// Exit code 1 if any link is dead (4xx/5xx other than 403/429, DNS error, timeout).
import { readFileSync } from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const opt = (n, d) => Number(argv[argv.indexOf(n) + 1]) || d;
const concurrency = opt('--concurrency', 8);
const timeout = opt('--timeout', 15000);
const catalog = JSON.parse(readFileSync(path.join(import.meta.dirname, '..', 'data', 'catalog.json'), 'utf8'));

const jobs = [];
for (const e of catalog.entries) {
  jobs.push({ id: e.id, url: e.homepage });
  for (const u of e.sources ?? []) jobs.push({ id: e.id, url: u });
}

async function check({ url }) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(timeout), headers: { 'user-agent': 'catalogus-link-check/1' } });
      if (r.ok || r.status === 403 || r.status === 429) return { ok: true, status: r.status };
      if (method === 'GET') return { ok: false, status: r.status };
    } catch (err) {
      if (method === 'GET') return { ok: false, status: String(err.cause?.code ?? err.name) };
    }
  }
}

let i = 0; const dead = [];
await Promise.all(Array.from({ length: concurrency }, async () => {
  while (i < jobs.length) {
    const j = jobs[i++]; const r = await check(j);
    if (!r.ok) { dead.push({ ...j, status: r.status }); console.log(`DEAD ${j.id} ${j.url} (${r.status})`); }
  }
}));
console.log(`${jobs.length} links checked, ${dead.length} dead`);
process.exit(dead.length ? 1 : 0);
