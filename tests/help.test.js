import test from 'node:test';
import assert from 'node:assert/strict';
import { COLS, RIVER_COL, ROWS, act, incomeBreakdown, newGame, whenFinished } from '../src/game.js';
import { buildPreview, buildingCounts, demandAdvice, homeSpot, spotFade, urgentTab } from '../src/help.js';
import { createHold } from '../src/hold.js';

const road = ROWS / 2; // The main road's row in a game without a seed.
const at = (col, row) => row * COLS + col;
const fresh = () => ({ ...newGame('solo'), money: [10000] });
const build = (state, tool, index) => {
  const move = act(state, tool, index);
  assert.ok(move.ok, move.reason);
  return { ...move.state, buildsLeft: 3 };
};

test('homeSpot starts beside the bridge on the city\'s side, then follows its buildings', () => {
  const state = newGame('duo');
  assert.ok(homeSpot(state, 0).col < RIVER_COL);
  assert.ok(homeSpot(state, 1).col > RIVER_COL);
  let next = build({ ...state, money: [1000, 1000] }, 'house', at(5, road - 1));
  next = build(next, 'house', at(9, road + 1));
  assert.deepEqual(homeSpot(next, 0), { col: 7, row: road });
  assert.ok(homeSpot(next, 1).col > RIVER_COL);
});

test('spotFade fades build spots with distance from the city\'s own buildings', () => {
  const state = newGame('duo');
  const home = homeSpot(state, 0);
  const before = spotFade(state, 0);
  assert.equal(before(at(home.col, home.row)), 0);
  assert.equal(before(at(home.col - 6, home.row)), 2);
  const next = build({ ...state, money: [1000, 1000] }, 'house', at(5, road - 1));
  const fade = spotFade(next, 0);
  assert.deepEqual([7, 8, 10, 11].map((col) => fade(at(col, road - 1))), [0, 1, 1, 2]);
  assert.equal(spotFade(next, 1)(at(5, road - 1)), 2); // The other city's house does not count.
});

test('buildPreview takes its numbers from the rules', () => {
  const state = fresh();
  const spot = at(10, road - 1);
  const preview = buildPreview(state, 'house', spot);
  assert.match(preview.title, /^House · \$50 · ready in 3 months$/);
  const earns = incomeBreakdown(whenFinished(act(state, 'house', spot).state), 0).income;
  assert.deepEqual(preview.lines, ['Room for 4 people', `You earn $${earns} more a year`]);
});

test('buildPreview tells what a park and a factory do to homes nearby', () => {
  const state = build(fresh(), 'house', at(10, road - 1));
  assert.ok(buildPreview(state, 'park', at(11, road - 1)).lines.includes('Your homes nearby: +2 people'));
  const factory = buildPreview(state, 'factory', at(11, road - 1)).lines;
  assert.ok(factory.includes('Your homes nearby: −2 people'), factory.join());
});

test('buildPreview says when jobs have nobody to fill them', () => {
  assert.ok(buildPreview(fresh(), 'shop', at(10, road - 1)).lines.includes('3 jobs, empty until more people move in'));
});

test('buildPreview is empty for a spot that is not allowed', () => {
  assert.equal(buildPreview(fresh(), 'house', at(10, 3)), null);
});

test('buildPreview never gives away what is inside a mountain', () => {
  const state = fresh();
  const mountains = state.mountains.slice();
  mountains[at(3, 3)] = { ore: 'gold' };
  const preview = buildPreview({ ...state, mountains }, 'clear', at(3, 3));
  assert.doesNotMatch(JSON.stringify(preview), /gold|earn/i);
});

test('demandAdvice puts the bars in plain words and skips what is locked', () => {
  assert.equal(demandAdvice({ homes: 85, shops: 45, factories: 40 }), 'People need homes');
  assert.equal(demandAdvice({ homes: 15, shops: 100, factories: 90 }), 'Build shops or factories soon');
  assert.equal(demandAdvice({ homes: 15, shops: 100, factories: 90 }, ['factories']), 'People want shops');
  assert.equal(demandAdvice({ homes: 55, shops: 60, factories: 40 }), 'A shop would help');
  assert.equal(demandAdvice({ homes: 15, shops: 20, factories: 20 }), 'Your town has enough for now');
});

test('a hold previews, and only then swallows the tap that ends it', () => {
  let fire = null;
  const seen = [];
  const hold = createHold({ onHold: (i) => { seen.push(i); return true; }, setTimer: (f) => { fire = f; return 1; }, clearTimer: () => { fire = null; } });
  hold.down(7, 0, 0);
  assert.equal(hold.swallowClick(), false); // A quick tap still builds.
  hold.down(7, 0, 0);
  fire();
  assert.deepEqual(seen, [7]);
  assert.equal(hold.swallowClick(), true);
  assert.equal(hold.swallowClick(), false);
  hold.down(8, 0, 0);
  hold.move(40, 0); // Scrolling the map.
  assert.equal(fire, null);
});

test('building buttons count what is built, what is coming, and only the added roads', () => {
  const start = fresh();
  const tiles = [...start.tiles];
  tiles[at(2, 2)] = { type: 'house', owner: 0 };
  tiles[at(3, 2)] = { type: 'megaturbine', owner: 0 };
  tiles[at(4, 2)] = { type: 'house', owner: 1 };
  const roads = tiles.filter((tile) => tile?.type === 'road').length;
  const counts = buildingCounts({ ...start, tiles }, 0, roads - 3);
  assert.deepEqual(counts.house, { built: 1, coming: 0 });
  assert.deepEqual(counts.windmill, { built: 1, coming: 0 });
  assert.equal(counts.levelup.built, 1);
  assert.equal(counts.road.built, 3);
  const coming = build(start, 'house', at(COLS / 4, road - 1));
  assert.deepEqual(buildingCounts(coming, 0).house, { built: 0, coming: 1 });
});

test('the warm tab is Work for factories, Town for shops, and none when locked or calm', () => {
  assert.equal(urgentTab({ shops: 100, factories: 100 }), 'work');
  assert.equal(urgentTab({ shops: 100, factories: 100 }, ['factories']), 'town');
  assert.equal(urgentTab({ shops: 20, factories: 20 }), null);
});
