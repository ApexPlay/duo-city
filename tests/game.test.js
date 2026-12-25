import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILDINGS, BUILDS_PER_TURN, CLEAR_COST, COLS, GRIND_PAY, LAND, LEVEL_UP_COST, MAP_SEEDS, MODES, MONTHS, MOUNTAINS, NEXT_LEVEL, ORES, ORE_ODDS, PATCH_DISTANCE, PATCH_SPACING, RIVER_COL, ROWS, SECONDS_PER_MONTH, STAR_GOALS, SUPPLY_BONUS, UPGRADES,
  START_MONEY, START_YEAR, UPGRADE_COST, act, advanceMonth, buyUpgrade, canAfford, costOf, currentEvent, demand, incomeBreakdown, endTurn, grinding, homeSize, isBuilt, isWater, makeLand, makeMountains, landTip, nextFactorySupplied,
  CITY_LEVELS, PLANTS, WITHER_MONTHS, cityLevel, lockedReason, moneyShort, refreshLevels, harmsGreenery, makePlants, milestones, statusTip, monthsLeft, neighbors, newGame, plantAt, problemWith, progress, reach, residents, result, stats, supply, upgradeHouse, whenFinished, wither, working,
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
  const state = withTiles(newGame('duo'), [[ROAD_ROW - 1, 0, 'house', 0], [ROAD_ROW - 1, 1, 'house', 1]]);
  assert.equal(must(act(state, 'clear', at(ROAD_ROW - 1, 0))).tiles[at(ROAD_ROW - 1, 0)], null);
  assert.match(problemWith(state, 'clear', at(ROAD_ROW - 1, 1)), /other player/);
  assert.match(problemWith(state, 'clear', at(ROAD_ROW, 0)), /shared/);
});

test('parks and factories change nearby homes, up to a limit, whoever owns them', () => {
  const home = [ROAD_ROW - 1, 3, 'house', 0];
  const people = (...others) => residents(withTiles(newGame('duo'), [home, ...others]), at(ROAD_ROW - 1, 3));
  assert.equal(people(), 4);
  assert.equal(people([ROAD_ROW - 1, 5, 'park', 1]), 6);
  assert.equal(people([ROAD_ROW - 1, 6, 'park', 1]), 4);
  assert.equal(people([ROAD_ROW - 1, 1, 'park'], [ROAD_ROW - 1, 2, 'park'], [ROAD_ROW - 2, 3, 'park']), 8);
  assert.equal(people([ROAD_ROW - 1, 4, 'factory', 1]), 2);
  assert.equal(people([ROAD_ROW - 1, 1, 'factory'], [ROAD_ROW - 1, 2, 'factory'], [ROAD_ROW - 2, 3, 'factory']), 0);
});

test('an apartment houses more people than a house, but costs more and takes longer', () => {
  const { house, apartment } = BUILDINGS;
  assert.ok(apartment.people > house.people);
  assert.ok(apartment.cost > house.cost);
  assert.ok(apartment.months > house.months);

  const home = [ROAD_ROW - 1, 3, 'apartment', 0];
  const people = (...others) => residents(withTiles(newGame('duo'), [home, ...others]), at(ROAD_ROW - 1, 3));
  assert.equal(people(), 8);
  assert.equal(people([ROAD_ROW - 1, 5, 'park', 1]), 10);
  assert.equal(people([ROAD_ROW - 1, 4, 'factory', 1]), 6);
  assert.equal(stats(withTiles(newGame('duo'), [home]), 0).people, 8);
});

test('people pay tax and fill the better paid jobs first', () => {
  const state = withTiles(newGame('solo'), [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 8, 'shop'], [ROAD_ROW - 1, 9, 'factory']]);
  assert.deepEqual(stats(state, 0), {
    people: 4, jobs: 9, workers: 4, income: 4 * 2 + 3 * 7 + 1 * 5, score: 4 * 10 + 4 * 5,
  });
});

test('schools add jobs and boost nearby homes up to a limit', () => {
  const home = [ROAD_ROW - 1, 3, 'house', 0];
  assert.equal(residents(withTiles(newGame('duo'), [home, [ROAD_ROW - 1, 5, 'school', 1]]), at(ROAD_ROW - 1, 3)), 5);
  assert.equal(
    residents(withTiles(newGame('duo'), [home, [ROAD_ROW - 1, 1, 'school'], [ROAD_ROW - 1, 2, 'school'], [ROAD_ROW - 2, 3, 'school']]), at(ROAD_ROW - 1, 3)),
    6,
  );
  // Park (+2) + School (+1) stack cleanly.
  assert.equal(
    residents(withTiles(newGame('duo'), [home, [ROAD_ROW - 1, 4, 'park'], [ROAD_ROW - 1, 5, 'school']]), at(ROAD_ROW - 1, 3)),
    7,
  );
  const s = withTiles(newGame('solo'), [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'house'], [ROAD_ROW - 1, 2, 'house'], [ROAD_ROW - 1, 8, 'shop'], [ROAD_ROW - 1, 9, 'factory'], [ROAD_ROW - 2, 9, 'school']]);
  // 3 houses (12 people) fill 3 shop ($7) + 6 factory ($5) + 2 school ($4) = 11 jobs.
  assert.deepEqual(stats(s, 0), {
    people: 12, jobs: 11, workers: 11, income: 12 * 2 + 3 * 7 + 6 * 5 + 2 * 4, score: 12 * 10 + 11 * 5,
  });
});

test('a bank costs $250, has 4 jobs that pay $5, and leaves nearby homes alone', () => {
  assert.equal(BUILDINGS.bank.cost, 250);
  const home = [ROAD_ROW - 1, 3, 'house'];
  const without = withTiles(newGame('duo'), [home]);
  const withBank = withTiles(newGame('duo'), [home, [ROAD_ROW - 1, 4, 'bank']]);
  assert.equal(residents(withBank, at(ROAD_ROW - 1, 3)), residents(without, at(ROAD_ROW - 1, 3)));
  assert.equal(stats(withBank, 0).jobs, 4);
  assert.equal(stats(withBank, 0).income, stats(without, 0).income + 4 * 5);
});

