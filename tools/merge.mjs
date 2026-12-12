// Merges entries exported from the app (or written by hand) into data/catalog.json.
// Usage: node tools/merge.mjs <entries.json> [--accept] [--dry-run]
//   <entries.json>  an entry, a list of entries, or a whole catalog ({ entries: [...] })
//   --accept        publish pending entries (removes their "status")
//   --dry-run       report only, write nothing
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { validate } from './validate.mjs';

const KEEP = ['id', 'name', 'category', 'platforms', 'license', 'homepage', 'summary', 'replaces', 'tags', 'criteria', 'reviewed', 'family', 'sources', 'install', 'status', 'rejectedReason'];

export function mergeEntries(catalog, incoming, { accept = false } = {}) {
  const have = new Set(catalog.entries.map((e) => e.id));
  const added = []; const skipped = [];
  for (const raw of incoming) {
    const e = Object.fromEntries(KEEP.filter((k) => raw[k] !== undefined).map((k) => [k, raw[k]]));
    e.replaces ??= []; e.tags ??= []; e.reviewed ??= null;
    if (accept && e.status === 'pending') delete e.status;
    if (e.status === 'accepted') delete e.status;
    if (have.has(e.id)) { skipped.push({ id: e.id, reason: 'duplicate id' }); continue; }
    const probe = { ...catalog, entries: [...catalog.entries, e] };
    const errs = validate(probe).filter((m) => m.startsWith(`entry ${e.id}:`));
    if (errs.length) { skipped.push({ id: e.id, reason: errs.join('; ') }); continue; }
    catalog.entries.push(e); have.add(e.id); added.push(e.id);
  }
  catalog.entries.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
  return { added, skipped };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  if (!file) { console.error('usage: node tools/merge.mjs <entries.json> [--accept] [--dry-run]'); process.exit(2); }
  const raw = JSON.parse(readFileSync(file, 'utf8'));
  const incoming = Array.isArray(raw) ? raw : raw.entries ?? [raw];
  const target = path.join(import.meta.dirname, '..', 'data', 'catalog.json');
  const catalog = JSON.parse(readFileSync(target, 'utf8'));
  const { added, skipped } = mergeEntries(catalog, incoming, { accept: args.includes('--accept') });
  for (const s of skipped) console.log(`skipped ${s.id}: ${s.reason}`);
  console.log(`added ${added.length}: ${added.join(', ') || '-'}`);
  if (!args.includes('--dry-run') && added.length) writeFileSync(target, JSON.stringify(catalog, null, 1) + '\n');
  process.exit(skipped.length && !added.length ? 1 : 0);
}
