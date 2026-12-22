import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILDINGS, CLEAR_COST, BUILDS_PER_TURN, COLS, MODES, MONTHS, ROWS, SECONDS_PER_MONTH, STAR_GOALS,
  START_MONEY, START_YEAR, act, advanceMonth, canAfford, endTurn, monthsLeft, neighbors, newGame, problemWith,
  residents, result, stats,
} from '../src/game.js';

const ROAD_ROW = ROWS / 2;
const at = (row, col) => row * COLS + col;

// Places buildings directly, ignoring money and turn limits.
function withTiles(state, placed) {
  const tiles = state.tiles.slice();
  for (const [row, col, type, owner = 0] of placed) tiles[at(row, col)] = { type, owner };
  return { ...state, tiles };
}

function must(move) {
  assert.ok(move.ok, move.reason);
  return move.state;
}

test('a new game has one shared road and money for each player', () => {
  assert.deepEqual(newGame('solo').money, [START_MONEY]);
  const duo = newGame('duo');
  assert.deepEqual(duo.money, [START_MONEY, START_MONEY]);
  const roads = duo.tiles.filter(Boolean);
  assert.equal(roads.length, COLS);
  assert.ok(roads.every((tile) => tile.type === 'road' && tile.owner === null));
});

test('neighbors do not wrap around the edges of the map', () => {
  assert.deepEqual(neighbors(at(0, 0)), [at(0, 1), at(1, 0)]);
  assert.deepEqual(neighbors(at(1, COLS - 1)), [at(0, COLS - 1), at(2, COLS - 1), at(1, COLS - 2)]);
});

test('a tool is affordable from its exact cost, for the player whose turn it is', () => {
  const state = newGame('duo');
  const { cost } = BUILDINGS.shop;
  assert.equal(canAfford({ ...state, money: [cost, 0] }, 'shop'), true);
  assert.equal(canAfford({ ...state, money: [cost - 1, 999] }, 'shop'), false);
  assert.equal(canAfford({ ...state, money: [cost - 1, 999], current: 1 }, 'shop'), true);
  assert.equal(canAfford({ ...state, money: [CLEAR_COST - 1, 0] }, 'clear'), false);
});

test('building spends money and a build, and leaves the old state alone', () => {
  const before = newGame('solo');
  const after = must(act(before, 'house', at(ROAD_ROW - 1, 0)));
  assert.equal(after.money[0], START_MONEY - BUILDINGS.house.cost);
  assert.equal(after.buildsLeft, BUILDS_PER_TURN - 1);
  assert.deepEqual(before, newGame('solo'));
});

test('moves that break a rule are refused with a reason', () => {
  const state = newGame('solo');
  assert.match(problemWith(state, 'house', at(0, 0)), /next to a road/);
  assert.match(problemWith(state, 'house', at(ROAD_ROW, 0)), /taken/);
  assert.match(problemWith({ ...state, money: [10] }, 'house', at(ROAD_ROW - 1, 0)), /need \$50/);
  assert.match(problemWith({ ...state, buildsLeft: 0 }, 'house', at(ROAD_ROW - 1, 0)), /No builds left/);
  assert.match(problemWith(state, 'castle', at(ROAD_ROW - 1, 0)), /Pick something/);
});

test('a new road opens up land beside it', () => {
  let state = newGame('solo');
  assert.ok(problemWith(state, 'house', at(ROAD_ROW - 2, 3)));
  state = must(act(state, 'road', at(ROAD_ROW - 1, 3)));
  assert.equal(problemWith(state, 'house', at(ROAD_ROW - 2, 3)), null);
});

test('players can clear their own buildings but not roads or the other city', () => {
  const state = withTiles(newGame('duo'), [[3, 0, 'house', 0], [3, 1, 'house', 1]]);
  assert.equal(must(act(state, 'clear', at(3, 0))).tiles[at(3, 0)], null);
  assert.match(problemWith(state, 'clear', at(3, 1)), /other player/);
  assert.match(problemWith(state, 'clear', at(ROAD_ROW, 0)), /shared/);
});

test('parks and factories change nearby homes, up to a limit, whoever owns them', () => {
  const home = [3, 3, 'house', 0];
  const people = (...others) => residents(withTiles(newGame('duo'), [home, ...others]), at(3, 3));
  assert.equal(people(), 4);
  assert.equal(people([3, 5, 'park', 1]), 6);
  assert.equal(people([3, 6, 'park', 1]), 4);
  assert.equal(people([3, 1, 'park'], [3, 2, 'park'], [2, 3, 'park']), 8);
  assert.equal(people([3, 4, 'factory', 1]), 2);
  assert.equal(people([3, 1, 'factory'], [3, 2, 'factory'], [2, 3, 'factory']), 0);
});

