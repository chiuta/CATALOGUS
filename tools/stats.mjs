// Prints catalog statistics. Usage: node tools/stats.mjs [path]
import { readFileSync } from 'node:fs';
import path from 'node:path';

const POINTS = { yes: 1, partial: 0.5, no: 0, unknown: 0 };
export function stats(catalog) {
  const by = (f) => {
    const m = {};
    for (const e of catalog.entries) for (const k of [].concat(f(e))) m[k] = (m[k] ?? 0) + 1;
    return Object.fromEntries(Object.entries(m).sort((a, b) => b[1] - a[1]));
  };
  const score = (e) => Object.values(e.criteria).reduce((s, v) => s + POINTS[v], 0);
  return {
    entries: catalog.entries.length,
    reviewed: catalog.entries.filter((e) => e.reviewed).length,
    withInstall: catalog.entries.filter((e) => e.install).length,
    withSources: catalog.entries.filter((e) => e.sources?.length).length,
    perCategory: by((e) => e.category),
    perPlatform: by((e) => e.platforms),
    perLicence: by((e) => e.license),
    averageScore: +(catalog.entries.reduce((s, e) => s + score(e), 0) / catalog.entries.length).toFixed(2),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const file = process.argv[2] ?? path.join(import.meta.dirname, '..', 'data', 'catalog.json');
  console.log(JSON.stringify(stats(JSON.parse(readFileSync(file, 'utf8'))), null, 2));
}
