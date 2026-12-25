import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUILDINGS, CITY_LEVELS, COLS, ROWS, act, newGame, problemWith, residents, stats } from '../src/game.js';
import { bubbleFor, demandFact, mayorMood, mayorPicture, neighbourLine, nextGoal, personCard, quoteFor, townName } from '../src/town-talk.js';
import { NAME_MAX, cleanName, pack, unpack } from '../src/save.js';
import { newScoreLog } from '../src/chart.js';

const ROAD = ROWS / 2;
const at = (row, col) => row * COLS + col;
const town = (mode, ...list) => {
  const state = newGame(mode, 5);
  const [tiles, land, mountains] = [[...state.tiles], [...state.land], [...state.mountains]];
  for (const [row, col, type, owner = 0] of list) {
    tiles[at(row, col)] = type === 'road' ? { type, owner: null } : { type, owner };
    land[at(row, col)] = null;
    mountains[at(row, col)] = null;
  }
  return { ...state, tiles, land, mountains, money: state.money.map(() => 5000) };
};
const street = Array.from({ length: 9 }, (_, i) => [ROAD, i + 4, 'road']);

test('each city can have one Town Hall, from level 3', () => {
  const state = { ...town('duo', ...street, [ROAD - 1, 5, 'townhall']), levels: [3, 3] };
  assert.match(problemWith(state, 'townhall', at(ROAD - 1, 7)), /already/);
  assert.equal(problemWith({ ...state, current: 1 }, 'townhall', at(ROAD - 1, 7)), null);
  assert.match(problemWith({ ...town('solo', ...street), levels: [2] }, 'townhall', at(ROAD - 1, 7)), /level 3/);
  // Clearing it makes room for a new one.
  const cleared = act(state, 'clear', at(ROAD - 1, 5)).state;
  assert.equal(problemWith(cleared, 'townhall', at(ROAD - 1, 7)), null);
});

test('a Town Hall adds one person to a home nearby, like a library', () => {
  const home = [ROAD - 1, 5, 'house'];
  const base = residents(town('solo', ...street, home), at(ROAD - 1, 5));
  assert.equal(residents(town('solo', ...street, home, [ROAD - 1, 6, 'townhall']), at(ROAD - 1, 5)), base + 1);
});

test('the Mayor looks worried when many people have no job, and happy when all have one', () => {
  const homes = [[ROAD - 1, 4, 'house'], [ROAD - 1, 5, 'house']];
  const jobless = town('solo', ...street, ...homes);
  assert.equal(mayorMood(jobless, 0), 'worried');
  assert.equal(mayorMood({ ...town('solo', ...street, ...homes, [ROAD + 1, 4, 'factory'], [ROAD + 1, 9, 'factory']), levels: [2] }, 0), 'happy');
  assert.equal(mayorMood(newGame('solo', 5), 0), 'calm');
  for (const mood of ['calm', 'happy', 'worried']) assert.doesNotMatch(mayorPicture(mood, 'winter'), /undefined|NaN/);
});

test('goals and demand lines use the real numbers', () => {
  const state = town('solo', ...street, [ROAD - 1, 4, 'house'], [ROAD - 1, 5, 'house']);
  const { people, jobs } = stats(state, 0);
  assert.equal(nextGoal(state, 0), `Add ${people - jobs} jobs so everybody has work.`);
  assert.match(demandFact(state, 0, 'shops'), new RegExp(`^${people} people looking for work`));
  assert.equal(nextGoal(newGame('solo', 5), 0), `Welcome ${CITY_LEVELS[1]} more people to reach Level 2.`);
  assert.equal(quoteFor(newGame('solo', 5), 0), null);
  assert.deepEqual(quoteFor(state, 0, 3), quoteFor(state, 0, 3));
});

test('people talk about what is really near them', () => {
  const state = town('solo', ...street, [ROAD - 1, 4, 'house'], [ROAD - 1, 5, 'park'], [ROAD + 1, 5, 'shop']);
  assert.match(neighbourLine(state, at(ROAD - 1, 4)), /Close to the Park/);
  assert.equal(neighbourLine(state, at(ROAD - 1, 5)), '1 home close enough to enjoy it.');
  assert.match(neighbourLine(state, at(ROAD + 1, 5)), /walks? to work here/);
  const person = { key: 'a', home: at(ROAD - 1, 4), work: at(ROAD + 1, 5), at: 'walking', goal: 'work' };
  assert.deepEqual(personCard(state, person), { name: townName('a'), role: `Works at the ${BUILDINGS.shop.name}`, line: 'Heading to the Shop' });
  assert.equal(bubbleFor(state, 0, { ...person, goal: 'home' }), 'coin');
  assert.equal(bubbleFor(state, 0, person), null);
});

test('a town name is saved with the city, and older saves get the default', () => {
  const state = town('solo', ...street);
  const game = { state, monthMs: 0, scores: newScoreLog(1), seen: [], eventYear: null };
  assert.equal(unpack(pack({ ...game, name: 'Willow <b>Ford</b>' })).name, 'Willow <b>Ford</b>');
  assert.equal(unpack(pack(game)).name, undefined); // Shown as the default, 'Your city'.
  assert.equal(cleanName(`  Very   long ${'x'.repeat(40)}`).length, NAME_MAX);
  assert.equal(cleanName(7), '');
});