test('demand meter reflects jobs vs people balance', () => {
  const fresh = demand(newGame('solo'), 0);
  assert.ok(fresh.homes > fresh.shops && fresh.homes > fresh.factories);

  const jobHeavy = withTiles(newGame('solo'), [[ROAD_ROW - 1, 0, 'factory'], [ROAD_ROW - 1, 1, 'shop']]);
  const d1 = demand(jobHeavy, 0);
  assert.ok(d1.homes > d1.shops);

  const peopleHeavy = withTiles(newGame('solo'), [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'house'], [ROAD_ROW - 1, 2, 'house']]);
  const d2 = demand(peopleHeavy, 0);
  assert.ok(d2.shops > d2.homes && d2.factories > d2.homes);

  // A factory that is still being built already lowers the demand for more.
  const started = must(act(newGame('solo'), 'factory', at(ROAD_ROW - 1, 0)));
  assert.ok(demand(started, 0).factories < fresh.factories);
});

test('river tiles allow only roads (bridges), not buildings', () => {
  const state = newGame('solo');
  assert.equal(isWater(at(ROAD_ROW - 1, RIVER_COL)), true);
  assert.equal(isWater(at(ROAD_ROW - 1, 0)), false);
  assert.match(problemWith(state, 'house', at(ROAD_ROW - 1, RIVER_COL)), /bridge/);
  assert.equal(problemWith(state, 'road', at(ROAD_ROW - 1, RIVER_COL)), null);
});

test('windmills provide clean power jobs and boost nearby homes', () => {
  const s = withTiles(newGame('solo'), [[ROAD_ROW - 1, 3, 'house'], [ROAD_ROW - 1, 4, 'windmill']]);
  assert.equal(residents(s, at(ROAD_ROW - 1, 3)), 5);
  assert.deepEqual(stats(s, 0), {
    people: 5, jobs: 1, workers: 1, income: 5 * 2 + 1 * 6, score: 5 * 10 + 1 * 5,
  });
});

test('water wheels only fit on land beside the river, next to a road', () => {
  const state = newGame('solo');
  for (const col of [RIVER_COL - 1, RIVER_COL + 1]) {
    assert.equal(problemWith(state, 'waterwheel', at(ROAD_ROW - 1, col)), null);
    assert.match(problemWith(state, 'waterwheel', at(0, col)), /next to a road/);
  }
  for (const col of [0, RIVER_COL - 2, RIVER_COL, RIVER_COL + 2]) {
    assert.match(problemWith(state, 'waterwheel', at(ROAD_ROW - 1, col)), /beside the river/);
  }
  assert.match(problemWith(withLand(state, [[ROAD_ROW - 1, RIVER_COL - 1, 'coal']]), 'waterwheel', at(ROAD_ROW - 1, RIVER_COL - 1)), /coal/);
});

test('a water wheel gives 2 people to each home it touches, and to no others', () => {
  const [row, col] = [ROAD_ROW - 2, RIVER_COL - 1];
  const wheel = [row, col, 'waterwheel', 1];
  const people = (r, c, type, ...others) => residents(withTiles(newGame('duo'), [[r, c, type, 0], ...others]), at(r, c));
  for (const [type, size] of [['house', 4], ['apartment', 8]]) {
    assert.equal(people(row, col - 1, type, wheel), size + 2);
    assert.equal(people(row - 1, col, type, wheel), size + 2);
    assert.equal(people(row + 1, col, type, wheel), size + 2);
    assert.equal(people(row - 1, col - 1, type, wheel), size); // Only the corners touch.
    assert.equal(people(row, col - 2, type, wheel), size);
  }
  assert.equal(people(row, col - 1, 'house', wheel, [row, col - 2, 'park']), 8);
  const wheels = [wheel, [row - 2, col, 'waterwheel', 0]];
  assert.equal(people(row - 1, col, 'house', ...wheels), 8);

  const city = stats(withTiles(newGame('solo'), [[ROAD_ROW - 1, RIVER_COL - 1, 'waterwheel'], [ROAD_ROW - 1, RIVER_COL - 2, 'house']]), 0);
  assert.deepEqual(city, { people: 6, jobs: 2, workers: 2, income: 6 * 2 + 2 * 6, score: 6 * 10 + 2 * 5 });
});

test('a water wheel does nothing until it is finished', () => {
  let state = withTiles(newGame('solo'), [[ROAD_ROW - 1, RIVER_COL - 2, 'house']]);
  state = must(act(state, 'waterwheel', at(ROAD_ROW - 1, RIVER_COL - 1)));
  for (let month = 0; month < BUILDINGS.waterwheel.months; month++) {
    assert.equal(residents(state, at(ROAD_ROW - 1, RIVER_COL - 2)), 4);
    assert.equal(milestones(state, 0).length, 0);
    state = advanceMonth(state);
  }
  assert.equal(residents(state, at(ROAD_ROW - 1, RIVER_COL - 2)), 6);
  assert.deepEqual(milestones(state, 0).map(({ id }) => id), ['waterwheel']);
});

test('windmills and water wheels each earn a little for every farm on the map', () => {
  const income = (player, ...placed) => stats(withTiles(newGame('duo'), placed), player).income;
  const [farm, farm2] = [[0, 0, 'farm', 0], [0, 3, 'farm', 1]];
  const windmill = [ROAD_ROW - 1, 0, 'windmill', 0];
  const wheel = [ROAD_ROW - 1, RIVER_COL - 1, 'waterwheel', 0];
  assert.equal(income(0, farm), 0);
  assert.equal(income(0, windmill, wheel), 0);
  assert.equal(income(0, farm, windmill), GRIND_PAY);
  assert.equal(income(0, farm, wheel), GRIND_PAY);
  // Cities share the wheat, but only the owner of a mill earns from it.
  assert.equal(income(0, farm, farm2, windmill, wheel), 4 * GRIND_PAY);
  assert.equal(income(1, farm, farm2, windmill, wheel), 0);
});

test('a farm or mill that is still being built grinds nothing', () => {
  const crops = at(ROAD_ROW - 1, 0);
  let state = withLand(newGame('solo'), [[ROAD_ROW - 1, 0, 'crops']]);
  state = must(act(state, 'farm', crops));
  assert.equal(grinding(withTiles(state, [[ROAD_ROW - 1, 3, 'windmill']]), 0).income, 0);
  for (let month = 0; month < BUILDINGS.farm.months; month++) state = advanceMonth(state);
  assert.deepEqual(grinding(withTiles(state, [[ROAD_ROW - 1, 3, 'windmill']]), 0), { farms: 1, mills: 1, income: GRIND_PAY });
  state = must(act(state, 'windmill', at(ROAD_ROW - 1, 3)));
  assert.equal(grinding(state, 0).income, 0);
});

