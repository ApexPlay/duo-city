import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILDINGS, BUILDS_PER_TURN, CLEAR_COST, COLS, GRIND_PAY, LAND, MODES, MONTHS, PATCH_DISTANCE, PATCH_SPACING, RIVER_COL, ROWS, SECONDS_PER_MONTH, STAR_GOALS, SUPPLY_BONUS,
  START_MONEY, START_YEAR, UPGRADES, UPGRADE_COST, act, advanceMonth, canAfford, demand, endTurn, grinding, homeSize, isBuilt, isWater, makeLand,
  milestones, monthsLeft, neighbors, newGame, problemWith, progress, residents, result, stats, supply, whenFinished, working,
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

test('an apartment houses more people than a house, but costs more and takes longer', () => {
  const { house, apartment } = BUILDINGS;
  assert.ok(apartment.people > house.people);
  assert.ok(apartment.cost > house.cost);
  assert.ok(apartment.months > house.months);

  const home = [3, 3, 'apartment', 0];
  const people = (...others) => residents(withTiles(newGame('duo'), [home, ...others]), at(3, 3));
  assert.equal(people(), 8);
  assert.equal(people([3, 5, 'park', 1]), 10);
  assert.equal(people([3, 4, 'factory', 1]), 6);
  assert.equal(stats(withTiles(newGame('duo'), [home]), 0).people, 8);
});

test('people pay tax and fill the better paid jobs first', () => {
  const state = withTiles(newGame('solo'), [[3, 0, 'house'], [3, 8, 'shop'], [3, 9, 'factory']]);
  assert.deepEqual(stats(state, 0), {
    people: 4, jobs: 9, workers: 4, income: 4 * 2 + 3 * 7 + 1 * 5, score: 4 * 10 + 4 * 5,
  });
});

test('schools add jobs and boost nearby homes up to a limit', () => {
  const home = [3, 3, 'house', 0];
  assert.equal(residents(withTiles(newGame('duo'), [home, [3, 5, 'school', 1]]), at(3, 3)), 5);
  assert.equal(
    residents(withTiles(newGame('duo'), [home, [3, 1, 'school'], [3, 2, 'school'], [2, 3, 'school']]), at(3, 3)),
    6,
  );
  // Park (+2) + School (+1) stack cleanly.
  assert.equal(
    residents(withTiles(newGame('duo'), [home, [3, 4, 'park'], [3, 5, 'school']]), at(3, 3)),
    7,
  );
  const s = withTiles(newGame('solo'), [[3, 0, 'house'], [3, 1, 'house'], [3, 2, 'house'], [3, 8, 'shop'], [3, 9, 'factory'], [2, 9, 'school']]);
  // 3 houses (12 people) fill 3 shop ($7) + 6 factory ($5) + 2 school ($4) = 11 jobs.
  assert.deepEqual(stats(s, 0), {
    people: 12, jobs: 11, workers: 11, income: 12 * 2 + 3 * 7 + 6 * 5 + 2 * 4, score: 12 * 10 + 11 * 5,
  });
});

test('a bank costs $250, has 4 jobs that pay $5, and leaves nearby homes alone', () => {
  assert.equal(BUILDINGS.bank.cost, 250);
  const home = [3, 3, 'house'];
  const without = withTiles(newGame('duo'), [home]);
  const withBank = withTiles(newGame('duo'), [home, [3, 4, 'bank']]);
  assert.equal(residents(withBank, at(3, 3)), residents(without, at(3, 3)));
  assert.equal(stats(withBank, 0).jobs, 4);
  assert.equal(stats(withBank, 0).income, stats(without, 0).income + 4 * 5);
});

test('demand meter reflects jobs vs people balance', () => {
  const fresh = demand(newGame('solo'), 0);
  assert.ok(fresh.homes > fresh.shops && fresh.homes > fresh.factories);

  const jobHeavy = withTiles(newGame('solo'), [[3, 0, 'factory'], [3, 1, 'shop']]);
  const d1 = demand(jobHeavy, 0);
  assert.ok(d1.homes > d1.shops);

  const peopleHeavy = withTiles(newGame('solo'), [[3, 0, 'house'], [3, 1, 'house'], [3, 2, 'house']]);
  const d2 = demand(peopleHeavy, 0);
  assert.ok(d2.shops > d2.homes && d2.factories > d2.homes);

  // A factory that is still being built already lowers the demand for more.
  const started = must(act(newGame('solo'), 'factory', at(3, 0)));
  assert.ok(demand(started, 0).factories < fresh.factories);
});

test('river tiles allow only roads (bridges), not buildings', () => {
  const state = newGame('solo');
  assert.equal(isWater(at(3, RIVER_COL)), true);
  assert.equal(isWater(at(3, 0)), false);
  assert.match(problemWith(state, 'house', at(3, RIVER_COL)), /bridge/);
  assert.equal(problemWith(state, 'road', at(3, RIVER_COL)), null);
});

