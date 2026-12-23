import test from 'node:test';
import assert from 'node:assert/strict';
import { personLook, poseAt, spriteBox } from '../src/people.js';
import { ISO, isoPoint } from '../src/art.js';

test('the same person always looks the same, and different people differ', () => {
  assert.deepEqual(personLook('3-9-0'), personLook('3-9-0'));
  const looks = new Set(Array.from({ length: 40 }, (_, i) => JSON.stringify({ ...personLook(`1-${i}-0`), phase: 0, id: 0 })));
  assert.ok(looks.size > 10);
  const { coat, scarf, skin, phase } = personLook('7-2-1');
  assert.ok([coat, scarf, skin].every((color) => /^#[0-9a-f]{6}$/.test(color)));
  assert.ok(phase >= 0 && phase < 880);
});

test('legs swing through four poses while walking and rest when standing', () => {
  assert.equal(poseAt(false, 12345, 100), 4);
  const poses = [0, 220, 440, 660, 880].map((time) => poseAt(true, time, 0));
  assert.deepEqual(poses, [0, 1, 2, 3, 0]);
  assert.equal(poseAt(true, 0, 220), 1); // A person's phase shifts where they are in the walk.
});

test('a building picture is centred on its tile and rises above it', () => {
  const { x, y, size } = spriteBox(10, 7);
  const top = isoPoint(10, 7);
  assert.equal(x + size / 2, top.x);
  assert.equal(size, ISO.tw * 0.78);
  assert.ok(y < top.y); // Taller than the tile, so it reaches up the screen.
  assert.ok(y + size > top.y + ISO.th / 2); // And its base is below the middle of the tile's diamond.
});