test('milestones trigger Town News headlines when unlocked', () => {
  assert.equal(milestones(newGame('solo'), 0).length, 0);
  const town = withTiles(newGame('solo'), [
    [ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'house'], [ROAD_ROW - 1, 2, 'house'],
    [ROAD_ROW - 1, 3, 'shop'], [ROAD_ROW - 1, 4, 'school'], [ROAD_ROW - 1, 5, 'windmill'],
    [ROAD_ROW - 1, RIVER_COL, 'road', null],
  ]);
  const ids = milestones(town, 0).map((m) => m.id);
  for (const expected of ['pop10', 'shop', 'school', 'windmill', 'bridge']) {
    assert.ok(ids.includes(expected), `expected milestone ${expected}`);
  }
});

test('libraries and clinics reach the same tiles as schools and fire their milestones', () => {
  for (const index of [0, at(ROAD_ROW - 1, 4), COLS * ROWS - 1]) {
    assert.deepEqual(reach('library', index), reach('school', index));
    assert.deepEqual(reach('clinic', index), reach('school', index));
  }
  const town = withTiles(newGame('solo'), [[ROAD_ROW - 1, 6, 'library'], [ROAD_ROW - 1, 7, 'clinic']]);
  const ids = milestones(town, 0).map((m) => m.id);
  assert.ok(ids.includes('library'));
  assert.ok(ids.includes('clinic'));
  assert.ok(!ids.includes('school'));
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
  let state = withTiles({ ...newGame('solo'), buildsLeft: 0 }, [[ROAD_ROW - 1, 0, 'house']]);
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
  const start = withTiles(newGame('duo'), [[ROAD_ROW - 1, 0, 'house', 0], [ROAD_ROW - 1, 8, 'house', 1], [ROAD_ROW - 1, 9, 'shop', 1]]);
  const yearly = [0, 1].map((player) => stats(start, player).income);
  let state = start;
  for (let month = 0; month < 12; month++) state = advanceMonth(state);
  assert.deepEqual(state.money, start.money.map((money, player) => money + yearly[player]));
  assert.deepEqual(state.change, [0, 0]);
});

test('buildings take months to finish, and a shop is quicker than a factory', () => {
  assert.ok(BUILDINGS.shop.months < BUILDINGS.factory.months);
  for (const type of ['house', 'apartment', 'shop', 'factory', 'park', 'school', 'library', 'clinic', 'bank']) {
    const spot = at(ROAD_ROW - 1, 0);
    let state = must(act({ ...newGame('solo'), money: [BUILDINGS[type].cost] }, type, spot));
    for (let month = 0; month < BUILDINGS[type].months; month++) {
      assert.equal(isBuilt(state, state.tiles[spot]), false);
      assert.equal(progress(state, state.tiles[spot]), month / BUILDINGS[type].months);
      state = advanceMonth(state);
    }
    assert.equal(isBuilt(state, state.tiles[spot]), true);
    assert.equal(progress(state, state.tiles[spot]), 1);
  }
});

test('progress starts at 0 also in the middle of a month', () => {
  const spot = at(ROAD_ROW - 1, 0);
  const state = must(act(newGame('solo'), 'park', spot, 0.5));
  assert.equal(progress(state, state.tiles[spot], 0.5), 0);
  assert.ok(progress(state, state.tiles[spot], 0.8) > 0);
  assert.equal(isBuilt(advanceMonth(advanceMonth(state)), state.tiles[spot]), true);
});

test('a building does nothing until it is finished', () => {
  const spot = at(ROAD_ROW - 1, 3);
  const nothing = stats(newGame('solo'), 0);
  let state = must(act(newGame('solo'), 'house', spot));
  assert.deepEqual(stats(state, 0), nothing);
  assert.equal(homeSize(state, spot), 4);
  assert.equal(stats(whenFinished(state), 0).people, 4);
  for (let month = 0; month < BUILDINGS.house.months; month++) state = advanceMonth(state);
  assert.equal(stats(state, 0).people, 4);

  state = must(act(state, 'park', at(ROAD_ROW - 1, 4)));
  assert.equal(residents(state, spot), 4);
  for (let month = 0; month < BUILDINGS.park.months; month++) state = advanceMonth(state);
  assert.equal(residents(state, spot), 6);
});

test('buildings keep going up during the other player\'s turn', () => {
  const spot = at(ROAD_ROW - 1, 0);
  let state = newGame('duo');
  for (let month = 0; month < 5; month++) state = advanceMonth(state);
  state = must(act(state, 'house', spot));
  for (let month = 0; month < BUILDINGS.house.months; month++) state = advanceMonth(state);
  assert.equal(state.current, 1);
  assert.equal(stats(state, 0).people, 4);
});

test('unfinished buildings are finished when the game ends', () => {
  let state = newGame('duo');
  while (monthsLeft(state) > 1 || state.current === 0 || state.year < START_YEAR + MODES.duo.years - 1) {
    state = advanceMonth(state);
  }
  state = must(act(state, 'house', at(ROAD_ROW - 1, 0)));
  assert.equal(stats(state, 1).people, 0);
  assert.equal(result(advanceMonth(state)).scores[1], 40);
});

test('results give stars in solo and a winner or a tie with 2 players', () => {
  assert.equal(result(newGame('solo')).stars, 0);
  const homes = Array.from({ length: 8 }, (_, col) => [ROAD_ROW - 1, col, 'house']);
  const town = withTiles(newGame('solo'), homes);
  assert.equal(result(town).scores[0], 320);
  assert.equal(result(town).stars, STAR_GOALS.filter((goal) => goal <= 320).length);

  assert.equal(result(newGame('duo')).winner, null);
  assert.equal(result(withTiles(newGame('duo'), [[ROAD_ROW - 1, 0, 'house', 1]])).winner, 1);
});

// Puts something in the ground at each place.
function withLand(state, placed) {
  const land = state.land.slice();
  for (const [row, col, kind] of placed) land[at(row, col)] = kind;
  return { ...state, land };
}

