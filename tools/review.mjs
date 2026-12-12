// Marks entries as verified at the source.
// Usage: node tools/review.mjs <id> [<id> ...] [--date YYYY-MM-DD] [--set criterion=value ...]
// Example: node tools/review.mjs gimp --set noTelemetry=yes
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { validate, CRITERIA, VALUES } from './validate.mjs';

export function applyReview(catalog, ids, { date, set = {} }) {
  for (const id of ids) {
    const e = catalog.entries.find((x) => x.id === id);
    if (!e) throw new Error(`unknown id: ${id}`);
    for (const [k, v] of Object.entries(set)) {
      if (!CRITERIA.includes(k) || !VALUES.includes(v)) throw new Error(`bad criterion ${k}=${v}`);
      e.criteria[k] = v;
    }
    e.reviewed = date;
  }
  return catalog;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const args = process.argv.slice(2);
  const ids = []; const set = {}; let date = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--date') date = args[++i];
    else if (args[i] === '--set') { const [k, v] = args[++i].split('='); set[k] = v; }
    else ids.push(args[i]);
  }
  if (!ids.length) { console.error('usage: node tools/review.mjs <id>... [--date YYYY-MM-DD] [--set criterion=value]'); process.exit(2); }
  const file = path.join(import.meta.dirname, '..', 'data', 'catalog.json');
  const catalog = applyReview(JSON.parse(readFileSync(file, 'utf8')), ids, { date, set });
  const errors = validate(catalog);
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  writeFileSync(file, JSON.stringify(catalog, null, 1) + '\n');
  console.log(`reviewed ${ids.length} entr${ids.length === 1 ? 'y' : 'ies'} on ${date}`);
}
