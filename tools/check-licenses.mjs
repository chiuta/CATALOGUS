// Compară licența din catalog cu SPDX raportat de GitHub API (doar pentru homepage github.com).
// Limită anonimă: 60 cereri/oră. Utilizare: node tools/check-licenses.mjs [--limit N]
import { readFileSync } from 'node:fs';
const cat = JSON.parse(readFileSync(new URL('../data/catalog.json', import.meta.url), 'utf8'));
const norm = (s) => String(s).toLowerCase().replace(/-only$/, '').replace(/-or-later$/, '+').replace(/\s+/g, '');
export function sameLicense(a, b) { return norm(a) === norm(b); }
const li = process.argv.indexOf('--limit');
const limit = li > 0 ? Number(process.argv[li + 1]) : 50;
const targets = cat.entries.filter((e) => /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(e.homepage)).slice(0, limit);
let bad = 0;
for (const e of targets) {
  const path = new URL(e.homepage).pathname.replace(/\/$/, '');
  const r = await fetch('https://api.github.com/repos' + path, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'catalogus' } });
  if (r.status === 403 || r.status === 429) { console.log('limită API atinsă'); break; }
  if (!r.ok) { console.log('?', e.id, r.status); continue; }
  const spdx = (await r.json()).license?.spdx_id;
  if (spdx && spdx !== 'NOASSERTION' && !sameLicense(spdx, e.license)) { bad++; console.log('DIFERĂ', e.id, 'catalog=' + e.license, 'github=' + spdx); }
}
console.log(targets.length + ' verificate, ' + bad + ' diferențe');