test('every map has scattered patches on dry land, away from the road, that can be reached', () => {
  for (let seed = 0; seed < 500; seed++) {
    const land = makeLand(seed);
    for (const kind of Object.keys(LAND)) {
      assert.equal(land.filter((found) => found === kind).length, LAND[kind].count);
    }
    // Lay roads everywhere they can go, starting from the main road.
    const roads = new Set(Array.from({ length: COLS }, (_, col) => at(ROAD_ROW, col)));
    for (const road of roads) neighbors(road).filter((n) => !land[n]).forEach((n) => roads.add(n));
    land.forEach((kind, index) => {
      if (!kind) return;
      assert.ok(Math.abs(Math.floor(index / COLS) - ROAD_ROW) >= PATCH_DISTANCE);
      assert.equal(isWater(index), false);
      land.forEach((other, i) => {
        const steps = Math.abs((i % COLS) - (index % COLS)) + Math.abs(Math.floor(i / COLS) - Math.floor(index / COLS));
        assert.ok(!other || i === index || steps >= PATCH_SPACING, `seed ${seed}, tiles ${index} and ${i}`);
      });
      assert.ok(neighbors(index).some((n) => roads.has(n)), `seed ${seed}, tile ${index}`);
    });
  }
});

test('the same seed gives the same map, and other seeds give other maps', () => {
  assert.deepEqual(newGame('duo', 7), newGame('duo', 7));
  assert.notDeepEqual(makeLand(7), makeLand(8));
  assert.ok(newGame('solo').land.every((kind) => kind === null));
});

test('farms only fit on crops, mines on coal or iron, and nothing else does', () => {
  const spot = at(ROAD_ROW - 1, 0);
  const on = (kind) => withLand(newGame('solo'), [[ROAD_ROW - 1, 0, kind]]);
  const fits = { crops: 'farm', coal: 'mine', iron: 'mine' };
  for (const kind of ['crops', 'coal', 'iron']) {
    for (const tool of Object.keys(BUILDINGS)) {
      assert.equal(problemWith(on(kind), tool, spot) === null, tool === fits[kind], `${tool} on ${kind}`);
    }
  }
  assert.match(problemWith(newGame('solo'), 'farm', spot), /go on crops/);
  assert.match(problemWith(newGame('solo'), 'mine', spot), /go on coal or iron/);
  assert.match(problemWith(withLand(newGame('solo'), [[0, 0, 'coal']]), 'mine', at(0, 0)), /road to this patch/);
});

test('clearing a farm leaves the crops', () => {
  const spot = at(ROAD_ROW - 1, 0);
  let state = withLand(newGame('solo'), [[ROAD_ROW - 1, 0, 'crops']]);
  state = must(act(must(act(state, 'farm', spot)), 'clear', spot));
  assert.equal(problemWith(state, 'farm', spot), null);
});

test('coal and iron together earn extra at a factory, one of each per factory', () => {
  const land = [[0, 0, 'coal'], [0, 1, 'coal'], [0, 2, 'iron'], [0, 3, 'iron']];
  const base = withLand(newGame('duo'), land);
  const bonus = (...placed) => stats(withTiles(base, placed), 0).income;
  const [coal, coal2, iron, iron2] = [0, 1, 2, 3].map((col) => [0, col, 'mine']);
  const factories = [[ROAD_ROW - 1, 8, 'factory'], [ROAD_ROW - 1, 9, 'factory']];
  assert.equal(bonus(coal, factories[0]), 0);
  assert.equal(bonus(coal, coal2, factories[0]), 0);
  assert.equal(bonus(coal, iron), 0);
  assert.equal(bonus(coal, iron, factories[0]), SUPPLY_BONUS);
  assert.equal(bonus(coal, iron, ...factories), SUPPLY_BONUS);
  assert.equal(bonus(coal, coal2, iron, iron2, factories[0]), SUPPLY_BONUS);
  assert.equal(bonus(coal, coal2, iron, iron2, ...factories), 2 * SUPPLY_BONUS);
  // Cities share: one city's coal works with the other's iron, and both get the bonus.
  const shared = withTiles(base, [coal, [0, 2, 'mine', 1], factories[0], [ROAD_ROW - 1, 9, 'factory', 1]]);
  assert.deepEqual([0, 1].map((player) => stats(shared, player).income), [SUPPLY_BONUS, SUPPLY_BONUS]);
  assert.equal(stats(withTiles(base, [coal, iron, [ROAD_ROW - 1, 9, 'factory', 1]]), 0).income, 0);
  assert.deepEqual(supply(withTiles(base, [coal, iron, factories[0]]), 0), { coal: 1, iron: 1, supplied: 1 });
});

test('a mine that is still being built supplies nothing', () => {
  const spot = at(ROAD_ROW - 1, 0);
  let state = withLand(newGame('solo'), [[ROAD_ROW - 1, 0, 'coal'], [0, 0, 'iron']]);
  state = withTiles(state, [[0, 0, 'mine'], [ROAD_ROW - 1, 9, 'factory']]);
  state = must(act(state, 'mine', spot));
  assert.equal(supply(state, 0).supplied, 0);
  for (let month = 0; month < BUILDINGS.mine.months; month++) state = advanceMonth(state);
  assert.equal(supply(state, 0).supplied, 1);
});

function withMountain(state, row, col, ore = null) {
  const mountains = state.mountains.slice();
  mountains[at(row, col)] = { ore };
  return { ...state, mountains };
}

test('every map has mountains on empty dry land that leave a way to every patch', () => {
  let withOre = 0;
  for (let seed = 0; seed < 500; seed++) {
    const { land, mountains, plants, tiles } = newGame('duo', seed);
    const found = mountains.flatMap((mountain, index) => (mountain ? [index] : []));
    assert.equal(found.length, MOUNTAINS.count);
    for (const index of found) {
      assert.ok(!land[index] && !plants[index] && !tiles[index] && !isWater(index), `seed ${seed}, tile ${index}`);
      assert.ok(neighbors(index).every((n) => !mountains[n]), `seed ${seed}, tile ${index}`);
      if (mountains[index].ore) withOre++;
    }
    const roads = new Set(Array.from({ length: COLS }, (_, col) => at(ROAD_ROW, col)));
    for (const road of roads) neighbors(road).filter((n) => !land[n] && !mountains[n]).forEach((n) => roads.add(n));
    land.forEach((kind, index) => {
      if (kind) assert.ok(neighbors(index).some((n) => roads.has(n)), `seed ${seed}, tile ${index}`);
    });
  }
  const share = withOre / (500 * MOUNTAINS.count);
  assert.ok(Math.abs(share - 1 / ORE_ODDS) < 0.05, `${share} of mountains have ore`);
  assert.deepEqual(makeMountains(7, makeLand(7)), makeMountains(7, makeLand(7)));
});