test('people pay tax and fill the better paid jobs first', () => {
  const state = withTiles(newGame('solo'), [[3, 0, 'house'], [3, 8, 'shop'], [3, 9, 'factory']]);
  assert.deepEqual(stats(state, 0), {
    people: 4, jobs: 9, workers: 4, income: 4 * 2 + 3 * 7 + 1 * 5, score: 4 * 10 + 4 * 5,
  });
});

test('ending a turn passes play in 2 player games', () => {
  const next = endTurn({ ...newGame('duo'), buildsLeft: 0 });
  assert.equal(next.current, 1);
  assert.equal(next.year, START_YEAR);
  assert.equal(next.buildsLeft, BUILDS_PER_TURN);
  assert.equal(endTurn(next).year, START_YEAR + 1);
});

for (const [mode, { players, years }] of Object.entries(MODES)) {
  test(`a ${mode} game ends after ${years} years`, () => {
    let state = newGame(mode);
    for (let turn = 1; turn < players * years; turn++) state = endTurn(state);
    assert.equal(state.over, false);
    state = endTurn(state);
    assert.equal(state.over, true);
    assert.equal(state.year, START_YEAR + years - 1);
    assert.match(problemWith(state, 'house', at(ROAD_ROW - 1, 0)), /over/);
    assert.equal(endTurn(state), state);
  });
}

test('the clock starts in January 1900 and a year takes 60 seconds', () => {
  const { year, month } = newGame('solo');
  assert.equal(`${MONTHS[month]} ${year}`, 'January 1900');
  assert.equal(MONTHS.length * SECONDS_PER_MONTH, 60);
});

test('a solo year pays a twelfth each month and loops back to January', () => {
  let state = withTiles({ ...newGame('solo'), buildsLeft: 0 }, [[3, 0, 'house']]);
  for (let month = 1; month < 12; month++) {
    state = advanceMonth(state);
    assert.equal(state.month, month);
    assert.equal(state.money[0], START_MONEY + Math.floor((8 * month) / 12));
    assert.equal(state.buildsLeft, 0);
  }
  state = advanceMonth(state);
  assert.equal(state.year, START_YEAR + 1);
  assert.equal(state.month, 0);
  assert.equal(state.money[0], START_MONEY + 8);
  assert.equal(state.buildsLeft, BUILDS_PER_TURN);
});

test('2 players get 6 months each', () => {
  let state = newGame('duo');
  const turns = [];
  for (let month = 0; month < 12; month++) {
    turns.push(state.current);
    state = advanceMonth(state);
  }
  assert.deepEqual(turns, [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual([state.year, state.month, state.current], [START_YEAR + 1, 0, 0]);
  assert.equal(monthsLeft(state), 6);
});

test('the clock stops in December of the last year', () => {
  for (const [mode, { years }] of Object.entries(MODES)) {
    let state = newGame(mode);
    for (let month = 0; month < years * 12; month++) state = advanceMonth(state);
    assert.deepEqual([state.over, state.year, state.month], [true, START_YEAR + years - 1, 11]);
    assert.equal(advanceMonth(state), state);
  }
});

test('both cities are paid every month, whoever is building', () => {
  const start = withTiles(newGame('duo'), [[3, 0, 'house', 0], [3, 8, 'house', 1], [3, 9, 'shop', 1]]);
  const yearly = [0, 1].map((player) => stats(start, player).income);
  let state = start;
  for (let month = 0; month < 12; month++) state = advanceMonth(state);
  assert.deepEqual(state.money, start.money.map((money, player) => money + yearly[player]));
  assert.deepEqual(state.change, [0, 0]);
});

test('results give stars in solo and a winner or a tie with 2 players', () => {
  assert.equal(result(newGame('solo')).stars, 0);
  const homes = Array.from({ length: 8 }, (_, col) => [3, col, 'house']);
  const town = withTiles(newGame('solo'), homes);
  assert.equal(result(town).scores[0], 320);
  assert.equal(result(town).stars, STAR_GOALS.filter((goal) => goal <= 320).length);

  assert.equal(result(newGame('duo')).winner, null);
  assert.equal(result(withTiles(newGame('duo'), [[3, 0, 'house', 1]])).winner, 1);
});
