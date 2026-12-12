import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { stats } from '../tools/stats.mjs';
import { applyReview } from '../tools/review.mjs';
import { validate } from '../tools/validate.mjs';

const catalog = () => JSON.parse(readFileSync(path.join(import.meta.dirname, '..', 'data', 'catalog.json'), 'utf8'));

test('stats are consistent', () => {
  const s = stats(catalog());
  assert.equal(s.entries, catalog().entries.length);
  assert.equal(Object.values(s.perCategory).reduce((a, b) => a + b, 0), s.entries);
  assert.ok(s.averageScore > 0 && s.averageScore <= 5);
});

test('review sets date and criteria, rejects bad input', () => {
  const c = applyReview(catalog(), ['gimp'], { date: '2026-12-12', set: { noTelemetry: 'yes' } });
  const g = c.entries.find((e) => e.id === 'gimp');
  assert.equal(g.reviewed, '2026-12-12');
  assert.deepEqual(validate(c), []);
  assert.throws(() => applyReview(catalog(), ['nope'], { date: '2026-12-12' }));
  assert.throws(() => applyReview(catalog(), ['gimp'], { date: '2026-12-12', set: { noAds: 'maybe' } }));
});

test('install hints are well-formed and only for existing platforms', () => {
  for (const e of catalog().entries.filter((x) => x.install)) {
    if (e.install.winget) assert.ok(e.platforms.includes('windows'), e.id);
    if (e.install.brew || e.install.cask) assert.ok(e.platforms.includes('macos'), e.id);
    if (e.install.flatpak) assert.ok(e.platforms.includes('linux'), e.id);
  }
});