test('nothing can be built on a mountain until it is demolished', () => {
  const spot = at(ROAD_ROW - 1, 0);
  const state = withMountain(newGame('solo'), ROAD_ROW - 1, 0);
  for (const tool of Object.keys(BUILDINGS)) assert.match(problemWith(state, tool, spot), /mountain is in the way/);
  const cleared = must(act(state, 'clear', spot));
  assert.equal(cleared.money[0], START_MONEY - MOUNTAINS.cost);
  assert.equal(problemWith(cleared, 'house', spot), null);
  assert.ok(state.mountains[spot], 'the old state is left alone');
});

test('demolishing a mountain uses no build and needs no builds, road, or turn order', () => {
  const state = { ...withMountain(newGame('duo'), 0, 0), buildsLeft: 0, current: 1 };
  const after = must(act(state, 'clear', at(0, 0)));
  assert.equal(after.buildsLeft, 0);
  assert.deepEqual(after.money, [START_MONEY, START_MONEY - MOUNTAINS.cost]);
  assert.match(problemWith({ ...state, money: [999, MOUNTAINS.cost - 1] }, 'clear', at(0, 0)), /costs \$40/);
  assert.match(problemWith({ ...state, over: true }, 'clear', at(0, 0)), /over/);
});

test('ore in a mountain pays back part of the cost', () => {
  assert.equal(act(withMountain(newGame('solo'), 0, 0), 'clear', at(0, 0)).found, null);
  for (const [ore, { worth }] of Object.entries(ORES)) {
    const move = act(withMountain(newGame('solo'), 0, 0, ore), 'clear', at(0, 0));
    assert.equal(move.found, ORES[ore]);
    assert.equal(move.state.money[0], START_MONEY - MOUNTAINS.cost + worth);
    assert.ok(worth < MOUNTAINS.cost);
  }
});

const withPlants = (state, ...spots) => {
  const plants = state.plants.slice();
  for (const index of spots) plants[index] = { kind: 'trees' };
  return { ...state, plants };
};
const later = (state, months) => (months ? later(advanceMonth(state), months - 1) : state);

test('plants grow only on free grass, the same way for the same seed', () => {
  const total = Object.values(PLANTS).reduce((sum, { count }) => sum + count, 0);
  for (let seed = 0; seed < 200; seed++) {
    const { plants, land, tiles } = newGame('duo', seed);
    assert.equal(plants.filter(Boolean).length, total);
    plants.forEach((plant, index) => assert.ok(!plant || (!land[index] && !tiles[index] && !isWater(index))));
  }
  const { land, mountains } = newGame('solo', 7);
  assert.deepEqual(makePlants(7, land, mountains), makePlants(7, land, mountains));
  assert.notDeepEqual(makePlants(7, land, mountains), makePlants(8, land, mountains));
});

test('plants never get in the way of building, and are replaced by it', () => {
  const spot = at(ROAD_ROW - 1, 3);
  const bare = newGame('solo');
  const state = withPlants(bare, spot);
  for (const tool of [...Object.keys(BUILDINGS), 'clear']) {
    assert.equal(problemWith(state, tool, spot), problemWith(bare, tool, spot));
  }
  assert.deepEqual(stats(state, 0), stats(bare, 0));
  const built = must(act(state, 'house', spot));
  assert.equal(plantAt(built, spot), null);
  assert.equal(plantAt(must(act(built, 'clear', spot)), spot), null);
});

test('a factory withers the plants touching it over exactly one year, in both modes', () => {
  assert.equal(WITHER_MONTHS, MONTHS.length);
  const spot = at(ROAD_ROW - 1, 3);
  const touching = [at(ROAD_ROW - 2, 2), at(ROAD_ROW - 2, 3), at(ROAD_ROW - 2, 4), at(ROAD_ROW - 1, 2), at(ROAD_ROW - 1, 4)];
  const apart = at(ROAD_ROW - 1, 5);
  for (const mode of Object.keys(MODES)) {
    const before = withPlants(newGame(mode), ...touching, apart);
    assert.ok(harmsGreenery(before, spot));
    const state = must(act(before, 'factory', spot, 0.5));
    assert.equal(wither(before, touching[0]), 0);
    for (const index of touching) {
      assert.equal(wither(state, index, 0.5), 0);
      assert.equal(wither(later(state, 6), index, 0.5), 0.5);
      assert.equal(plantAt(later(state, 12), index), 'trees');
      assert.equal(wither(later(state, 12), index, 0.5), 1);
      assert.equal(plantAt(later(state, 13), index), null);
    }
    assert.equal(wither(later(state, 13), apart), 0);
    assert.equal(must(act(before, 'shop', spot)).plants[touching[0]].withers, undefined);
  }
});

test('plants do not wither across the edge of the map', () => {
  const state = withPlants(newGame('solo'), at(ROAD_ROW - 2, COLS - 1), at(ROAD_ROW - 3, COLS - 1), at(ROAD_ROW - 1, 1));
  const after = must(act(state, 'factory', at(ROAD_ROW - 1, 0)));
  assert.deepEqual(after.plants.map((plant, i) => (plant?.withers === undefined ? null : i)).filter((i) => i !== null), [at(ROAD_ROW - 1, 1)]);
});

test('a second factory does not restart withering, and plants recover once no factory is left', () => {
  const plant = at(ROAD_ROW - 1, 3);
  const [left, right] = [at(ROAD_ROW - 1, 2), at(ROAD_ROW - 1, 4)];
  const rich = { ...withPlants(newGame('solo'), plant), money: [1000] };
  const one = later(must(act(rich, 'factory', left)), 3);
  const two = must(act(one, 'factory', right));
  assert.equal(wither(two, plant), 0.25);
  const back = must(act(two, 'clear', left));
  assert.equal(wither(back, plant), 0.25);
  assert.equal(wither({ ...must(act({ ...back, buildsLeft: 1 }, 'clear', right)) }, plant), 0);
  // Gone is gone.
  assert.equal(plantAt(must(act(later(one, 12), 'clear', left)), plant), null);
});