test('windmills provide clean power jobs and boost nearby homes', () => {
  const s = withTiles(newGame('solo'), [[3, 3, 'house'], [3, 4, 'windmill']]);
  assert.equal(residents(s, at(3, 3)), 5);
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
  const [row, col] = [2, RIVER_COL - 1];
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

  const city = stats(withTiles(newGame('solo'), [[3, 5, 'waterwheel'], [3, 4, 'house']]), 0);
  assert.deepEqual(city, { people: 6, jobs: 2, workers: 2, income: 6 * 2 + 2 * 6, score: 6 * 10 + 2 * 5 });
});

test('a water wheel does nothing until it is finished', () => {
  let state = withTiles(newGame('solo'), [[3, 4, 'house']]);
  state = must(act(state, 'waterwheel', at(3, 5)));
  for (let month = 0; month < BUILDINGS.waterwheel.months; month++) {
    assert.equal(residents(state, at(3, 4)), 4);
    assert.equal(milestones(state, 0).length, 0);
    state = advanceMonth(state);
  }
  assert.equal(residents(state, at(3, 4)), 6);
  assert.deepEqual(milestones(state, 0).map(({ id }) => id), ['waterwheel']);
});

test('windmills and water wheels each earn a little for every farm on the map', () => {
  const income = (player, ...placed) => stats(withTiles(newGame('duo'), placed), player).income;
  const [farm, farm2] = [[0, 0, 'farm', 0], [0, 3, 'farm', 1]];
  const windmill = [3, 0, 'windmill', 0];
  const wheel = [3, RIVER_COL - 1, 'waterwheel', 0];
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
  assert.equal(grinding(withTiles(state, [[3, 3, 'windmill']]), 0).income, 0);
  for (let month = 0; month < BUILDINGS.farm.months; month++) state = advanceMonth(state);
  assert.deepEqual(grinding(withTiles(state, [[3, 3, 'windmill']]), 0), { farms: 1, mills: 1, income: GRIND_PAY });
  state = must(act(state, 'windmill', at(3, 3)));
  assert.equal(grinding(state, 0).income, 0);
});

