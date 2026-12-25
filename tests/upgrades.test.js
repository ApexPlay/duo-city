import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILDINGS, COLS, ROWS, UPGRADES, WITHER_MONTHS,
  act, advanceMonth, buildsPerTurn, buyUpgrade, currentEvent, endTurn, homeSize, keepPlaying, milestones, newGame,
  priceOf, stats, stepsOf, upgradeProblem, wither,
} from '../src/game.js';
import { buildPreview } from '../src/help.js';
import { pack, unpack } from '../src/save.js';

const ROW = ROWS / 2;
const at = (row, col) => row * COLS + col;

function town(placed, state = newGame('duo')) {
  const tiles = state.tiles.slice();
  for (const [row, col, type, owner = 0] of placed) tiles[at(row, col)] = { type, owner };
  return { ...state, tiles, money: state.money.map(() => 9999) };
}
const must = (move) => { assert.ok(move.ok, move.reason); return move.state; };
const own = (state, ...ids) => ids.reduce((s, id) => must(buyUpgrade(s, id)), state);

test('each upgrade helps only the city that bought it', () => {
  const placed = [[ROW - 1, 0, 'house', 0], [ROW - 1, 30, 'house', 1], [ROW - 1, 10, 'apartment', 0], [ROW - 1, 50, 'apartment', 1]];
  const base = town(placed);
  const gardens = own(base, 'gardens');
  assert.equal(homeSize(gardens, at(ROW - 1, 0)), 5);
  assert.equal(homeSize(gardens, at(ROW - 1, 30)), 4);
  assert.equal(homeSize(gardens, at(ROW - 1, 10)), 8);
  const roof = own(base, 'rooftop');
  assert.equal(homeSize(roof, at(ROW - 1, 10)), 10);
  assert.equal(homeSize(roof, at(ROW - 1, 50)), 8);
});

test('Busy Shops and Big Shifts add jobs to their owner only', () => {
  const base = town([[ROW - 1, 0, 'house', 0], [ROW - 1, 1, 'house', 0], [ROW - 1, 2, 'house', 0], [ROW - 1, 6, 'shop', 0],
    [ROW - 1, 20, 'factory', 0], [ROW - 1, 30, 'shop', 1], [ROW - 1, 40, 'factory', 1], [ROW - 1, 45, 'market', 0]]);
  const jobs = (state, player) => stats(state, player).jobs;
  assert.equal(jobs(own(base, 'busy'), 0), jobs(base, 0) + 4); // A shop and a market.
  assert.equal(jobs(own(base, 'busy'), 1), jobs(base, 1));
  assert.equal(jobs(own(base, 'shifts'), 0), jobs(base, 0) + 3);
  assert.equal(jobs(own(base, 'shifts'), 1), jobs(base, 1));
});

test('Clean Factories take 1 person, the other city\'s still take 2', () => {
  const base = town([[ROW - 1, 0, 'house', 0], [ROW - 1, 1, 'factory', 0], [ROW - 1, 20, 'house', 0], [ROW - 1, 21, 'factory', 1]]);
  const clean = own(base, 'clean');
  assert.equal(homeSize(base, at(ROW - 1, 0)), 2);
  assert.equal(homeSize(clean, at(ROW - 1, 0)), 3);
  assert.equal(homeSize(clean, at(ROW - 1, 20)), 2);
});

test('a fork closes the other half for that city only, and undo is the earlier state', () => {
  const base = town([]);
  const state = own(base, 'gardens');
  assert.match(upgradeProblem(state, 'busy'), /closed/);
  assert.match(upgradeProblem(state, 'gardens'), /already/);
  assert.equal(upgradeProblem({ ...state, current: 1 }, 'busy'), null);
  assert.equal(upgradeProblem(base, 'busy'), null);
});

test('upgrades wait for their city level', () => {
  const state = { ...town([]), allUnlocked: false };
  assert.equal(upgradeProblem(state, 'paving'), null);
  for (const [id, { level, endless }] of Object.entries(UPGRADES)) {
    if (level === 1 || endless) continue;
    assert.match(upgradeProblem(state, id), new RegExp(`city level ${level}`));
    assert.equal(upgradeProblem({ ...state, levels: [level, 1] }, id), null);
  }
});

