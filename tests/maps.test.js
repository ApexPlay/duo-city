// Checks the three named maps, and that random maps stay as they always were.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  COLS, LAND, MAP_SEEDS, PATCH_DISTANCE, PATCH_SPACING, RIVER_COL, ROWS, act, isRiverside, isWater, milestones, neighbors, newGame, problemWith,
} from '../src/game.js';
import { waterIso, waterPicture } from '../src/art.js';
import { newScoreLog } from '../src/chart.js';
import { LAYOUTS, MAIN_ROAD, firstRoads } from '../src/maps.js';
import { pack, unpack } from '../src/save.js';

const at = (row, col) => row * COLS + col;
const col = (index) => index % COLS;
const row = (index) => Math.floor(index / COLS);
const steps = (a, b) => Math.abs(col(a) - col(b)) + Math.abs(row(a) - row(b));
const named = MAP_SEEDS.filter(({ seed }) => seed !== null);
const open = ({ id, seed }, mode = 'solo') => newGame(mode, seed, { map: id });
const list = (state, name) => state[name].flatMap((value, index) => (value ? [index] : []));

test('random maps are exactly as they were before the named maps got their own shape', () => {
  const before = {
    0: '14ff555784fe4f26',
    7: '7e0b70160b4e26bf',
    777: '3fc8deb7cfed7807',
    1900: 'dab8f3270c696c12',
    2026: '553ecc801420969c',
    123456789: '0ce9959178ee1536',
  };
  for (const [seed, hash] of Object.entries(before)) {
    const { tiles, land, mountains, plants, map } = newGame('duo', Number(seed));
    assert.equal(map, null);
    assert.equal(createHash('sha256').update(JSON.stringify([tiles, land, mountains, plants])).digest('hex').slice(0, 16), hash, `seed ${seed}`);
  }
});

test('every named map has a layout, is repeatable, and is the same for 1 and 2 players', () => {
  assert.deepEqual(named.map(({ id }) => id).sort(), Object.keys(LAYOUTS).sort());
  for (const map of named) {
    assert.deepEqual(open(map), open(map));
    for (const part of ['tiles', 'land', 'mountains', 'plants']) assert.deepEqual(open(map)[part], open(map, 'duo')[part]);
  }
});

test('named maps are fair: the same resources, and some of each in reach from the start on both banks', () => {
  for (const map of named) {
    const state = open(map);
    const patches = list(state, 'land');
    const cost = new Map(firstRoads(map.id).map((index) => [index, 0])); // Roads to lay before a road reaches each tile.
    for (const [index, roads] of cost) {
      for (const n of neighbors(index)) if (!cost.has(n) && !state.land[n] && !state.mountains[n]) cost.set(n, roads + 1);
    }
    const reach = (index) => Math.min(...neighbors(index).map((n) => cost.get(n) ?? Infinity));
    for (const [kind, { count }] of Object.entries(LAND)) {
      const mine = patches.filter((index) => state.land[index] === kind);
      assert.equal(mine.length, count, `${map.id} ${kind}`);
      assert.ok(mine.some((index) => Math.abs(col(index) - RIVER_COL) <= 14 && reach(index) <= 9), `${map.id} ${kind} near the start`);
    }
    for (const index of patches) {
      assert.ok(reach(index) < Infinity, `${map.id}, tile ${index} can be reached`);
      assert.ok(firstRoads(map.id).every((road) => steps(road, index) >= PATCH_DISTANCE), `${map.id}, tile ${index}`);
      assert.ok(patches.every((other) => other === index || steps(other, index) >= PATCH_SPACING), `${map.id}, tile ${index}`);
    }
    const near = patches.filter((index) => Math.abs(col(index) - RIVER_COL) <= 14 && reach(index) <= 12);
    for (const side of [-1, 1]) assert.ok(near.filter((index) => Math.sign(col(index) - RIVER_COL) === side).length >= 3, `${map.id} side ${side}`);
  }
});

test('named maps never put two things on one tile, and have room to build by the bridge', () => {
  for (const map of named) {
    const state = open(map);
    const water = state.tiles.map((_, index) => isWater(index, map.id));
    for (let i = 0; i < COLS * ROWS; i++) {
      const things = [state.land[i], state.mountains[i], state.plants[i], water[i], state.tiles[i]].filter(Boolean).length;
      assert.ok(things <= 1 || (things === 2 && i === at(MAIN_ROAD, RIVER_COL)), `${map.id}, tile ${i}`);
    }
    for (const side of [-1, 1]) {
      const spots = state.tiles.filter((_, i) => Math.sign(col(i) - RIVER_COL) === side && steps(i, at(MAIN_ROAD, RIVER_COL)) <= 10 && !problemWith(state, 'house', i));
      assert.ok(spots.length >= 14, `${map.id} side ${side}: ${spots.length}`);
    }
  }
});