test('milestones trigger Town News headlines when unlocked', () => {
  assert.equal(milestones(newGame('solo'), 0).length, 0);
  const town = withTiles(newGame('solo'), [
    [3, 0, 'house'], [3, 1, 'house'], [3, 2, 'house'],
    [3, 3, 'shop'], [3, 4, 'school'], [3, 5, 'windmill'],
    [3, RIVER_COL, 'road', null],
  ]);
  const ids = milestones(town, 0).map((m) => m.id);
  for (const expected of ['pop10', 'shop', 'school', 'windmill', 'bridge']) {
    assert.ok(ids.includes(expected), `expected milestone ${expected}`);
  }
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

test('buildings take months to finish, and a shop is quicker than a factory', () => {
  assert.ok(BUILDINGS.shop.months < BUILDINGS.factory.months);
  for (const type of ['house', 'apartment', 'shop', 'factory', 'park', 'school', 'bank']) {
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
  const homes = Array.from({ length: 8 }, (_, col) => [3, col, 'house']);
  const town = withTiles(newGame('solo'), homes);
  assert.equal(result(town).scores[0], 320);
  assert.equal(result(town).stars, STAR_GOALS.filter((goal) => goal <= 320).length);

  assert.equal(result(newGame('duo')).winner, null);
  assert.equal(result(withTiles(newGame('duo'), [[3, 0, 'house', 1]])).winner, 1);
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
  const factories = [[3, 8, 'factory'], [3, 9, 'factory']];
  assert.equal(bonus(coal, factories[0]), 0);
  assert.equal(bonus(coal, coal2, factories[0]), 0);
  assert.equal(bonus(coal, iron), 0);
  assert.equal(bonus(coal, iron, factories[0]), SUPPLY_BONUS);
  assert.equal(bonus(coal, iron, ...factories), SUPPLY_BONUS);
  assert.equal(bonus(coal, coal2, iron, iron2, factories[0]), SUPPLY_BONUS);
  assert.equal(bonus(coal, coal2, iron, iron2, ...factories), 2 * SUPPLY_BONUS);
  // Cities share: one city's coal works with the other's iron, and both get the bonus.
  const shared = withTiles(base, [coal, [0, 2, 'mine', 1], factories[0], [3, 9, 'factory', 1]]);
  assert.deepEqual([0, 1].map((player) => stats(shared, player).income), [SUPPLY_BONUS, SUPPLY_BONUS]);
  assert.equal(stats(withTiles(base, [coal, iron, [3, 9, 'factory', 1]]), 0).income, 0);
  assert.deepEqual(supply(withTiles(base, [coal, iron, factories[0]]), 0), { coal: 1, iron: 1, supplied: 1 });
});

test('a mine that is still being built supplies nothing', () => {
  const spot = at(ROAD_ROW - 1, 0);
  let state = withLand(newGame('solo'), [[ROAD_ROW - 1, 0, 'coal'], [0, 0, 'iron']]);
  state = withTiles(state, [[0, 0, 'mine'], [3, 9, 'factory']]);
  state = must(act(state, 'mine', spot));
  assert.equal(supply(state, 0).supplied, 0);
  for (let month = 0; month < BUILDINGS.mine.months; month++) state = advanceMonth(state);
  assert.equal(supply(state, 0).supplied, 1);
});

const UPGRADED = [
  ['windmill', 'megaturbine'], ['waterwheel', 'hydroplant'], ['mine', 'deepmine'], ['farm', 'greenhouse'],
];

test('windmills, water wheels, mines and farms can be upgraded once, by their owner', () => {
  assert.deepEqual(Object.entries(UPGRADES), UPGRADED);
  for (const [from, to] of UPGRADED) {
    const spot = at(3, 0);
    const before = withTiles(newGame('duo'), [[3, 0, from]]);
    let state = must(act(before, 'upgrade', spot));
    assert.equal(state.money[0], START_MONEY - UPGRADE_COST);
    assert.equal(state.buildsLeft, BUILDS_PER_TURN - 1);
    assert.match(problemWith(state, 'upgrade', spot), /until this is finished/);
    // The old building keeps working until the new one is ready.
    for (let month = 0; month < BUILDINGS[to].months; month++) {
      assert.equal(working(state, state.tiles[spot]), from);
      assert.equal(stats(state, 0).jobs, BUILDINGS[from].jobs);
      state = advanceMonth(state);
    }
    assert.equal(working(state, state.tiles[spot]), to);
    assert.equal(stats(state, 0).jobs, BUILDINGS[to].jobs);
    assert.ok(BUILDINGS[to].jobs > BUILDINGS[from].jobs && BUILDINGS[to].pay > BUILDINGS[from].pay);
    assert.match(problemWith({ ...state, current: 0, buildsLeft: 1, money: [999, 999] }, 'upgrade', spot), /already upgraded/);
    assert.match(problemWith({ ...before, current: 1 }, 'upgrade', spot), /other player/);
    assert.match(problemWith({ ...before, money: [UPGRADE_COST - 1, 0] }, 'upgrade', spot), /costs \$100/);
  }
});

test('nothing else can be upgraded, and upgraded buildings are not built from scratch', () => {
  const state = withTiles(newGame('solo'), [[3, 0, 'house'], [3, 1, 'factory']]);
  for (const spot of [at(3, 0), at(3, 1), at(3, 2), at(ROAD_ROW, 0), at(0, RIVER_COL)]) {
    assert.match(problemWith(state, 'upgrade', spot), /Only a windmill/);
  }
  for (const [, to] of UPGRADED) assert.match(problemWith(state, to, at(3, 2)), /Pick something/);
  const started = must(act(state, 'windmill', at(3, 2)));
  assert.match(problemWith(started, 'upgrade', at(3, 2)), /until this is finished/);
});

test('upgraded mills add more people to homes, up to a limit', () => {
  const people = (...others) => residents(withTiles(newGame('duo'), [[2, 5, 'house', 0], ...others]), at(2, 5));
  assert.equal(people([2, 3, 'megaturbine', 1]), 6);
  assert.equal(people([2, 3, 'megaturbine'], [3, 4, 'windmill'], [3, 3, 'windmill']), 7);
  assert.equal(people([2, 3, 'megaturbine'], [3, 4, 'megaturbine'], [3, 3, 'megaturbine']), 8);
  assert.equal(people([1, 5, 'hydroplant', 1]), 7);
  assert.equal(people([0, 5, 'hydroplant', 1]), 4);
});

test('a deep mine counts as 2 mines, and a greenhouse farm as 2 farms', () => {
  const base = withLand(newGame('duo'), [[0, 0, 'coal'], [0, 2, 'iron']]);
  const factories = [[3, 8, 'factory'], [3, 9, 'factory']];
  const supplied = (coal, iron) => supply(withTiles(base, [[0, 0, coal], [0, 2, iron], ...factories]), 0);
  assert.deepEqual(supplied('deepmine', 'mine'), { coal: 2, iron: 1, supplied: 1 });
  assert.deepEqual(supplied('deepmine', 'deepmine'), { coal: 2, iron: 2, supplied: 2 });
  const income = (farm, mill) => grinding(withTiles(newGame('duo'), [[0, 0, farm, 1], [3, 0, mill]]), 0).income;
  for (const mill of ['windmill', 'megaturbine', 'waterwheel', 'hydroplant']) {
    assert.equal(income('farm', mill), GRIND_PAY);
    assert.equal(income('greenhouse', mill), 2 * GRIND_PAY);
  }
});

test('clearing during an upgrade removes the building, and the patch stays', () => {
  const spot = at(3, 0);
  let state = withTiles(withLand(newGame('solo'), [[3, 0, 'crops']]), [[3, 0, 'farm']]);
  state = must(act(must(act(state, 'upgrade', spot)), 'clear', spot));
  assert.equal(state.tiles[spot], null);
  assert.equal(problemWith(state, 'farm', spot), null);
});