test('Night Crew gives a 4th build at double price, and only the 4th', () => {
  let state = own(town([]), 'night');
  assert.equal(buildsPerTurn(state), 4);
  assert.equal(state.buildsLeft, 4);
  for (let col = 0; col < 3; col++) {
    assert.equal(priceOf(state, 'house'), BUILDINGS.house.cost);
    state = must(act(state, 'house', at(ROW - 1, col)));
  }
  assert.equal(priceOf(state, 'house'), BUILDINGS.house.cost * 2);
  assert.equal(priceOf(state, 'road'), BUILDINGS.road.cost);
  assert.match(buildPreview(state, 'house', at(ROW - 1, 3)).title, /\$100/);
  const after = must(act(state, 'house', at(ROW - 1, 3)));
  assert.equal(after.money[0], state.money[0] - 100);
  assert.equal(after.buildsLeft, 0);
  const next = endTurn(after);
  assert.equal(next.buildsLeft, 3);
  assert.equal(endTurn(next).buildsLeft, 4);
});

test('the Builders\' Guild is for endless games, in three steps', () => {
  assert.match(upgradeProblem(town([]), 'guild'), /no last year/);
  let state = town([], newGame('solo', null, { endless: true }));
  state = { ...state, money: [7000] };
  state = own(state, 'guild', 'guild', 'guild');
  assert.equal(state.money[0], 0);
  assert.equal(stepsOf(state, 0, 'guild'), 3);
  assert.equal(state.buildsLeft, 6);
  assert.equal(buildsPerTurn(state), 6);
  assert.match(upgradeProblem(state, 'guild'), /already/);
  assert.deepEqual(unpack(pack({ state, monthMs: 0, scores: null, seen: [], eventYear: null })).state.upgrades, state.upgrades);
  assert.equal(keepPlaying({ ...state, over: true }).buildsLeft, 6);
});

test('a Grand Park gives 3 people, and still withers and recovers', () => {
  const base = town([[ROW - 1, 0, 'house'], [ROW - 1, 1, 'park']]);
  let state = must(act(base, 'levelup', at(ROW - 1, 1)));
  assert.equal(homeSize(state, at(ROW - 1, 0)), 6); // The old park works meanwhile.
  for (let month = 0; month < BUILDINGS.grandpark.months; month++) state = advanceMonth(state);
  assert.equal(homeSize(state, at(ROW - 1, 0)), 7);
  state = must(act({ ...state, current: 0, buildsLeft: 3 }, 'factory', at(ROW - 1, 2)));
  for (let month = 0; month <= WITHER_MONTHS; month++) state = advanceMonth(state);
  assert.equal(wither(state, at(ROW - 1, 1)), 1);
  assert.equal(homeSize(state, at(ROW - 1, 0)), 2);
  state = must(act({ ...state, current: 0, buildsLeft: 3, money: [999, 999] }, 'clear', at(ROW - 1, 2)));
  assert.equal(homeSize(state, at(ROW - 1, 0)), 7);
});

test('levelling up a withering park does not heal it', () => {
  let state = town([[ROW - 1, 0, 'factory']]);
  state = must(act(state, 'park', at(ROW - 1, 1)));
  for (let month = 0; month < 6; month++) state = advanceMonth(state);
  const before = wither(state, at(ROW - 1, 1));
  state = must(act({ ...state, current: 0, buildsLeft: 3 }, 'levelup', at(ROW - 1, 1)));
  assert.equal(wither(state, at(ROW - 1, 1)), before);
});

test('a Market keeps the festival bonus', () => {
  const state = { ...town([[ROW - 1, 0, 'market']]), year: 1901 };
  assert.equal(currentEvent(state).target, 'shop');
  assert.ok(stats(state, 0).income >= currentEvent(state).bonus);
});

test('the preview of a shop matches the result', () => {
  const state = own(town([[ROW - 1, 0, 'house'], [ROW - 1, 1, 'house']]), 'busy');
  assert.ok(buildPreview(state, 'shop', at(ROW - 1, 5)).lines.some((line) => line.startsWith('5 jobs')));
});

test('a new level is in the news, one line for each, and not when all is unlocked', () => {
  const state = { ...newGame('solo', 5), levels: [3] };
  const news = milestones(state, 0).filter(({ id }) => id.startsWith('citylevel'));
  assert.deepEqual(news.map(({ id }) => id), ['citylevel2', 'citylevel3']);
  assert.match(news[1].text, /^Level 3! New: .*Level Up\.$/);
  assert.equal(milestones(town([]), 0).length, 0);
});