test('a park next to a factory stops helping homes after a year, stays, and grows back without the factory', () => {
  const [home, park, factory] = [at(ROAD_ROW - 1, 0), at(ROAD_ROW - 1, 2), at(ROAD_ROW - 1, 3)];
  for (const mode of Object.keys(MODES)) {
    const start = withTiles(newGame(mode), [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 2, 'park']]);
    const state = must(act(start, 'factory', factory));
    assert.equal(residents(state, home), 6);
    assert.equal(residents(later(state, 11), home), 6);
    const after = later(state, 12);
    assert.equal(wither(after, park), 1);
    assert.equal(after.tiles[park].type, 'park');
    assert.equal(residents(after, home), 4);
    // The preview already shows what will happen in the end.
    assert.equal(homeSize(whenFinished(state), home), 4);
    const cleared = must(act(after, 'clear', factory));
    assert.equal(residents(cleared, home), 6);
  }
});

test('a park built next to a factory starts to wither once it is ready', () => {
  const state = must(act(withTiles(newGame('solo'), [[ROAD_ROW - 1, 3, 'factory']]), 'park', at(ROAD_ROW - 1, 2), 0.5));
  assert.equal(wither(later(state, BUILDINGS.park.months), at(ROAD_ROW - 1, 2)), 0);
  assert.equal(wither(later(state, BUILDINGS.park.months + 6), at(ROAD_ROW - 1, 2)), 0.5);
  assert.equal(must(act(withTiles(newGame('solo'), [[ROAD_ROW - 1, 5, 'factory']]), 'park', at(ROAD_ROW - 1, 2))).tiles[at(ROAD_ROW - 1, 2)].withers, undefined);
});

test('seasonal events start in year 2 and boost matching building income', () => {
  const s1 = newGame('solo');
  assert.equal(currentEvent(s1), null);
  const s2 = withTiles({ ...s1, year: START_YEAR + 1 }, [[ROAD_ROW - 1, 0, 'shop']]);
  assert.equal(currentEvent(s2).id, 'festival');
  const base = stats({ ...s2, year: START_YEAR }, 0).income;
  assert.equal(stats(s2, 0).income, base + 20);
});

test('a finished house can upgrade straight into an apartment for the price difference', () => {
  const state = withTiles(newGame('solo'), [[ROAD_ROW - 1, 0, 'house', 0]]);
  const up = must(upgradeHouse(state, at(ROAD_ROW - 1, 0)));
  assert.equal(up.tiles[at(ROAD_ROW - 1, 0)].type, 'apartment');
  assert.equal(up.money[0], START_MONEY - UPGRADE_COST);
  assert.equal(up.buildsLeft, BUILDS_PER_TURN - 1);
  assert.equal(upgradeHouse(withTiles(newGame('duo'), [[ROAD_ROW - 1, 0, 'house', 1]]), at(ROAD_ROW - 1, 0)).ok, false);
});

test('starter map seeds produce repeatable maps', () => {
  const named = MAP_SEEDS.filter((m) => m.seed != null);
  assert.ok(named.length >= 3);
  for (const { seed } of named) {
    assert.deepEqual(newGame('solo', seed).land, newGame('solo', seed).land);
  }
});

test('Better Paving costs $75 once and makes roads $5 instead of $10', () => {
  assert.equal(UPGRADES.paving.cost, 75);
  const before = newGame('solo');
  assert.equal(costOf('road', before.upgrades[0]), 10);
  let state = must(buyUpgrade(before, 'paving'));
  assert.equal(state.money[0], START_MONEY - 75);
  assert.equal(state.buildsLeft, BUILDS_PER_TURN, 'an upgrade is not a build');
  assert.deepEqual(before, newGame('solo'));
  assert.match(buyUpgrade(state, 'paving').reason, /already have/);
  assert.equal(costOf('house', state.upgrades[0]), BUILDINGS.house.cost);

  state = must(act({ ...state, money: [5] }, 'road', at(ROAD_ROW - 1, 0)));
  assert.equal(state.money[0], 0);
  assert.match(problemWith({ ...state, money: [4] }, 'road', at(ROAD_ROW - 1, 1)), /need \$5 /);
});

test('an upgrade needs enough money and a game that is still going', () => {
  assert.match(buyUpgrade({ ...newGame('solo'), money: [74] }, 'paving').reason, /need \$75/);
  assert.ok(buyUpgrade({ ...newGame('solo'), money: [75] }, 'paving').ok);
  assert.ok(buyUpgrade({ ...newGame('solo'), buildsLeft: 0 }, 'paving').ok);
  assert.match(buyUpgrade({ ...newGame('solo'), over: true }, 'paving').reason, /over/);
});

test('each city has its own upgrades, and keeps them', () => {
  let state = endTurn(must(buyUpgrade(newGame('duo'), 'paving')));
  assert.deepEqual(state.upgrades, [['paving'], []]);
  state = must(act(state, 'road', at(ROAD_ROW - 1, 0)));
  assert.equal(state.money[1], START_MONEY - 10);
  state = must(act(endTurn(state), 'road', at(ROAD_ROW - 1, 1)));
  assert.equal(state.money[0], START_MONEY - 75 - 5);
  assert.ok(buyUpgrade(endTurn(state), 'paving').ok);
});

const UPGRADED = [
  ['windmill', 'megaturbine'], ['waterwheel', 'hydroplant'], ['mine', 'deepmine'], ['farm', 'greenhouse'], ['shop', 'market'],
];

test('windmills, water wheels, mines and farms can level up once, by their owner', () => {
  assert.deepEqual(Object.entries(NEXT_LEVEL), [...UPGRADED, ['park', 'grandpark']]);
  for (const [from, to] of UPGRADED) {
    const spot = at(ROAD_ROW - 1, 0);
    const before = withTiles(newGame('duo'), [[ROAD_ROW - 1, 0, from]]);
    let state = must(act(before, 'levelup', spot));
    assert.equal(state.money[0], START_MONEY - LEVEL_UP_COST);
    assert.equal(state.buildsLeft, BUILDS_PER_TURN - 1);
    assert.match(problemWith(state, 'levelup', spot), /until this is finished/);
    // The old building keeps working until the new one is ready.
    for (let month = 0; month < BUILDINGS[to].months; month++) {
      assert.equal(working(state, state.tiles[spot]), from);
      assert.equal(stats(state, 0).jobs, BUILDINGS[from].jobs);
      state = advanceMonth(state);
    }
    assert.equal(working(state, state.tiles[spot]), to);
    assert.equal(stats(state, 0).jobs, BUILDINGS[to].jobs);
    assert.ok(BUILDINGS[to].jobs > BUILDINGS[from].jobs && BUILDINGS[to].pay >= BUILDINGS[from].pay);
    assert.match(problemWith({ ...state, current: 0, buildsLeft: 1, money: [999, 999] }, 'levelup', spot), /top level/);
    assert.match(problemWith({ ...before, current: 1 }, 'levelup', spot), /other player/);
    assert.match(problemWith({ ...before, money: [LEVEL_UP_COST - 1, 0] }, 'levelup', spot), /costs \$100/);
  }
});

