import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { validate } from '../tools/validate.mjs';

const root = path.join(import.meta.dirname, '..');
const catalog = JSON.parse(readFileSync(path.join(root, 'data', 'catalog.json'), 'utf8'));

test('catalog passes schema validation', () => {
  assert.deepEqual(validate(catalog), []);
});

test('validator rejects bad entries', () => {
  const bad = structuredClone(catalog);
  bad.entries[0].homepage = 'http://insecure.example';
  bad.entries[1].criteria.offline = 'maybe';
  bad.entries[2].category = 'nope';
  assert.equal(validate(bad).length, 3);
});

test('every entry is cross-platform (at least two platforms) unless mobile-only or Windows/Linux builds', () => {
  const single = catalog.entries.filter((e) => e.platforms.length < 2).map((e) => e.id);
  assert.deepEqual(single, []);
});

test('no entry is closed source', () => {
  assert.deepEqual(catalog.entries.filter((e) => e.criteria.openSource !== 'yes').map((e) => e.id), []);
});

test('built file is offline: no external script/style/img/fetch references', () => {
  const file = path.join(root, 'dist', 'catalogus.html');
  assert.ok(existsSync(file), 'run `node tools/build.mjs` first');
  const html = readFileSync(file, 'utf8');
  assert.doesNotMatch(html, /<script[^>]+src=/i);
  assert.doesNotMatch(html, /<link[^>]+href=/i);
  assert.doesNotMatch(html, /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon)\s*\(/);
  assert.match(html, /Content-Security-Policy/);
});
