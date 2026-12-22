import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLS, ROWS, act, newGame, stats } from '../src/game.js';
import { commutes, route, sightsNear } from '../src/streets.js';

const ROAD_ROW = ROWS / 2;
const at = (row, col) => row * COLS + col;

function city(mode, placed) {
  const state = newGame(mode);
  for (const [row, col, type, owner = 0] of placed) {
    state.tiles[at(row, col)] = { type, owner: type === 'road' ? null : owner };
  }
  return state;
}

test('everyone with a job has a home and a workplace in their own city', () => {
  const state = city('duo', [
    [ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'house'], [ROAD_ROW + 1, 0, 'shop'], [ROAD_ROW + 1, 1, 'factory'], [ROAD_ROW - 1, 2, 'bank'],
    [ROAD_ROW - 1, 9, 'apartment', 1], [ROAD_ROW + 1, 9, 'factory', 1], [ROAD_ROW + 1, 8, 'school', 1],
  ]);
  const all = commutes(state);
  for (const player of [0, 1]) {
    const own = all.filter(({ home }) => state.tiles[home].owner === player);
    assert.equal(own.length, stats(state, player).workers);
    assert.ok(own.every(({ work }) => state.tiles[work].owner === player));
  }
  const keys = all.map(({ home, work, nth }) => `${home}-${work}-${nth}`);
  assert.equal(new Set(keys).size, keys.length);
});

test('jobs go to whoever lives closest', () => {
  const state = city('solo', [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 8, 'house'], [ROAD_ROW - 1, 9, 'shop']]);
  assert.deepEqual(commutes(state).map(({ home }) => home), Array(3).fill(at(ROAD_ROW - 1, 8)));
});

test('nobody commutes to a building that is not finished', () => {
  const state = city('solo', [[ROAD_ROW - 1, 0, 'house']]);
  state.money = [500];
  const move = act(state, 'shop', at(ROAD_ROW - 1, 1));
  assert.ok(move.ok);
  assert.deepEqual(commutes(move.state), []);
});

test('people walk on sidewalks and only cross at the marked steps', () => {
  const state = city('solo', [[ROAD_ROW - 1, 1, 'house'], [ROAD_ROW + 1, 8, 'shop'], [ROAD_ROW - 1, 4, 'road'], [ROAD_ROW - 2, 4, 'road'], [ROAD_ROW - 2, 3, 'shop']]);
  for (const to of [at(ROAD_ROW + 1, 8), at(ROAD_ROW - 2, 3)]) {
    const { points, roads } = route(state, at(ROAD_ROW - 1, 1), to);
    assert.ok(roads.every((index) => state.tiles[index].type === 'road'));
    points.slice(1).forEach((point, i) => {
      // Every step goes straight along one side.
      const [dc, dr] = [Math.abs(point.col - points[i].col), Math.abs(point.row - points[i].row)];
      assert.ok(Math.min(dc, dr) < 1e-9, `diagonal step to ${point.col}, ${point.row}`);
      // Any step over the middle of the main road is marked.
      const middle = ROAD_ROW + 0.5;
      if ((point.row - middle) * (points[i].row - middle) < 0) assert.ok(point.crosses);
    });
  }
});

test('buildings on the same side of the road need no crossing', () => {
  const state = city('solo', [[ROAD_ROW - 1, 1, 'house'], [ROAD_ROW - 1, 5, 'shop']]);
  const { points } = route(state, at(ROAD_ROW - 1, 1), at(ROAD_ROW - 1, 5));
  assert.ok(points.slice(1, -1).every(({ row }) => row < ROAD_ROW + 0.5));
});

test('there is no route without a road', () => {
  const state = city('solo', [[0, 0, 'house'], [ROAD_ROW - 1, 5, 'shop']]);
  assert.equal(route(state, at(0, 0), at(ROAD_ROW - 1, 5)), null);
});

test('people can stop at nearby sights only, whoever owns them', () => {
  const placed = [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'shop'], [ROAD_ROW + 1, 1, 'park', 1], [ROAD_ROW + 1, 0, 'windmill']];
  const state = city('duo', placed);
  assert.deepEqual(sightsNear(state, at(ROAD_ROW - 1, 1), at(ROAD_ROW - 1, 0)), [at(ROAD_ROW + 1, 0), at(ROAD_ROW + 1, 1)]);
  assert.deepEqual(sightsNear(city('duo', [...placed.slice(0, 2), [ROAD_ROW - 1, 9, 'park']]), at(ROAD_ROW - 1, 1), at(ROAD_ROW - 1, 0)), []);
  // Someone who works at the windmill has seen enough of it.
  assert.deepEqual(sightsNear(state, at(ROAD_ROW + 1, 0), at(ROAD_ROW - 1, 0)), [at(ROAD_ROW + 1, 1)]);
});

test('people keep working in a building while it levels up, and admire upgraded sights', () => {
  const state = city('solo', [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'windmill'], [ROAD_ROW - 1, 2, 'shop']]);
  state.money = [500];
  const { state: leveling } = act(state, 'levelup', at(ROAD_ROW - 1, 1));
  assert.ok(commutes(leveling).some(({ work }) => work === at(ROAD_ROW - 1, 1)));
  assert.deepEqual(sightsNear(leveling, at(ROAD_ROW - 1, 2), at(ROAD_ROW - 1, 0)), [at(ROAD_ROW - 1, 1)]);
  assert.deepEqual(sightsNear(city('solo', [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'megaturbine'], [ROAD_ROW - 1, 2, 'shop']]), at(ROAD_ROW - 1, 2), at(ROAD_ROW - 1, 0)), [at(ROAD_ROW - 1, 1)]);
});

test('nobody stops at a park that has withered', () => {
  const state = city('solo', [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'park'], [ROAD_ROW - 1, 2, 'shop']]);
  assert.deepEqual(sightsNear(state, at(ROAD_ROW - 1, 2), at(ROAD_ROW - 1, 0)), [at(ROAD_ROW - 1, 1)]);
  state.tiles[at(ROAD_ROW - 1, 1)].withers = -100;
  assert.deepEqual(sightsNear(state, at(ROAD_ROW - 1, 2), at(ROAD_ROW - 1, 0)), []);
});