test('nothing else can level up, and upgraded buildings are not built from scratch', () => {
  const state = withTiles(newGame('solo'), [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'factory']]);
  for (const spot of [at(ROAD_ROW - 1, 0), at(ROAD_ROW - 1, 1), at(ROAD_ROW - 1, 2), at(ROAD_ROW, 0), at(0, RIVER_COL)]) {
    assert.match(problemWith(state, 'levelup', spot), /Only a windmill/);
  }
  for (const [, to] of Object.entries(NEXT_LEVEL)) assert.match(problemWith(state, to, at(ROAD_ROW - 1, 2)), /Pick something/);
  const started = must(act(state, 'windmill', at(ROAD_ROW - 1, 2)));
  assert.match(problemWith(started, 'levelup', at(ROAD_ROW - 1, 2)), /until this is finished/);
});

test('upgraded mills add more people to homes, up to a limit', () => {
  const people = (...others) => residents(withTiles(newGame('duo'), [[ROAD_ROW - 2, 5, 'house', 0], ...others]), at(ROAD_ROW - 2, 5));
  assert.equal(people([ROAD_ROW - 2, 3, 'megaturbine', 1]), 6);
  assert.equal(people([ROAD_ROW - 2, 3, 'megaturbine'], [ROAD_ROW - 1, 4, 'windmill'], [ROAD_ROW - 1, 3, 'windmill']), 7);
  assert.equal(people([ROAD_ROW - 2, 3, 'megaturbine'], [ROAD_ROW - 1, 4, 'megaturbine'], [ROAD_ROW - 1, 3, 'megaturbine']), 8);
  assert.equal(people([ROAD_ROW - 3, 5, 'hydroplant', 1]), 7);
  assert.equal(people([ROAD_ROW - 4, 5, 'hydroplant', 1]), 4);
});

test('a deep mine counts as 2 mines, and a greenhouse farm as 2 farms', () => {
  const base = withLand(newGame('duo'), [[0, 0, 'coal'], [0, 2, 'iron']]);
  const factories = [[ROAD_ROW - 1, 8, 'factory'], [ROAD_ROW - 1, 9, 'factory']];
  const supplied = (coal, iron) => supply(withTiles(base, [[0, 0, coal], [0, 2, iron], ...factories]), 0);
  assert.deepEqual(supplied('deepmine', 'mine'), { coal: 2, iron: 1, supplied: 1 });
  assert.deepEqual(supplied('deepmine', 'deepmine'), { coal: 2, iron: 2, supplied: 2 });
  const income = (farm, mill) => grinding(withTiles(newGame('duo'), [[0, 0, farm, 1], [ROAD_ROW - 1, 0, mill]]), 0).income;
  for (const mill of ['windmill', 'megaturbine', 'waterwheel', 'hydroplant']) {
    assert.equal(income('farm', mill), GRIND_PAY);
    assert.equal(income('greenhouse', mill), 2 * GRIND_PAY);
  }
});

test('clearing while it levels up removes the building, and the patch stays', () => {
  const spot = at(ROAD_ROW - 1, 0);
  let state = withTiles(withLand(newGame('solo'), [[ROAD_ROW - 1, 0, 'crops']]), [[ROAD_ROW - 1, 0, 'farm']]);
  state = must(act(must(act(state, 'levelup', spot)), 'clear', spot));
  assert.equal(state.tiles[spot], null);
  assert.equal(problemWith(state, 'farm', spot), null);
});

test('buildings unlock as a city grows, per player', () => {
  const base = { ...newGame('duo'), allUnlocked: false };
  assert.equal(cityLevel(base, 0), 1);
  assert.match(problemWith(base, 'factory', at(ROAD_ROW - 1, 0)), /unlocks at city level 3, when 30 people/);
  assert.equal(problemWith(base, 'house', at(ROAD_ROW - 1, 0)), null);
  assert.match(lockedReason(base, 'levelup'), /Level Up unlocks at city level 3/);
  // Player 0 grows to 12 people (3 houses); player 1 stays small.
  const grown = withTiles(base, [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'house'], [ROAD_ROW - 1, 2, 'house']]);
  const done = refreshLevels({ ...grown, year: grown.year + 1 });
  assert.equal(cityLevel(done, 0), 2);
  assert.equal(cityLevel(done, 1), 1);
  assert.equal(problemWith(done, 'school', at(ROAD_ROW - 1, 4)), null);
  assert.equal(CITY_LEVELS.length, 4);
});

test('libraries and clinics add one person to nearby homes, and unlock at levels 2 and 3', () => {
  const state = newGame('solo');
  const bare = withTiles(state, [[ROAD_ROW - 1, 5, 'house']]);
  const homes = (s) => residents({ ...s, year: s.year + 1 }, at(ROAD_ROW - 1, 5));
  const base = homes(bare);
  assert.equal(homes(withTiles(bare, [[ROAD_ROW - 1, 6, 'library']])), base + 1);
  assert.equal(homes(withTiles(bare, [[ROAD_ROW - 1, 6, 'clinic']])), base + 1);
  assert.equal(homes(withTiles(bare, [[ROAD_ROW - 1, 6, 'library'], [ROAD_ROW - 1, 7, 'clinic'], [ROAD_ROW - 1, 4, 'school']])), base + 3);
  const locked = { ...state, allUnlocked: false };
  assert.match(problemWith(locked, 'library', at(ROAD_ROW - 1, 0)), /level 2/);
  assert.match(problemWith(locked, 'clinic', at(ROAD_ROW - 1, 0)), /level 3/);
});

