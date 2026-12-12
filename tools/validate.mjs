// Validates data/catalog.json. Usage: node tools/validate.mjs [path]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const PLATFORMS = ['windows', 'macos', 'linux', 'android', 'ios'];
export const CRITERIA = ['openSource', 'offline', 'noAccount', 'noTelemetry', 'noAds'];
export const VALUES = ['yes', 'partial', 'no', 'unknown'];
export const STATUSES = ['accepted', 'pending', 'rejected'];
export const FAMILIES = ['permissive', 'weak', 'copyleft', 'other'];

export function validate(catalog) {
  const errors = [];
  const err = (m) => errors.push(m);
  if (catalog?.schema !== 1) err('schema must be 1');
  const cats = new Set();
  for (const c of catalog.categories ?? []) {
    if (!/^[a-z0-9-]+$/.test(c.id ?? '')) err(`category id invalid: ${c.id}`);
    if (!c.name?.ro || !c.name?.en) err(`category ${c.id}: name.ro and name.en required`);
    if (cats.has(c.id)) err(`duplicate category ${c.id}`);
    cats.add(c.id);
  }
  const ids = new Set();
  for (const e of catalog.entries ?? []) {
    const w = `entry ${e.id}`;
    if (!/^[a-z0-9][a-z0-9.-]*$/.test(e.id ?? '')) err(`${w}: invalid id`);
    if (ids.has(e.id)) err(`${w}: duplicate id`);
    ids.add(e.id);
    if (!e.name) err(`${w}: name required`);
    if (!cats.has(e.category)) err(`${w}: unknown category ${e.category}`);
    if (!Array.isArray(e.platforms) || !e.platforms.length) err(`${w}: platforms required`);
    for (const p of e.platforms ?? []) if (!PLATFORMS.includes(p)) err(`${w}: unknown platform ${p}`);
    if (!e.license) err(`${w}: license required`);
    if (!/^https:\/\//.test(e.homepage ?? '')) err(`${w}: homepage must be https`);
    if (!e.summary?.ro || !e.summary?.en) err(`${w}: summary.ro and summary.en required`);
    if (e.summary?.ro?.length > 160 || e.summary?.en?.length > 160) err(`${w}: summary too long (>160)`);
    for (const k of CRITERIA) if (!VALUES.includes(e.criteria?.[k])) err(`${w}: criteria.${k} invalid`);
    if (e.status && !STATUSES.includes(e.status)) err(`${w}: status invalid`);
    if (e.status === 'rejected' && !e.rejectedReason?.en) err(`${w}: rejectedReason.en required`);
    for (const u of e.sources ?? []) if (!/^https:\/\//.test(u)) err(`${w}: sources must be https URLs`);
    for (const [k, val] of Object.entries(e.install ?? {})) if (!['winget', 'brew', 'cask', 'flatpak'].includes(k) || !/^[A-Za-z0-9._+-]+$/.test(val)) err(`${w}: install.${k} invalid`);
    if (e.family && !FAMILIES.includes(e.family)) err(`${w}: family invalid`);
    if (e.reviewed != null && !/^\d{4}-\d{2}-\d{2}$/.test(e.reviewed)) err(`${w}: reviewed must be null or YYYY-MM-DD`);
    if (!Array.isArray(e.replaces) || !Array.isArray(e.tags)) err(`${w}: replaces and tags must be arrays`);
  }
  return errors;
}

const self = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === self) {
  const file = process.argv[2] ?? path.join(path.dirname(self), '..', 'data', 'catalog.json');
  const errors = validate(JSON.parse(readFileSync(file, 'utf8')));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log('catalog OK');
}
