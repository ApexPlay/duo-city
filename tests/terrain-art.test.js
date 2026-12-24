import test from 'node:test';
import assert from 'node:assert/strict';
import { plants, plantsIso, rand } from '../src/art.js';

test('seeded art random numbers repeat and stay in range', () => {
  assert.equal(rand(5, 2, 3), rand(5, 2, 3));
  for (let i = 0; i < 200; i++) assert.ok(rand(i, 1) >= 0 && rand(i, 1) < 1);
});

test('trees differ from tile to tile but draw the same way twice', () => {
  assert.equal(plants('trees', 10), plants('trees', 10));
  assert.notEqual(plants('trees', 10), plants('trees', 12));
  assert.notEqual(plantsIso('pines', 10), plantsIso('pines', 12));
  assert.match(plants('trees', 10), /rgba\(30,35,30,\.22\)/);
});

test('tree size stays between 0.75 and 1.2 times', () => {
  for (let i = 0; i < 100; i++) {
    for (const m of plants('trees', i).matchAll(/scale\(([\d.]+)\)/g)) {
      assert.ok(m[1] >= 0.75 && m[1] <= 1.2, m[1]);
    }
  }
});

test('props on bare land and mountains are seeded, so they draw the same way twice', async () => {
  const { meadowIso, meadow, mountainPicture } = await import('../src/art.js');
  assert.equal(meadowIso(30), meadowIso(30));
  assert.ok([...Array(60).keys()].some((i) => meadow(i) !== ''));
  assert.notEqual(new Set([...Array(40).keys()].map((i) => mountainPicture(i))).size, 1);
});
