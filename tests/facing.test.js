import test from 'node:test';
import assert from 'node:assert/strict';
import { facing, isoPicture, mountainIso, picture, tilePicture } from '../src/art.js';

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
  assert.notEqual(front, side);
  assert.ok(side.includes('scale(-1 1)') && !front.includes('scale(-1 1)'));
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
