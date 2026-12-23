import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSpeed } from '../src/speed.js';

test('parseSpeed accepts 1, 2 and 3 and falls back to 1', () => {
  assert.equal(parseSpeed('2'), 2);
  assert.equal(parseSpeed(3), 3);
  for (const bad of [null, undefined, '', 'x', 0, 4, 1.5, -2]) assert.equal(parseSpeed(bad), 1);
});
