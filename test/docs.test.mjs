import test from 'node:test';
import assert from 'node:assert/strict';
import T, { LANGS, NAMES } from '../tools/i18n-docs.mjs';
const KEYS = ['tag', 'desc', 'f1', 'f2', 'f3', 'f4', 'f5', 'hf', 'hs', 'start', 'note', 'hl', 'open', 'langs'];
test('27 limbi, toate cheile prezente', () => {
  assert.equal(LANGS.length, 27);
  for (const l of LANGS) { assert.ok(NAMES[l], l); for (const k of KEYS) assert.ok(T[l][k]?.trim(), l + '.' + k); assert.ok(T[l].desc.includes('{n}'), l + ' desc {n}'); }
});
