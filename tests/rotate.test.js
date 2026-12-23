import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rotateCell, unrotateCell, rotatePoint, unrotatePoint, rotateDir, unrotateDir, rotateLinks } from '../src/rotate.js';

const N = 8;

test('turn 0 changes nothing, and four turns are the identity', () => {
  for (let row = 0; row < N; row++) {
    for (let col = 0; col < N; col++) {
      assert.deepEqual(rotateCell(row, col, 0, N), [row, col]);
      assert.deepEqual(rotateCell(row, col, 4, N), [row, col]);
      let cell = [row, col];
      for (let i = 0; i < 4; i++) cell = rotateCell(cell[0], cell[1], 1, N);
      assert.deepEqual(cell, [row, col]);
    }
  }
});

test('every turn is a bijection that unrotateCell undoes', () => {
  for (let turn = 0; turn < 4; turn++) {
    const seen = new Set();
    for (let row = 0; row < N; row++) {
      for (let col = 0; col < N; col++) {
        const [r, c] = rotateCell(row, col, turn, N);
        assert.ok(r >= 0 && r < N && c >= 0 && c < N);
        seen.add(r * N + c);
        assert.deepEqual(unrotateCell(r, c, turn, N), [row, col]);
      }
    }
    assert.equal(seen.size, N * N);
  }
});

test('a quarter turn is clockwise: the top left corner goes to the top right', () => {
  assert.deepEqual(rotateCell(0, 0, 1, N), [0, N - 1]);
  assert.deepEqual(rotateCell(0, N - 1, 1, N), [N - 1, N - 1]);
  assert.deepEqual(rotateCell(0, 0, 2, N), [N - 1, N - 1]);
});

test('points follow their cells and round trip', () => {
  for (let turn = 0; turn < 4; turn++) {
    const [r, c] = rotateCell(2, 5, turn, N);
    const [x, y] = rotatePoint(5.5, 2.5, turn, N);
    assert.deepEqual([Math.floor(x), Math.floor(y)], [c, r]);
    const [bx, by] = unrotatePoint(x, y, turn, N);
    assert.deepEqual([bx, by], [5.5, 2.5]);
  }
});

test('directions and flags turn with the map', () => {
  assert.equal(rotateDir(0, 1), 1); // Up becomes right after a clockwise quarter turn.
  for (let turn = 0; turn < 4; turn++) {
    for (let dir = 0; dir < 4; dir++) assert.equal(unrotateDir(rotateDir(dir, turn), turn), dir);
  }
  assert.deepEqual(rotateLinks([true, false, false, false], 1), [false, true, false, false]);
  assert.deepEqual(rotateLinks([true, false, true, false], 4), [true, false, true, false]);
  // The neighbour a link points to is still the neighbour on screen.
  const [r, c] = rotateCell(3, 3, 1, N);
  const [ur, uc] = rotateCell(2, 3, 1, N); // The cell above (3, 3) in the game.
  assert.deepEqual([ur - r, uc - c], [0, 1]); // It is to the right on screen, which is direction 1.
});