test('every river is one line from top to bottom that crosses the main road once, at the bridge', () => {
  for (const map of [null, ...named.map(({ id }) => id)]) {
    const water = Array.from({ length: COLS * ROWS }, (_, i) => i).filter((i) => isWater(i, map));
    assert.deepEqual(water.filter((i) => row(i) === MAIN_ROAD), [at(MAIN_ROAD, RIVER_COL)]);
    for (const i of water) {
      const edge = row(i) === 0 || row(i) === ROWS - 1 ? 1 : 0;
      assert.equal(neighbors(i).filter((n) => isWater(n, map)).length + edge, 2, `${map}, tile ${i}`);
    }
    for (const r of [MAIN_ROAD - 1, MAIN_ROAD + 1]) assert.ok(isWater(at(r, RIVER_COL), map), 'straight at the bridge');
  }
});

test('each named map looks like its name', () => {
  const [valley, creek, crossing] = ['valley', 'creek', 'crossing'].map((id) => open(named.find((map) => map.id === id)));
  // Two ridges in sight of the start, one on each side of the road, with an open valley between them.
  const near = list(valley, 'mountains').filter((i) => Math.abs(col(i) - RIVER_COL) <= 12);
  assert.ok(near.filter((i) => row(i) < MAIN_ROAD).length >= 10 && near.filter((i) => row(i) > MAIN_ROAD).length >= 10);
  assert.ok(near.every((i) => Math.abs(row(i) - MAIN_ROAD) >= 4 && Math.abs(row(i) - MAIN_ROAD) <= 9));
  // A creek that wanders, in a forest.
  const cols = list(creek, 'tiles').length && creek.tiles.flatMap((_, i) => (isWater(i, 'creek') ? [col(i)] : []));
  assert.ok(Math.max(...cols) - Math.min(...cols) >= 8);
  const woods = (state) => state.plants.filter((plant) => plant && plant.kind !== 'flowers').length;
  assert.ok(woods(creek) > 550 && woods(valley) < 400 && woods(crossing) < 400);
  // Two roads that meet next to the bridge, with open ground around them.
  const { crossCol } = LAYOUTS.crossing;
  assert.ok(RIVER_COL - crossCol <= 4);
  assert.ok(crossing.tiles.every((tile, i) => Boolean(tile) === (row(i) === MAIN_ROAD || col(i) === crossCol)));
  for (const name of ['mountains', 'land']) assert.ok(list(crossing, name).every((i) => steps(i, at(MAIN_ROAD, crossCol)) > 9));
});

test('the rules follow the water of the map that is played', () => {
  const state = { ...open(named.find(({ id }) => id === 'creek')), allUnlocked: true, money: [9999] };
  const wet = state.tiles.findIndex((_, i) => isWater(i, 'creek') && col(i) !== RIVER_COL && row(i) > 0);
  const roadBeside = neighbors(wet).find((n) => !isWater(n, 'creek'));
  const ready = { ...state, tiles: state.tiles.with(roadBeside, { type: 'road', owner: null }) };
  assert.match(problemWith(ready, 'house', wet), /bridge/);
  assert.ok(isRiverside(roadBeside, 'creek'));
  const bridged = act(ready, 'road', wet);
  assert.ok(bridged.ok);
  assert.ok(!milestones(state, 0).some(({ id }) => id === 'bridge'), 'the first bridge is not news');
  assert.ok(milestones(bridged.state, 0).some(({ id }) => id === 'bridge'));
});

test('a saved game keeps its map, and an older save without one has the straight river', () => {
  for (const map of [...named, { id: null, seed: 3 }]) {
    const state = open(map);
    const text = pack({ state, monthMs: 0, scores: newScoreLog(1), seen: [], eventYear: null });
    assert.deepEqual(unpack(text).state, state);
    const old = JSON.parse(text);
    delete old.state.map;
    assert.equal(unpack(JSON.stringify(old)).state.map, null);
    old.state.map = 'atlantis';
    assert.equal(unpack(JSON.stringify(old)), null);
  }
});

test('water is drawn for each way it can run', () => {
  const ways = [[1, 0, 1, 0], [0, 1, 0, 1], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1], [1, 0, 0, 1]].map((way) => way.map(Boolean));
  for (const draw of [waterPicture, waterIso]) {
    assert.equal(new Set(ways.map((way) => draw(5, way, true))).size, ways.length);
    for (const way of ways) assert.ok(!/NaN|undefined/.test(draw(5, way, true)));
    assert.equal(draw(5), draw(5, ways[0]));
  }
});

test('the drawing and the walkers always say which map they mean', () => {
  for (const file of ['main.js', 'streets.js']) {
    const code = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
    const calls = code.match(/isWater\([^)]*\)/g);
    assert.ok(calls.length && calls.every((call) => call.endsWith(', state.map)')), `${file}: ${calls}`);
  }
});
