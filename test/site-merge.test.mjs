import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { mergeEntries } from '../tools/merge.mjs';
import { buildSite, esc } from '../tools/site.mjs';
import { validate } from '../tools/validate.mjs';

const catalog = () => JSON.parse(readFileSync(path.join(import.meta.dirname, '..', 'data', 'catalog.json'), 'utf8'));
const sample = (over = {}) => ({
  id: 'demo-app', name: 'Demo <App>', category: 'dev', platforms: ['linux', 'windows'], license: 'MIT', homepage: 'https://example.org/',
  summary: { ro: 'Descriere <b>', en: 'Description' }, replaces: [], tags: [], criteria: { openSource: 'yes', offline: 'yes', noAccount: 'yes', noTelemetry: 'unknown', noAds: 'yes' }, reviewed: null, status: 'pending', ...over,
});

test('merge adds valid entries, skips duplicates and invalid ones', () => {
  const c = catalog();
  const { added, skipped } = mergeEntries(c, [sample(), sample(), sample({ id: 'bad-one', homepage: 'http://x' }), { ...sample({ id: 'gimp' }) }], { accept: true });
  assert.deepEqual(added, ['demo-app']);
  assert.equal(skipped.length, 3);
  assert.equal(c.entries.find((e) => e.id === 'demo-app').status, undefined);
  assert.deepEqual(validate(c), []);
});

test('merge keeps pending status without --accept', () => {
  const c = catalog(); mergeEntries(c, [sample()]);
  assert.equal(c.entries.find((e) => e.id === 'demo-app').status, 'pending');
});

test('site generator escapes HTML, hides non-accepted entries, writes sitemap', () => {
  const c = catalog(); mergeEntries(c, [sample({ status: undefined }), sample({ id: 'hidden-one', name: 'Hidden', status: 'rejected', rejectedReason: { en: 'no', ro: 'nu' } })]);
  const out = mkdtempSync(path.join(tmpdir(), 'catalogus-site-'));
  const n = buildSite(c, out, { base: 'https://example.org/v' });
  assert.equal(n, (c.entries.length - 1 + 1) * 2); // accepted entries + index, for two languages
  const html = readFileSync(path.join(out, 'en', 'demo-app.html'), 'utf8');
  assert.ok(html.includes('Demo &lt;App&gt;') && !html.includes('<App>'));
  assert.ok(!readdirSync(path.join(out, 'en')).includes('hidden-one.html'));
  assert.match(readFileSync(path.join(out, 'sitemap.xml'), 'utf8'), /https:\/\/example\.org\/v\/en\/demo-app\.html/);
  assert.equal(esc('<&">'), '&lt;&amp;&quot;&gt;');
});
