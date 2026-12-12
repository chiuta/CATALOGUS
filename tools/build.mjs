// Builds dist/catalogus.html: one self-contained, offline file (catalog embedded).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { validate } from './validate.mjs';

const root = path.join(import.meta.dirname, '..');
const catalog = JSON.parse(readFileSync(path.join(root, 'data', 'catalog.json'), 'utf8'));
const errors = validate(catalog);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const template = readFileSync(path.join(root, 'src', 'app.html'), 'utf8');
if (!template.includes('__CATALOG__')) throw new Error('placeholder __CATALOG__ missing in src/app.html');
// "<" is escaped so that no catalog text can close the script element.
const json = JSON.stringify(catalog).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
const out = template.replace('__CATALOG__', () => json);
mkdirSync(path.join(root, 'dist'), { recursive: true });
writeFileSync(path.join(root, 'dist', 'catalogus.html'), out);
console.log(`dist/catalogus.html — ${catalog.entries.length} entries, ${(out.length / 1024).toFixed(0)} KiB`);