test('a city keeps its level when people move away, and the level is only worked out when asked', () => {
  const base = { ...newGame('solo'), allUnlocked: false };
  const grown = withTiles(base, [[ROAD_ROW - 1, 0, 'house'], [ROAD_ROW - 1, 1, 'house'], [ROAD_ROW - 1, 2, 'house']]);
  assert.equal(cityLevel(grown, 0), 1);
  const up = refreshLevels(grown);
  assert.equal(cityLevel(up, 0), 2);
  const gone = refreshLevels({ ...up, tiles: base.tiles });
  assert.equal(cityLevel(gone, 0), 2);
  assert.equal(refreshLevels(gone), gone);
});

test('the dock numbers the tools of each tab from 1, and no number is a zoom key', async () => {
  const src = await (await import('node:fs/promises')).readFile(new URL('../src/main.js', import.meta.url), 'utf8');
  assert.ok(src.includes('const toolNumber ='), 'the dock labels come from the tab position');
  assert.ok(!src.includes('TOOL_KEYS'), 'the old global key list is gone');
  const tabs = [...src.matchAll(/\{ id: '(\w+)', label: '\w+', tools: \[([^\]]*)\]/g)];
  assert.equal(tabs.length, 4);
  for (const [, , list] of tabs) assert.ok(list.split(',').filter(Boolean).length <= 9);
  assert.ok(src.includes('const TOOLS = TOOL_TABS.flatMap('), 'the cards stand in tab order');
  const listed = tabs.flatMap(([, , list]) => list.split(',').map((x) => x.trim().replace(/'/g, '')).filter(Boolean));
  assert.deepEqual(listed.sort(), [...Object.keys(BUILDINGS).filter((id) => !BUILDINGS[id].from), 'clear', 'levelup'].sort(), 'every tool is in one tab');
  const town = tabs.find((t) => t[1] === 'town')[2].split(',').map((x) => x.trim().replace(/'/g, ''));
  assert.equal(town.indexOf('bank') + 1, 5);
});

test('the income breakdown parts add up exactly to stats income and score', () => {
  let state = newGame('solo');
  assert.equal(incomeBreakdown(state, 0).money.length, 0);
  state = withTiles(state, [[1, 1, 'house'], [1, 2, 'apartment'], [1, 3, 'shop'], [1, 4, 'factory'], [2, 1, 'bank'], [2, 2, 'farm'], [2, 3, 'windmill']]);
  state = { ...state, tiles: state.tiles.map((t) => (t ? { ...t, built: true } : t)) };
  for (const year of [START_YEAR, START_YEAR + 1, START_YEAR + 2]) {
    const s = { ...state, year };
    const b = incomeBreakdown(s, 0);
    const { income, score } = stats(s, 0);
    assert.equal(b.money.reduce((n, p) => n + p.amount, 0), income);
    assert.equal(b.score.reduce((n, p) => n + p.amount, 0), score);
    assert.ok(b.money.every((p) => p.amount > 0 && p.label));
  }
});

test('moneyShort says how much more money a tool needs', () => {
  const state = newGame('solo');
  const poor = { ...state, money: [BUILDINGS.house.cost - 3, 0] };
  assert.equal(moneyShort(poor, 'house'), 3);
  assert.equal(canAfford(poor, 'house'), false);
  assert.equal(moneyShort({ ...state, money: [10 * BUILDINGS.house.cost, 0] }, 'house'), 0);
});

test('landTip says what fits on each resource', () => {
  assert.match(landTip('crops'), /farm/);
  assert.match(landTip('coal'), /mine/);
  assert.match(landTip('iron'), /mine/);
  assert.equal(landTip('nothing'), '');
});

test('nextFactorySupplied is false without mines', () => {
  assert.equal(nextFactorySupplied(newGame('solo'), 0), false);
});

test('the status tip follows the city, not the year it was set in', () => {
  const start = newGame('solo');
  assert.match(statusTip(start), /Build a house/);
  const homes = withTiles(start, [[ROAD_ROW - 1, 2, 'house']]);
  assert.match(statusTip(homes), /Jobs: 0/);
  const september = { ...withTiles(start, [[ROAD_ROW - 1, 2, 'house'], [ROAD_ROW + 1, 2, 'shop'], [ROAD_ROW + 1, 3, 'shop']]), month: 8 };
  assert.equal(statusTip({ ...september, month: 8 }), statusTip({ ...september, month: 8 }));
  assert.doesNotMatch(statusTip(september), /Happy/);
});

test('a duplex, cafe, bandstand and lumber mill follow their own rules', () => {
  const spot = at(10, 10);
  const base = { ...newGame('solo'), allUnlocked: false, levels: [2], money: [1000] };
  const ready = (list) => { const s = withTiles(base, list); return { ...s, tiles: s.tiles.map((t) => (t ? { ...t, built: true } : t)) }; };
  assert.equal(homeSize(ready([[10, 10, 'duplex']]), spot), 6);
  // A cafe only helps the homes it touches, a bandstand reaches 3 tiles and no further.
  assert.equal(homeSize(ready([[10, 10, 'house'], [10, 11, 'cafe']]), spot), 5);
  assert.equal(homeSize(ready([[10, 10, 'house'], [11, 11, 'cafe']]), spot), 4);
  assert.equal(homeSize(ready([[10, 10, 'house'], [13, 13, 'bandstand']]), spot), 5);
  assert.equal(homeSize(ready([[10, 10, 'house'], [14, 10, 'bandstand']]), spot), 4);
  // Two of a kind count, a third does not.
  assert.equal(homeSize(ready([[10, 10, 'house'], [13, 10, 'bandstand'], [7, 10, 'bandstand'], [10, 7, 'bandstand']]), spot), 6);

  const wood = (n, extra = {}) => {
    const s = ready([[10, 11, 'road']]);
    const plants = Array(s.tiles.length).fill(null);
    [at(8, 8), at(9, 9), at(12, 12), at(11, 10)].slice(0, n).forEach((i) => { plants[i] = { kind: 'pines', ...extra }; });
    plants[at(9, 10)] = { kind: 'flowers' };
    return { ...s, plants };
  };
  assert.equal(problemWith(wood(4), 'lumbermill', spot), null);
  assert.match(problemWith(wood(3), 'lumbermill', spot), /needs 4 trees within 2 tiles. Here: 3/);
  for (const tool of ['duplex', 'bandstand', 'lumbermill']) {
    assert.match(problemWith({ ...wood(4), levels: [1] }, tool, spot), /unlocks at city level 2/);
  }
});
