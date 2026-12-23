import test from 'node:test';
import assert from 'node:assert/strict';
import { facing, isoFacing, isoPicture, mountainIso, picture, tilePicture } from '../src/art.js';
import { roadSide } from '../src/rotate.js';

// near is [up, right, down, left]: the roads that really touch the building.
test('a building faces a road below it, or on its right, and otherwise keeps its front', () => {
  assert.equal(facing([false, false, true, false]), 'front');
  assert.equal(facing([false, true, false, false]), 'side');
  assert.equal(facing([false, true, true, false]), 'front');
  assert.equal(facing([true, false, false, true]), 'front');
  assert.equal(facing([false, false, false, false]), 'front');
});

test('a building facing the right road is the mirror image, and only turns when it should', () => {
  const front = isoPicture('shop', undefined, 4, 'front').sprite;
  const side = isoPicture('shop', undefined, 4, 'side').sprite;
  assert.notEqual(front, side); // 2.5D draws the door on the other wall, not a mirror image
  assert.ok(tilePicture('house', undefined, 4, 'side').includes('scale(-1 1)'));
  assert.ok(picture('bank', undefined, 4, 'side').includes('scale(-1 1)'));
  assert.ok(!isoPicture('windmill', undefined, 4, 'side').sprite.includes('scale(-1 1)'));
  assert.ok(!isoPicture('farm', undefined, 4, 'side').sprite.includes('scale(-1 1)'));
  assert.equal(isoPicture('shop', undefined, 4, 'front').sprite, isoPicture('shop').sprite);
});

test('a mountain beside a road or building is drawn smaller', () => {
  assert.ok(mountainIso(3, true).includes('mountain-low'));
  assert.ok(!mountainIso(3).includes('mountain-low'));
});

test('in 2.5D the door is on the wall that faces the road', () => {
  // near is [up, right, down, left]; down is the lower-left edge, right the lower-right edge.
  assert.equal(isoFacing([false, false, true, false]), 'front');
  assert.equal(isoFacing([false, true, false, false]), 'side');
  assert.equal(isoFacing([false, true, true, false]), 'front');
  assert.equal(isoFacing([true, false, false, false]), 'up'); // A road behind the house: the path and fence show it.
  assert.equal(isoFacing([false, false, false, true]), 'left');
  assert.equal(isoFacing([false, false, false, false]), 'front');
  for (const type of ['house', 'apartment', 'shop', 'bank', 'school', 'library', 'clinic', 'factory']) {
    assert.notEqual(isoPicture(type, undefined, 4, 'front').sprite, isoPicture(type, undefined, 4, 'side').sprite, type);
  }
  assert.notEqual(isoPicture('house', undefined, 2).sprite, isoPicture('house', undefined, 8).sprite);
});

test('a building keeps facing the same road when the map is turned', () => {
  // The chosen road is picked in game directions (down, right, up, left), then turned with the camera.
  const near = [true, false, false, true]; // Roads above and to the left: up wins.
  assert.deepEqual([0, 1, 2, 3].map((turn) => isoFacing(near, turn)), ['up', 'side', 'front', 'left']);
  const corner = [false, true, true, false]; // Roads right and below: down wins at every turn.
  assert.deepEqual([0, 1, 2, 3].map((turn) => isoFacing(corner, turn)), ['front', 'left', 'up', 'side']);
  // The pick does not depend on the turn: the same game direction is meant each time.
  assert.equal(roadSide(corner), 2);
  assert.equal(roadSide([false, false, false, false]), 2);
});

test('a house with its road behind has a different picture, with a lamp at the end of the path', () => {
  const front = isoPicture('house', undefined, 4, 'front').sprite;
  const up = isoPicture('house', undefined, 4, 'up').sprite;
  assert.notEqual(up, front);
  assert.notEqual(up, isoPicture('house', undefined, 4, 'left').sprite);
  assert.ok(up.includes('#ffe6a0')); // The lamp.
});
