import test from 'node:test';
import assert from 'node:assert/strict';
import { placeHint } from '../src/hint.js';

const box = (left, top, width = 48, height = 52) => ({ left, top, width, height, bottom: top + height });
const size = { width: 200, height: 80 };
const screen = { width: 390 };

test('the hover text sits above its icon and stays on the screen', () => {
  assert.deepEqual(placeHint(box(150, 700), size, screen), { left: 74, top: 614 });
  assert.equal(placeHint(box(4, 700), size, screen).left, 6);
  assert.equal(placeHint(box(340, 700), size, screen).left, 184);
});

test('the hover text goes under an icon at the top of the screen', () => {
  assert.equal(placeHint(box(150, 4), size, screen).top, 62);
});
