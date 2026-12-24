import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILDS_PER_TURN, COLS, ENDLESS_GOALS, MODES, ROWS, START_YEAR,
  act, advanceMonth, endTurn, finishGame, isBuilt, keepPlaying, milestones, newGame, problemWith, result,
} from '../src/game.js';
import { commutes, MAX_WALKS } from '../src/streets.js';
import { pack, unpack, SAVE_VERSION } from '../src/save.js';
import { addScore, chartSeries, CHART_POINTS, newScoreLog } from '../src/chart.js';

const ROAD_ROW = ROWS / 2;
const at = (row, col) => row * COLS + col;
const turns = (state, count) => {
  for (let i = 0; i < count; i++) state = endTurn(state);
  return state;
};

for (const [mode, { players, years }] of Object.entries(MODES)) {
  test(`a timed ${mode} game ends after ${years} years, and an endless one carries on`, () => {
    assert.equal(turns(newGame(mode), players * years).over, true);
    const endless = turns(newGame(mode, null, { endless: true }), players * (years + 30));
    assert.equal(endless.over, false);
    assert.equal(endless.year, START_YEAR + years + 30);
  });
}

test('keeping on playing keeps money and levels, finishes buildings and starts Blue in January', () => {
  let state = turns(newGame('duo'), 2 * MODES.duo.years - 1);
  state = act(state, 'house', at(ROAD_ROW - 1, 0)).state;
  assert.equal(keepPlaying(state), state);
  const over = endTurn({ ...state, levels: [3, 2] });
  assert.equal(over.over, true);
  const next = keepPlaying(over);
  assert.deepEqual([next.over, next.endless, next.year, next.month, next.current, next.buildsLeft],
    [false, true, over.year + 1, 0, 0, BUILDS_PER_TURN]);
  assert.deepEqual(next.money, over.money);
  assert.deepEqual(next.levels, [3, 2]);
  assert.deepEqual(next.record, { winner: result(over).winner });
  const house = next.tiles[at(ROAD_ROW - 1, 0)];
  assert.equal(house.ready, undefined);
  assert.ok(isBuilt(next, house));
});

test('a solo game keeps its stars', () => {
  const over = turns(newGame('solo'), MODES.solo.years);
  assert.deepEqual(keepPlaying(over).record, { stars: 0 });
});

test('Finish game gives both cities the same number of turns', () => {
  const start = newGame('duo', null, { endless: true });
  for (const pressedOn of [0, 1]) {
    let state = finishGame(turns(start, 40 + pressedOn));
    let count = 40 + pressedOn;
    while (!state.over) {
      state = endTurn(state);
      count++;
    }
    assert.equal(count, 42);
  }
  // Also by the clock.
  let state = finishGame(start);
  for (let month = 0; month < 12; month++) state = advanceMonth(state);
  assert.deepEqual([state.over, state.year], [true, START_YEAR]);
  assert.equal(keepPlaying(state).finishing, false);
  const timed = newGame('duo');
  assert.equal(finishGame(timed), timed);
});

test('a lone endless city has bigger goals', () => {
  const state = newGame('solo', null, { endless: true });
  const tiles = state.tiles.slice();
  for (let col = 0; col < 30; col++) tiles[at(ROAD_ROW - 1, col)] = { type: 'apartment', owner: 0 };
  const ids = (game) => milestones({ ...game, tiles }, 0).map(({ id }) => id);
  assert.ok(ids(state).includes(`pop${ENDLESS_GOALS[1]}`));
  assert.ok(!ids(state).includes(`pop${ENDLESS_GOALS[2]}`));
  assert.ok(!ids(newGame('solo')).includes(`pop${ENDLESS_GOALS[0]}`));
});

test('a saved game comes back the same', () => {
  let state = newGame('duo', 7, { endless: true });
  state = act(state, 'road', at(ROAD_ROW - 1, 0)).state ?? state;
  const game = { state, monthMs: 1200, scores: addScore(newScoreLog(2), [10, 20]), seen: ['0:pop10'], eventYear: 1901 };
  assert.deepEqual(unpack(pack(game)), game);
});

test('broken and old saves are ignored', () => {
  const good = JSON.parse(pack({ state: newGame('solo', 3), monthMs: 0, scores: newScoreLog(1), seen: [], eventYear: null }));
  const spoiled = [
    { ...good, version: SAVE_VERSION - 1 },
    { ...good, state: { ...good.state, mode: 'trio' } },
    { ...good, state: { ...good.state, money: [] } },
    { ...good, state: { ...good.state, tiles: [[0, { type: 'castle' }]] } },
    { ...good, state: { ...good.state, land: [[-1, 'coal']] } },
  ];
  for (const text of [null, '', 'nonsense', '{}', '[1]', ...spoiled.map((save) => JSON.stringify(save))]) {
    assert.equal(unpack(text), null, String(text).slice(0, 60));
  }
  assert.ok(unpack(JSON.stringify(good)));
});

test('a huge city only works out so many walks, shared by both players', () => {
  const state = newGame('duo');
  const tiles = state.tiles.slice();
  for (const [player, first] of [[0, 0], [1, 32]]) {
    for (let col = first; col < first + 30; col++) {
      tiles[at(ROAD_ROW - 1, col)] = { type: 'apartment', owner: player };
      tiles[at(ROAD_ROW + 1, col)] = { type: 'factory', owner: player };
    }
  }
  const walks = commutes({ ...state, tiles });
  assert.equal(walks.length, MAX_WALKS);
  assert.equal(walks.filter(({ work }) => work % COLS < 32).length, MAX_WALKS / 2);
});

test('the chart keeps about 60 evenly spread points, ending at the score now', () => {
  let log = newScoreLog(1);
  for (let turn = 1; turn <= 1001; turn++) log = addScore(log, [turn]);
  const [points] = log.series;
  assert.ok(points.length <= CHART_POINTS && points.length >= CHART_POINTS / 2);
  points.forEach((score, i) => assert.equal(score, i * log.every));
  assert.equal(chartSeries(log, [1001])[0].at(-1), 1001);
});

for (const endless of [false, true]) {
  test(`roads cost money but use no build in ${endless ? 'an endless' : 'a timed'} game`, () => {
    for (const mode of Object.keys(MODES)) {
      const start = newGame(mode, null, { endless });
      const road = act(start, 'road', at(ROAD_ROW - 1, 5));
      assert.equal(road.state.buildsLeft, BUILDS_PER_TURN);
      assert.ok(road.state.money[0] < start.money[0]);
      const spent = { ...start, buildsLeft: 0 };
      const more = act(spent, 'road', at(ROAD_ROW - 1, 5));
      assert.ok(more.ok, more.reason);
      assert.equal(more.state.buildsLeft, 0);
      assert.match(problemWith(spent, 'house', at(ROAD_ROW - 1, 0)), /No builds left/);
      assert.match(problemWith({ ...spent, money: spent.money.map(() => 0) }, 'road', at(ROAD_ROW - 1, 5)), /need \$/);
    }
  });
}
