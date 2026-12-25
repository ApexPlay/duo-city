// The rules of Metrocity. Pure functions only: no DOM, no timers, no randomness.
// Every action returns { ok, state } or { ok: false, reason } and never changes
// the state it was given, which is what makes undo and testing simple.

import { COLS, MAIN_ROAD, RIVER_COL, ROWS, firstRoads, isWater, layoutOf } from './maps.js';

export { COLS, RIVER_COL, ROWS, isWater };
export const BUILDS_PER_TURN = 3;
// Roads cost money but don't count: they can be laid even when no builds are left.
export const usesBuild = (tool) => tool !== 'road';
export const EFFECT_RANGE = 2;
export const START_YEAR = 1900;
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
export const SECONDS_PER_MONTH = 5;
// Equal for both players. With monthly pay, simulated games show that extra money for player 2
// makes them win nearly always.
export const START_MONEY = 200;

export const MODES = {
  solo: { players: 1, years: 20 },
  duo: { players: 2, years: 12 },
};

// months: how long it takes to build. Until then a building does nothing.
// people: how many live in a home before parks, schools and factories change it.
// boost: how many people a mill adds to homes in reach.
// trees: how many trees must stand within EFFECT_RANGE when it is placed.
// from: this is the upgraded version of that building, and can only be made with Level Up.
// output: how many farms or mines an upgraded one counts as.
export const LEVEL_UP_COST = 100;
export const BUILDINGS = {
  road: { name: 'Road', cost: 10, months: 0, help: 'Connects new land. Shared by everyone. Does not use up a build.' },
  house: { name: 'House', cost: 50, months: 3, people: 4, help: 'Home for 4. Likes parks, dislikes factories.' },
  apartment: { name: 'Apartment', cost: 140, months: 6, people: 8, help: 'Big home for 8. Likes parks, dislikes factories.' },
  shop: { name: 'Shop', cost: 80, months: 4, jobs: 3, pay: 7, help: '3 jobs that pay $7 a year each.' },
  factory: { name: 'Factory', cost: 100, months: 6, jobs: 6, pay: 5, help: '6 jobs that pay $5 a year each. Homes nearby lose 2 people, and parks, trees and flowers next to it wither.' },
  park: { name: 'Park', cost: 40, months: 2, boost: 2, help: 'Homes nearby gain 2 people. Withers next to a factory.' },
  school: { name: 'School', cost: 90, months: 5, jobs: 2, pay: 4, help: '2 jobs ($4/yr). Homes nearby gain 1 person.' },
  library: { name: 'Library', cost: 110, months: 5, jobs: 2, pay: 5, help: '2 jobs ($5/yr). Homes nearby gain 1 person.' },
  clinic: { name: 'Clinic', cost: 160, months: 6, jobs: 3, pay: 6, help: '3 jobs ($6/yr). Homes nearby gain 1 person.' },
  townhall: { name: 'Town Hall', cost: 280, months: 8, jobs: 4, pay: 6, once: true, help: '4 jobs ($6/yr). Homes nearby gain 1 person. One for each city.' },
  windmill: { name: 'Windmill', cost: 70, months: 3, jobs: 1, pay: 6, boost: 1, help: '1 job ($6/yr). Clean power! Homes nearby gain 1 person. Grinds wheat: $5 a year extra for each farm.' },
  farm: { name: 'Farm', cost: 60, months: 3, jobs: 4, pay: 6, on: ['crops'], help: 'Goes on crops. 4 jobs that pay $6 a year each.' },
  mine: { name: 'Mine', cost: 70, months: 5, jobs: 4, pay: 5, on: ['coal', 'iron'], help: 'Goes on coal or iron. 4 jobs that pay $5 a year each. A coal mine and an iron mine together earn a factory $60 a year extra.' },
  bank: { name: 'Bank', cost: 250, months: 5, jobs: 4, pay: 5, help: '4 jobs that pay $5 a year each. Homes nearby stay the same.' },
  waterwheel: { name: 'Water Wheel', cost: 80, months: 4, jobs: 2, pay: 6, boost: 2, riverside: true, help: 'Goes beside the river. Hydro power! 2 jobs that pay $6 a year each. Homes right next to it gain 2 people. Grinds wheat: $5 a year extra for each farm.' },
  duplex: { name: 'Duplex', cost: 90, months: 4, people: 6, help: 'Two homes in one, for 6. Likes parks, dislikes factories.' },
  cafe: { name: 'Cafe', cost: 80, months: 3, jobs: 2, pay: 6, boost: 1, help: '2 jobs ($6/yr). Homes right next to it gain 1 person.' },
  bandstand: { name: 'Bandstand', cost: 60, months: 2, boost: 1, help: 'Music for the whole neighborhood: homes up to 3 tiles away gain 1 person.' },
  lumbermill: { name: 'Lumber Mill', cost: 80, months: 4, jobs: 4, pay: 6, trees: 4, help: 'Goes where at least 4 trees stand within 2 tiles. 4 jobs that pay $6 a year each.' },
  megaturbine: { name: 'Mega Turbine', from: 'windmill', cost: LEVEL_UP_COST, months: 4, jobs: 2, pay: 8, boost: 2, help: '2 jobs that pay $8 a year each. Homes nearby gain 2 people. Grinds wheat: $5 a year extra for each farm.' },
  hydroplant: { name: 'Hydro Plant', from: 'waterwheel', cost: LEVEL_UP_COST, months: 5, jobs: 4, pay: 7, boost: 3, help: '4 jobs that pay $7 a year each. Homes right next to it gain 3 people. Grinds wheat: $5 a year extra for each farm.' },
  deepmine: { name: 'Deep Mine', from: 'mine', cost: LEVEL_UP_COST, months: 5, jobs: 7, pay: 6, output: 2, help: '7 jobs that pay $6 a year each. Digs up as much as 2 mines.' },
  greenhouse: { name: 'Greenhouse Farm', from: 'farm', cost: LEVEL_UP_COST, months: 4, jobs: 7, pay: 7, output: 2, help: '7 jobs that pay $7 a year each. Grows as much wheat as 2 farms.' },
  market: { name: 'Market', from: 'shop', cost: LEVEL_UP_COST, months: 4, jobs: 7, pay: 7, help: '7 jobs that pay $7 a year each.' },
  grandpark: { name: 'Grand Park', from: 'park', cost: LEVEL_UP_COST, months: 3, boost: 3, help: 'Homes nearby gain 3 people. Withers next to a factory.' },
};
// What each building turns into when it levels up. The skill tree is a separate thing.
export const NEXT_LEVEL = Object.fromEntries(
  Object.entries(BUILDINGS).filter(([, { from }]) => from).map(([type, { from }]) => [from, type]),
);
// An upgraded building still counts as the kind it was.
export const kindOf = (type) => BUILDINGS[type]?.from ?? type;
export const CLEAR_COST = 10;

// City levels. A city's level comes from how many people live in it, and each level unlocks buildings.
// Level Up (the tool) is unlocked too. Everything not listed here is there from level 1.
export const CITY_LEVELS = [0, 12, 30, 60]; // people needed for levels 1, 2, 3, 4
export const UNLOCKS = {
  school: 2, library: 2, windmill: 2, mine: 2, waterwheel: 2, duplex: 2, lumbermill: 2, bandstand: 2,
  factory: 3, apartment: 3, clinic: 3, townhall: 3, levelup: 3,
  bank: 4,
};
export const unlockLevel = (tool) => UNLOCKS[tool] ?? 1;

export const isPark = (tile) => kindOf(tile?.type) === 'park';

// Upgrades in the skill tree. Each city buys its own and keeps them for the whole game. They don't use up a build.
// level: the city level that opens it. fork: a city picks only one upgrade of each fork.
// costs: new prices for things to build. jobs, people: more of them in that kind of building.
// harm: people its factories take from a home nearby. builds: more builds every turn.
// prices: an upgrade that can be bought again, one price a step. endless: only in a game with no last year.
export const UPGRADES = {
  paving: { name: 'Better Paving', level: 1, cost: 75, costs: { road: 5 }, help: 'Your roads and bridges cost $5 instead of $10.' },
  gardens: { name: 'Garden Homes', level: 2, cost: 75, fork: 'homes', people: { house: 1 }, short: '+1 person a house', help: 'Your houses have room for 1 more person.' },
  busy: { name: 'Busy Shops', level: 2, cost: 75, fork: 'homes', jobs: { shop: 2 }, short: '+2 jobs a shop', help: 'Your shops and markets have 2 more jobs.' },
  clean: { name: 'Clean Factories', level: 3, cost: 100, fork: 'factory', harm: 1, short: 'Take 1 person, not 2', help: 'Your factories take 1 person, not 2, from homes nearby.' },
  shifts: { name: 'Big Shifts', level: 3, cost: 100, fork: 'factory', jobs: { factory: 3 }, short: '+3 jobs a factory', help: 'Your factories have 3 more jobs.' },
  rooftop: { name: 'Rooftop Homes', level: 4, cost: 150, fork: 'tall', people: { apartment: 2 }, short: '+2 people in each', help: 'Your apartments have room for 2 more people.' },
  night: { name: 'Night Crew', level: 4, cost: 150, fork: 'tall', builds: 1, short: '4th build at 2x price', help: 'One more build every turn, the last one at double price. Roads still don\'t use a build.' },
  guild: { name: "Builders' Guild", level: 4, cost: 1000, prices: [1000, 2000, 4000], endless: true, builds: 1, short: '+1 build every turn', help: 'One more build every turn. It has 3 steps.' },
};

const owns = (state, player, id) => Boolean(state.upgrades[player]?.includes(id));

// The most an owned upgrade gives for `field` to this kind of building.
function bonus(state, player, field, kind) {
  return (state.upgrades[player] ?? []).reduce((sum, id) => sum + (UPGRADES[id][field]?.[kind] ?? 0), 0);
}

// The jobs in a building of this type, in this city.
export function jobsOf(state, type, player) {
  const { jobs } = BUILDINGS[type];
  return jobs ? jobs + bonus(state, player, 'jobs', kindOf(type)) : 0;
}

// How many times a city has bought an upgrade.
export const stepsOf = (state, player, id) => state.upgrades[player].filter((owned) => owned === id).length;

// Builds a city gets each turn.
export function buildsPerTurn(state, player = state.current) {
  return BUILDS_PER_TURN + state.upgrades[player].reduce((sum, id) => sum + (UPGRADES[id].builds ?? 0), 0);
}

// Dry land right next to the river.
export function isRiverside(index, map = null) {
  return !isWater(index, map) && neighbors(index).some((n) => isWater(n, map));
}

// Patches of land that only one kind of building fits on. count: how many are on each map.
// Scaled for a 64x64 map so both players can expand toward plenty of farms and mines.
export const LAND = {
  crops: { name: 'Crops', count: 18, hint: 'Crops grow here. A farm fits on them.' },
  coal: { name: 'Coal', count: 10, hint: 'There is coal here. A mine fits on it.' },
  iron: { name: 'Iron', count: 10, hint: 'There is iron here. A mine fits on it.' },
};
// A short tooltip for an empty resource tile: what it is and what fits on it.
export function landTip(kind) {
  if (!LAND[kind]) return '';
  return kind === 'crops' ? 'Crops: build a farm here.' : `${LAND[kind].name}: build a mine here.`;
}
// Patches are at least this many tiles from the main road.
export const PATCH_DISTANCE = 3;
// And at least this many steps from each other, so roads always fit between them.
export const PATCH_SPACING = 3;
// Extra yearly money for a factory that gets coal from one mine and iron from another.
export const SUPPLY_BONUS = 60;

// Small mountains block all building, roads too, until a player pays to demolish them.
export const MOUNTAINS = { count: 42, cost: 40 };
// One mountain in this many hides ore, which pays back part of the cost.
export const ORE_ODDS = 4;
export const ORES = {
  copper: { name: 'copper', worth: 10 },
  silver: { name: 'silver', worth: 20 },
  gold: { name: 'gold', worth: 30 },
};

// Trees and flowers that make the map prettier. They never get in the way: building there replaces them.
// count: how many tiles of each are on a new map.
export const PLANTS = {
  trees: { name: 'Trees', count: 240 },
  pines: { name: 'Pine trees', count: 140 },
  flowers: { name: 'Flowers', count: 180 },
};
// How long it takes a factory to wither what is next to it: plants fade away, parks stay but stop helping homes.
export const WITHER_MONTHS = 12;
// Yearly money a windmill or water wheel earns from each farm, by grinding its wheat.
export const GRIND_PAY = 5;
const MILLS = ['windmill', 'waterwheel'];

const MUSIC_RANGE = 3; // How far a bandstand is heard.
const HOME_SWING = 2;
// Schools, libraries and clinics each add this to nearby homes, up to MAX_EFFECTS of each kind.
export const CIVIC = ['school', 'library', 'clinic', 'townhall'];
const CIVIC_BOOST = 1;
const MAX_EFFECTS = 2;
const TAX_PER_PERSON = 2;

// Solo star goals, in points.
export const STAR_GOALS = [300, 600, 900];
// People to reach in a game with no last year.
export const ENDLESS_GOALS = [100, 200, 400, 800];

// Small repeatable number generator (mulberry32): the same seed always gives the same map.
function generator(seed) {
  let a = seed >>> 0;
  return (below) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) % below;
  };
}

const stepsBetween = (a, b) =>
  Math.abs((a % COLS) - (b % COLS)) + Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS));

// Scatters single tiles of crops, coal and iron over the dry land away from the main road.
export function makeLand(seed, map = null) {
  const { patchFits = () => true, ridges } = layoutOf(map);
  const pick = generator(seed);
  const kinds = Object.entries(LAND).flatMap(([kind, { count }]) => Array(count).fill(kind));
  for (;;) {
    const land = Array(COLS * ROWS).fill(null);
    let spots = land.map((_, index) => index)
      .filter((index) => !isWater(index, map) && Math.abs(Math.floor(index / COLS) - MAIN_ROAD) >= PATCH_DISTANCE
        && !ridges?.has(index) && patchFits(index % COLS, Math.floor(index / COLS)));
    for (const kind of kinds) {
      if (!spots.length) break;
      const spot = spots[pick(spots.length)];
      land[spot] = kind;
      spots = spots.filter((index) => stepsBetween(index, spot) >= PATCH_SPACING);
    }
    // Start over in the rare case that the first ones left no room for the rest.
    if (land.filter(Boolean).length === kinds.length) return land;
  }
}

// Can every patch get a road next to it without demolishing a mountain?
function patchesReachable(land, mountains, map) {
  const roads = new Set(firstRoads(map));
  for (const road of roads) {
    neighbors(road).filter((n) => !land[n] && !mountains[n]).forEach((n) => roads.add(n));
  }
  return land.every((kind, index) => !kind || neighbors(index).some((n) => roads.has(n)));
}

// Puts mountains on empty dry land, never touching each other. ore: what is hidden inside, if anything.
export function makeMountains(seed, land, map = null) {
  const { ridges = [], mountains: count = MOUNTAINS.count, mountainFits = () => true } = layoutOf(map);
  const pick = generator(seed + 1);
  const ores = Object.keys(ORES);
  const ore = () => (pick(ORE_ODDS) === 0 ? ores[pick(ores.length)] : null);
  const roads = new Set(firstRoads(map));
  for (;;) {
    const mountains = Array(COLS * ROWS).fill(null);
    for (const spot of ridges) mountains[spot] = { ore: ore() };
    let spots = land.map((_, index) => index)
      .filter((index) => !land[index] && !isWater(index, map) && !roads.has(index) && !mountains[index]
        && mountainFits(index % COLS, Math.floor(index / COLS)));
    for (let i = 0; i < count; i++) {
      const spot = spots[pick(spots.length)];
      mountains[spot] = { ore: ore() };
      spots = spots.filter((index) => stepsBetween(index, spot) > 1);
    }
    if (patchesReachable(land, mountains, map)) return mountains;
  }
}

// Scatters plants over the grass that is left. Each is { kind }, plus `withers`, the time it begins to wither, once a factory is near.
export function makePlants(seed, land, mountains, map = null) {
  const { plants: counts = {}, plantFits = () => true } = layoutOf(map);
  const roads = new Set(firstRoads(map));
  const pick = generator(seed ^ 0x5eed);
  const plants = Array(COLS * ROWS).fill(null);
  const free = plants.map((_, index) => index)
    .filter((index) => !isWater(index, map) && !land[index] && !mountains[index] && !roads.has(index));
  for (const [kind, { count }] of Object.entries(PLANTS)) {
    const spots = free.filter((index) => !plants[index] && plantFits(kind, index % COLS, Math.floor(index / COLS)));
    for (let i = 0; i < (counts[kind] ?? count) && spots.length; i++) {
      plants[spots.splice(pick(spots.length), 1)[0]] = { kind };
    }
  }
  return plants;
}

// Without a seed the land is all empty grass.
// endless: the game has no last year. map: the id of a named map, see LAYOUTS in maps.js.
export function newGame(mode, seed = null, { endless = false, map = null } = {}) {
  const { players } = MODES[mode];
  const land = seed === null ? Array(COLS * ROWS).fill(null) : makeLand(seed, map);
  const mountains = seed === null ? Array(COLS * ROWS).fill(null) : makeMountains(seed, land, map);
  const tiles = Array(COLS * ROWS).fill(null);
  for (const index of firstRoads(map)) tiles[index] = { type: 'road', owner: null };
  return {
    mode,
    endless,
    // Which named map this is (see maps.js), or null for a random one.
    map,
    // Like the bare land, a game without a seed has every building unlocked, which keeps tests simple.
    allUnlocked: seed === null,
    // The best level each city has reached. A city keeps it, even if its people later move away. See refreshLevels.
    levels: Array(players).fill(1),
    year: START_YEAR,
    month: 0,
    current: 0,
    buildsLeft: BUILDS_PER_TURN,
    money: Array(players).fill(START_MONEY),
    // Pay too small to make a whole dollar yet, in twelfths of a dollar.
    change: Array(players).fill(0),
    // The upgrades each city owns.
    upgrades: Array.from({ length: players }, () => []),
    tiles,
    // What is in the ground. It stays there under a building.
    land,
    mountains,
    plants: seed === null ? Array(COLS * ROWS).fill(null) : makePlants(seed, land, mountains, map),
    over: false,
  };
}

export function neighbors(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const found = [];
  if (row > 0) found.push(index - COLS);
  if (col < COLS - 1) found.push(index + 1);
  if (row < ROWS - 1) found.push(index + COLS);
  if (col > 0) found.push(index - 1);
  return found;
}

// The tiles all around this one, corners too.
function surrounding(index) {
  const row = Math.floor(index / COLS);
  const besides = (i) => neighbors(i).filter((n) => Math.floor(n / COLS) === Math.floor(i / COLS));
  const middle = [index, row > 0 ? index - COLS : null, row < ROWS - 1 ? index + COLS : null].filter((i) => i !== null);
  return middle.flatMap((i) => [i, ...besides(i)]).filter((i) => i !== index);
}

// Months since the game began.
const monthsPlayed = (state) => (state.year - START_YEAR) * MONTHS.length + state.month;

// Everything still being built is finished when the game ends, so a late build is never wasted.
export function isBuilt(state, tile) {
  return state.over || tile.ready === undefined || monthsPlayed(state) >= tile.ready;
}

// The type of building at work on this tile now, or null while a new one goes up.
// While it levels up, the old building keeps working.
export function working(state, tile) {
  if (!tile) return null;
  return isBuilt(state, tile) ? tile.type : tile.from ?? null;
}

// The same city with everything finished and every park next to a factory withered, to preview what a build will do.
export function whenFinished(state) {
  return { ...state, tiles: state.tiles.map((tile) => tile && {
    type: tile.type, owner: tile.owner, ...(tile.withers === undefined ? {} : { withers: -Infinity }),
  }) };
}

// How much of a building is done, from 0 to 1. monthPart is how much of this month has gone by.
export function progress(state, tile, monthPart = 0) {
  if (isBuilt(state, tile)) return 1;
  return Math.max(0, (monthsPlayed(state) + monthPart - tile.start) / (tile.ready - tile.start));
}

// How far the plant or park here has withered, from 0 (healthy) to 1 (plants are gone, parks are bare).
export function wither(state, index, monthPart = 0) {
  const start = (state.tiles[index] ?? state.plants[index])?.withers;
  if (start === undefined) return 0;
  return Math.min(1, Math.max(0, (monthsPlayed(state) + monthPart - start) / WITHER_MONTHS));
}

// The kind of plant that can be seen here, or null.
export function plantAt(state, index) {
  return state.plants[index] && wither(state, index) < 1 ? state.plants[index].kind : null;
}

const isFactory = (tile) => tile?.type === 'factory';

// Whether a factory here would make any plants or parks wither that are still healthy.
export function harmsGreenery(state, index) {
  return surrounding(index).some((i) => {
    const green = isPark(state.tiles[i]) ? state.tiles[i] : state.plants[i];
    return green && green.withers === undefined;
  });
}

// The tiles and plants after `tiles[index]` changed. Whatever is built on plants replaces them. A factory makes
// the plants and parks around it wither. With no factory around, parks and the plants that are left recover.
function spreadWither(state, changed, index, monthPart) {
  const tiles = changed.slice();
  const plants = state.plants.slice();
  const now = monthsPlayed(state) + monthPart;
  const nearFactory = (i) => surrounding(i).some((n) => isFactory(tiles[n]));
  if (tiles[index]) plants[index] = null;
  // A park starts to wither once it is ready, if a factory was there first.
  // One that levels up keeps withering from where it was.
  if (isPark(tiles[index]) && nearFactory(index)) {
    tiles[index] = { ...tiles[index], withers: state.tiles[index]?.withers ?? tiles[index].ready };
  }
  if (!isFactory(tiles[index]) && !isFactory(state.tiles[index])) return { tiles, plants };
  for (const i of surrounding(index)) {
    const park = isPark(tiles[i]);
    if (!park && (!plants[i] || wither(state, i, monthPart) === 1)) continue;
    const list = park ? tiles : plants;
    if (isFactory(tiles[index])) {
      // A park being levelled up is open already.
      list[i] = { withers: list[i].from ? now : Math.max(now, list[i].ready ?? 0), ...list[i] };
    } else if (!nearFactory(i)) {
      const { withers, ...healthy } = list[i];
      list[i] = healthy;
    }
  }
  return { tiles, plants };
}

// The tiles around this one where a building of this type changes homes.
// A water wheel and a cafe only reach the tiles they touch, a bandstand reaches furthest.
export function reach(type, index) {
  const kind = kindOf(type);
  if (kind === 'waterwheel' || kind === 'cafe') return neighbors(index);
  if (kind === 'bandstand') return around(index, MUSIC_RANGE);
  if (!['park', 'factory', ...CIVIC, 'windmill'].includes(kind)) return [];
  return around(index, EFFECT_RANGE);
}

// Every tile up to `range` steps away, corners too.
function around(index, range) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const found = [];
  for (let r = Math.max(0, row - range); r <= Math.min(ROWS - 1, row + range); r++) {
    for (let c = Math.max(0, col - range); c <= Math.min(COLS - 1, col + range); c++) {
      if (r !== row || c !== col) found.push(r * COLS + c);
    }
  }
  return found;
}

// The working buildings of this kind that reach a tile: upgraded ones too, but no parks that have withered.
function nearby(state, index, kind) {
  return reach(kind, index)
    .filter((n) => wither(state, n) < 1)
    .map((n) => working(state, state.tiles[n]))
    .filter((type) => type && kindOf(type) === kind);
}

const countNearby = (state, index, kind) => nearby(state, index, kind).length;

// People added by the best parks, mills, cafes or bandstands in reach, up to a limit.
function millBoost(state, index, kind) {
  return best(nearby(state, index, kind).map((type) => BUILDINGS[type].boost));
}

// Only the strongest few of one kind count.
const best = (amounts) => amounts.sort((a, b) => b - a).slice(0, MAX_EFFECTS).reduce((sum, amount) => sum + amount, 0);

// People the factories in reach take from a home. A city with Clean Factories has gentler ones.
function factoryHarm(state, index) {
  return best(reach('factory', index)
    .map((n) => state.tiles[n])
    .filter((tile) => working(state, tile) === 'factory')
    .map((tile) => (owns(state, tile.owner, 'clean') ? UPGRADES.clean.harm : HOME_SWING)));
}

export const isHome = (tile) => Boolean(tile && BUILDINGS[tile.type].people);

// How many people the home here has room for, also while it is still being built.
export function homeSize(state, index) {
  const tile = state.tiles[index];
  if (!isHome(tile)) return 0;
  const civic = CIVIC.reduce((sum, kind) => sum + Math.min(MAX_EFFECTS, countNearby(state, index, kind)), 0);
  return Math.max(0, BUILDINGS[tile.type].people + bonus(state, tile.owner, 'people', tile.type)
    + millBoost(state, index, 'park') - factoryHarm(state, index)
    + civic * CIVIC_BOOST + millBoost(state, index, 'windmill') + millBoost(state, index, 'waterwheel')
    + millBoost(state, index, 'cafe') + millBoost(state, index, 'bandstand'));
}

export function residents(state, index) {
  const tile = state.tiles[index];
  return isHome(tile) && isBuilt(state, tile) ? homeSize(state, index) : 0;
}

// Adds up the working buildings of this kind. Some upgraded ones count as more than one.
function output(state, kind, matches = () => true) {
  return state.tiles.reduce((sum, tile, index) => {
    const type = working(state, tile);
    return type && kindOf(type) === kind && matches(tile, index) ? sum + (BUILDINGS[type].output ?? 1) : sum;
  }, 0);
}

// How many trees that still stand are close enough for a lumber mill here.
export const treesNear = (state, index) => around(index, EFFECT_RANGE)
  .filter((n) => ['trees', 'pines'].includes(state.plants[n]?.kind) && wither(state, n) < 1).length;

// Working coal and iron mines on the whole map (a deep mine counts as 2), and how many of this player's factories get both.
// Cities share what they mine: each pair of mines supplies one factory in every city.
export function supply(state, player) {
  const coal = output(state, 'mine', (_, index) => state.land[index] === 'coal');
  const iron = output(state, 'mine', (_, index) => state.land[index] === 'iron');
  const factories = output(state, 'factory', (tile) => tile.owner === player);
  return { coal, iron, supplied: Math.min(coal, iron, factories) };
}

// True when one more factory for this player would get both coal and iron, and so earn the supply bonus.
export function nextFactorySupplied(state, player) {
  const { coal, iron } = supply(state, player);
  return Math.min(coal, iron) > output(state, 'factory', (tile) => tile.owner === player);
}

// Working farms on the whole map (a greenhouse farm counts as 2), and what this player's mills earn a year by grinding their wheat.
// Cities share the wheat: every mill grinds for every farm, whoever owns them.
export function grinding(state, player) {
  const farms = output(state, 'farm');
  const mills = state.tiles
    .filter((tile) => tile?.owner === player && MILLS.includes(kindOf(working(state, tile)))).length;
  return { farms, mills, income: farms * mills * GRIND_PAY };
}

// Better paid jobs fill up first.
const WORKPLACES = Object.values(BUILDINGS).filter(({ jobs }) => jobs).sort((a, b) => b.pay - a.pay);

// The last tally of each map. Paying a month, checking levels and drawing the cards all ask about the same city.
const tallies = new WeakMap();

// Everything income and score are made of, as labelled parts. Yearly income is the sum of the money parts, points the sum of the score parts.
export function incomeBreakdown(state, player) {
  const when = `${state.year}:${state.month}:${state.over}:${state.upgrades.join(';')}`;
  let last = tallies.get(state.tiles);
  if (last?.when !== when || last.land !== state.land) tallies.set(state.tiles, last = { when, land: state.land, players: [] });
  return (last.players[player] ??= tally(state, player));
}

function tally(state, player) {
  let people = 0;
  const ev = currentEvent(state);
  const open = new Map(WORKPLACES.map((building) => [building, 0]));
  let eventBonus = 0;
  state.tiles.forEach((tile, index) => {
    const type = working(state, tile);
    if (!type || tile.owner !== player) return;
    people += residents(state, index);
    const building = BUILDINGS[type];
    if (building.jobs) open.set(building, open.get(building) + jobsOf(state, type, player));
    if (ev && kindOf(type) === ev.target) eventBonus += ev.bonus;
  });
  let jobs = 0;
  let workers = 0;
  const pay = new Map();
  for (const [building, count] of open) {
    const hired = Math.min(people - workers, count);
    jobs += count;
    workers += hired;
    if (hired) pay.set(building.name, (pay.get(building.name) ?? 0) + hired * building.pay);
  }
  const money = [{ label: 'Taxes from homes', amount: people * TAX_PER_PERSON }];
  for (const [name, amount] of pay) money.push({ label: `Pay from ${name} jobs`, amount });
  money.push(
    { label: 'Mine bonus', amount: supply(state, player).supplied * SUPPLY_BONUS },
    { label: 'Grinding wheat', amount: grinding(state, player).income },
    { label: ev ? ev.title : 'Event bonus', amount: eventBonus },
  );
  const score = [
    { label: 'People x10', amount: people * 10 },
    { label: 'Workers x5', amount: workers * 5 },
  ];
  return {
    people, jobs, workers,
    money: money.filter(({ amount }) => amount),
    score: score.filter(({ amount }) => amount),
    income: money.reduce((sum, { amount }) => sum + amount, 0),
    points: score.reduce((sum, { amount }) => sum + amount, 0),
  };
}

export function stats(state, player) {
  const { people, jobs, workers, income, points } = incomeBreakdown(state, player);
  return { people, jobs, workers, income, score: points };
}

// owned: the upgrades of the city that pays.
export function costOf(tool, owned = []) {
  if (tool === 'clear') return CLEAR_COST;
  if (tool === 'levelup') return LEVEL_UP_COST;
  const upgrade = owned.find((id) => UPGRADES[id].costs?.[tool] !== undefined);
  return upgrade ? UPGRADES[upgrade].costs[tool] : BUILDINGS[tool].cost;
}

// Night Crew adds a build, and the last one of the turn costs double.
const atNight = (state) => state.buildsLeft === 1 && owns(state, state.current, 'night');

// What the current player pays for this tool now.
export function priceOf(state, tool) {
  return costOf(tool, state.upgrades[state.current]) * (usesBuild(tool) && atNight(state) ? 2 : 1);
}

export function canAfford(state, tool) {
  return state.money[state.current] >= priceOf(state, tool);
}

// How much more money the current player needs to buy this tool (0 when they can already).
export function moneyShort(state, tool) {
  return Math.max(0, priceOf(state, tool) - state.money[state.current]);
}

// Why the current player can't buy this upgrade, or null if they can.
// What the next step of this upgrade costs the current player.
export function upgradePrice(state, id) {
  const { cost, prices } = UPGRADES[id];
  return prices ? prices[Math.min(stepsOf(state, state.current, id), prices.length - 1)] : cost;
}

// Has the current player got all there is of this upgrade?
export function upgradeOwned(state, id) {
  return stepsOf(state, state.current, id) >= (UPGRADES[id].prices?.length ?? 1);
}

// The other half of a fork, if this city has picked it.
export function upgradeRival(state, id) {
  const { fork } = UPGRADES[id];
  return (fork && state.upgrades[state.current].find((other) => other !== id && UPGRADES[other].fork === fork)) || null;
}

export function upgradeProblem(state, id) {
  if (state.over) return 'The game is over.';
  const { name, level, endless } = UPGRADES[id];
  if (upgradeOwned(state, id)) return `You already have ${name}.`;
  const rival = upgradeRival(state, id);
  if (rival) return `You picked ${UPGRADES[rival].name}, so ${name} is closed for this game.`;
  if (endless && !state.endless) return `${name} is only for a game with no last year.`;
  if (cityLevel(state, state.current) < level) {
    return `${name} unlocks at city level ${level}, when ${CITY_LEVELS[level - 1]} people live in your city.`;
  }
  const price = upgradePrice(state, id);
  if (state.money[state.current] < price) return `You need $${price} for ${name}.`;
  return null;
}

export function buyUpgrade(state, id) {
  const reason = upgradeProblem(state, id);
  if (reason) return { ok: false, reason };
  const money = state.money.slice();
  money[state.current] -= upgradePrice(state, id);
  const upgrades = state.upgrades.slice();
  upgrades[state.current] = [...upgrades[state.current], id];
  // An extra build is there right away.
  return { ok: true, state: { ...state, money, upgrades, buildsLeft: state.buildsLeft + (UPGRADES[id].builds ?? 0) } };
}

// The level of a player's city, from 1 up to CITY_LEVELS.length.
// A city never loses a level: refreshLevels raises state.levels when the people grow, and this just reads it.
export function cityLevel(state, player) {
  return state.allUnlocked ? CITY_LEVELS.length : state.levels[player];
}

// Works out each city's level from its people (one scan of the map per city), keeping the best so far.
export function refreshLevels(state) {
  const levels = state.levels.map((best, player) => {
    const { people } = stats(state, player);
    return Math.max(best, CITY_LEVELS.filter((needed) => people >= needed).length);
  });
  return levels.every((level, player) => level === state.levels[player]) ? state : { ...state, levels };
}

// Why a player can't use this tool yet because their city is too small, or null.
export function lockedReason(state, tool, player = state.current) {
  const need = unlockLevel(tool);
  if (cityLevel(state, player) >= need) return null;
  const name = tool === 'levelup' ? 'Level Up' : BUILDINGS[tool].name;
  return `${name} unlocks at city level ${need}, when ${CITY_LEVELS[need - 1]} people live in your city.`;
}

// Simple R/C/I demand levels (0-100) showing what a city needs most, counting what is still being built.
export function demand(state, player) {
  const { people, jobs } = stats(whenFinished(state), player);
  let shops = 0;
  let factories = 0;
  state.tiles.forEach((tile) => {
    if (tile?.owner !== player) return;
    if (['shop', 'cafe'].includes(kindOf(tile.type))) shops++;
    if (tile.type === 'factory') factories++;
  });
  const clamp = (n) => Math.max(15, Math.min(100, Math.round(n)));
  if (people === 0 && jobs === 0) return { homes: 85, shops: 45, factories: 40 };
  const gap = jobs - people;
  const homes = clamp(55 + gap * 8);
  const shopsNeed = clamp(55 - gap * 7 + (factories - shops) * 14);
  const factoriesNeed = clamp(50 - gap * 7 + (shops - factories) * 12);
  return { homes, shops: shopsNeed, factories: factoriesNeed };
}

// Why this move is not allowed, or null if it is fine.
export function problemWith(state, tool, index) {
  if (state.over) return 'The game is over.';
  if (state.mountains[index]) {
    if (tool !== 'clear') return `A mountain is in the way. Clear can demolish it for $${MOUNTAINS.cost}.`;
    if (state.money[state.current] < MOUNTAINS.cost) return `Demolishing a mountain costs $${MOUNTAINS.cost}.`;
    return null; // Fine without builds left, because it does not use one.
  }
  if (state.buildsLeft < 1 && usesBuild(tool)) return 'No builds left. You get more next year. Roads are still fine.';
  const tile = state.tiles[index];

  if (tool === 'clear') {
    if (!tile) return 'There is nothing to clear here.';
    if (tile.type === 'road') return 'Roads are shared, so they stay.';
    if (tile.owner !== state.current) return 'That belongs to the other player.';
    if (!canAfford(state, tool)) return `Clearing costs $${priceOf(state, tool)}.`;
    return null;
  }

  if (tool === 'levelup') {
    const locked = lockedReason(state, tool);
    if (locked) return locked;
    if (!NEXT_LEVEL[kindOf(tile?.type)]) return 'Only a windmill, water wheel, mine, farm, shop or park can level up.';
    if (tile.owner !== state.current) return 'That belongs to the other player.';
    if (!isBuilt(state, tile)) return 'Wait until this is finished.';
    if (BUILDINGS[tile.type].from) return 'This is already at the top level.';
    if (!canAfford(state, tool)) return `Leveling up costs $${priceOf(state, tool)}.`;
    return null;
  }

  const building = BUILDINGS[tool];
  if (!building || building.from) return 'Pick something to build first.';
  const locked = lockedReason(state, tool);
  if (locked) return locked;
  if (building.once && state.tiles.some((other) => other?.type === tool && other.owner === state.current)) return `Your city has its ${building.name} already.`;
  if (tile) return 'That spot is taken.';
  if (building.riverside && !isRiverside(index, state.map)) return 'Water wheels go on land right beside the river.';
  if (isWater(index, state.map) && tool !== 'road') return 'Build a road here for a bridge.';
  const kind = state.land[index];
  if (building.on && !building.on.includes(kind)) {
    return tool === 'farm' ? 'Farms go on crops.' : 'Mines go on coal or iron.';
  }
  if (kind && !building.on) return LAND[kind].hint;
  if (!neighbors(index).some((n) => state.tiles[n]?.type === 'road')) {
    return building.on ? 'Build a road to this patch first.' : 'Build next to a road.';
  }
  if (building.trees && treesNear(state, index) < building.trees) return `A ${building.name} needs ${building.trees} trees within ${EFFECT_RANGE} tiles. Here: ${treesNear(state, index)}.`;
  if (!canAfford(state, tool)) return `You need $${priceOf(state, tool)} for that.`;
  return null;
}

const SEASON_TIPS = [
  'Winter: a quiet month. Plan roads for the spring.', 'Winter: save a little money for new homes.',
  'Spring: the best time to start a new farm.', 'Spring: parks and trees look their best now.',
  'Spring: shops do well when homes are close by.', 'Summer: warm days. Keep homes and jobs in balance.',
  'Summer: a library or school helps your city grow.', 'Summer: wheat is almost ready for the windmill.',
  'Autumn: harvest time. Farms and windmills pay well.', 'Autumn: upgrade a house to fit more people.',
  'Autumn: check that every home has a job nearby.', 'Winter is coming: spend your builds before the year ends.',
];

// A short, current hint for the status line, picked from the city's state: jobs first, then the next level, then the season.
// Pure, so the same state always gives the same words.
export function statusTip(state, player = state.current) {
  const { people, jobs } = stats(state, player);
  const level = cityLevel(state, player);
  if (people > 0 && jobs === 0) return 'Jobs: 0. Homes need work nearby. Build a shop, farm or factory.';
  if (people > 0 && people > jobs + 4) return `${people - jobs} people have no job. A shop, farm or factory by the road gives them work.`;
  if (level < CITY_LEVELS.length && people >= CITY_LEVELS[level] - 5) {
    const left = CITY_LEVELS[level] - people;
    return `Only ${left} more ${left === 1 ? 'person' : 'people'} to reach city level ${level + 1}!`;
  }
  if (people === 0) return 'Build a house beside the road to start your city.';
  return SEASON_TIPS[state.month % MONTHS.length];
}

// Fun town-newspaper milestones unlocked by a player's city.
export function milestones(state, player) {
  const { people } = stats(state, player);
  const open = state.tiles.filter((t) => t?.owner === player).map((t) => working(state, t)).filter(Boolean);
  const has = (kind) => open.some((type) => kindOf(type) === kind);
  const found = [];
  if (!state.allUnlocked) {
    for (let n = 2; n <= cityLevel(state, player); n++) {
      const opens = Object.keys(UNLOCKS).filter((id) => UNLOCKS[id] === n).map((id) => (id === 'levelup' ? 'Level Up' : BUILDINGS[id].name));
      found.push({ id: `citylevel${n}`, text: `Level ${n}! New: ${opens.join(', ')}.` });
    }
  }
  if (people >= 10) found.push({ id: 'pop10', text: 'Town News: 10 people live in the city!' });
  if (people >= 25) found.push({ id: 'pop25', text: 'Town News: 25 residents! The town is buzzing.' });
  // With no last year, a lone city has bigger goals to grow towards after the stars.
  if (state.endless && state.mode === 'solo') {
    for (const goal of ENDLESS_GOALS) {
      if (people >= goal) found.push({ id: `pop${goal}`, text: `Town News: ${goal} people now call your city home!` });
    }
  }
  if (has('shop')) found.push({ id: 'shop', text: 'Town News: First shop opened for business!' });
  if (has('cafe')) found.push({ id: 'cafe', text: 'Town News: The new cafe smells of fresh bread!' });
  if (has('bandstand')) found.push({ id: 'bandstand', text: 'Town News: The band plays its first tune!' });
  if (has('lumbermill')) found.push({ id: 'lumbermill', text: 'Town News: The lumber mill cuts its first planks!' });
  if (has('school')) found.push({ id: 'school', text: 'Town News: First school welcomed students!' });
  if (has('library')) found.push({ id: 'library', text: 'Town News: The new library lends its first book!' });
  if (has('townhall')) found.push({ id: 'townhall', text: 'Town News: The Town Hall clock strikes for the first time!' });
  if (has('clinic')) found.push({ id: 'clinic', text: 'Town News: The clinic opens its doors to keep everyone well!' });
  if (has('windmill')) found.push({ id: 'windmill', text: 'Town News: Clean windmill power is online!' });
  if (has('waterwheel')) found.push({ id: 'waterwheel', text: 'Town News: Hydro power from the river is online!' });
  if (open.some((type) => BUILDINGS[type].from)) found.push({ id: 'levelup', text: 'Town News: The first building has leveled up!' });
  if (grinding(state, player).income) found.push({ id: 'wheat', text: 'Town News: The first wheat is ground into flour!' });
  if (state.tiles.some((t, i) => t?.type === 'road' && isWater(i, state.map) && i !== MAIN_ROAD * COLS + RIVER_COL)) {
    found.push({ id: 'bridge', text: 'Town News: A new bridge crosses the river!' });
  }
  return found;
}

// Turns a mountain into empty land. found is the ore that was inside, or null.
function demolish(state, index) {
  const found = ORES[state.mountains[index].ore] ?? null;
  const mountains = state.mountains.slice();
  mountains[index] = null;
  const money = state.money.slice();
  money[state.current] += (found?.worth ?? 0) - MOUNTAINS.cost;
  return { ok: true, state: { ...state, mountains, money }, found };
}

// monthPart is how much of this month has gone by, from 0 to 1.
export function act(state, tool, index, monthPart = 0) {
  const reason = problemWith(state, tool, index);
  if (reason) return { ok: false, reason };
  if (state.mountains[index]) return demolish(state, index);
  const clearing = tool === 'clear';
  const tiles = state.tiles.slice();
  const from = tool === 'levelup' ? state.tiles[index].type : null;
  const type = from ? NEXT_LEVEL[from] : tool;
  tiles[index] = clearing ? null : { type, owner: tool === 'road' ? null : state.current };
  if (from) tiles[index].from = from;
  const months = BUILDINGS[type]?.months;
  if (months) {
    // Buildings open on the first of a month, so the month they start in counts as one.
    const now = monthsPlayed(state);
    tiles[index].start = now + monthPart;
    tiles[index].ready = now + months;
  }
  const money = state.money.slice();
  money[state.current] -= priceOf(state, tool);
  return { ok: true, state: { ...state, ...spreadWither(state, tiles, index, monthPart), money, buildsLeft: state.buildsLeft - (usesBuild(tool) ? 1 : 0) } };
}

// Players share each year equally: a solo turn is 12 months, a 2 player turn is 6.
const turnLength = (mode) => MONTHS.length / MODES[mode].players;

// Months until the current turn ends, counting the one being played.
export function monthsLeft(state) {
  return turnLength(state.mode) * (state.current + 1) - state.month;
}

// Every city gets a twelfth of its yearly income each month, also while the other player builds.
function payMonth(state) {
  const owed = state.change.map((change, player) => change + stats(state, player).income);
  return {
    ...state,
    money: state.money.map((money, player) => money + Math.floor(owed[player] / MONTHS.length)),
    change: owed.map((twelfths) => twelfths % MONTHS.length),
  };
}

export function advanceMonth(state) {
  if (state.over) return state;
  const paid = refreshLevels(payMonth(state));
  if (monthsLeft(paid) > 1) return { ...paid, month: paid.month + 1 };
  return endTurn(paid);
}

export function endTurn(state) {
  if (state.over) return state;
  const { players, years } = MODES[state.mode];
  const current = (state.current + 1) % players;
  const year = current === 0 ? state.year + 1 : state.year;
  // A game only ends when a year does, so both players have had the same number of turns.
  if (current === 0 && (state.finishing || (!state.endless && year >= START_YEAR + years))) {
    return { ...state, buildsLeft: 0, over: true };
  }
  const month = current * turnLength(state.mode);
  return { ...state, current, year, month, buildsLeft: buildsPerTurn(state, current) };
}

// Asks an endless 2 player game to end after Red's turn.
export function finishGame(state) {
  if (state.over || !state.endless || state.mode !== 'duo') return state;
  return { ...state, finishing: true };
}

// Carries on with a finished game, with no last year. The stars or the winner stay in `record`,
// the next year starts in January, and what was still being built when the game ended stays finished.
export function keepPlaying(state) {
  if (!state.over) return state;
  const tiles = state.tiles.map((tile) => {
    if (tile?.ready === undefined) return tile;
    const { start, ready, from, ...done } = tile;
    return done;
  });
  const { stars, winner } = result(state);
  return refreshLevels({
    ...state, tiles, over: false, endless: true, finishing: false,
    record: state.record ?? (state.mode === 'solo' ? { stars } : { winner }),
    year: state.year + 1, month: 0, current: 0, buildsLeft: buildsPerTurn(state, 0),
  });
}

export function result(state) {
  const scores = state.money.map((_, player) => stats(state, player).score);
  if (state.mode === 'solo') {
    return { scores, stars: STAR_GOALS.filter((goal) => scores[0] >= goal).length };
  }
  const winner = scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1;
  return { scores, winner };
}

export const MAP_SEEDS = [
  { id: 'random', label: 'Random', seed: null },
  { id: 'valley', label: 'Twin Valley', seed: 279 },
  { id: 'creek', label: 'Quiet Creek', seed: 338 },
  { id: 'crossing', label: 'Busy Crossing', seed: 338 },
];

export const EVENTS = [
  { id: 'festival', title: 'Sunny Festival', target: 'shop', bonus: 20, text: 'Sunny Festival! Every shop earns +$20/yr.' },
  { id: 'harvest', title: 'Bumper Harvest', target: 'farm', bonus: 20, text: 'Bumper Harvest! Every farm earns +$20/yr.' },
  { id: 'windy', title: 'Windy Year', target: 'windmill', bonus: 20, text: 'Windy Year! Every windmill earns +$20/yr.' },
];

// Friendly seasonal event every 3rd year starting in Year 2 (1901).
export function currentEvent(state) {
  const offset = state.year - START_YEAR;
  if (offset < 1 || (offset - 1) % 3 !== 0) return null;
  return EVENTS[Math.floor((offset - 1) / 3) % EVENTS.length];
}

export const UPGRADE_COST = BUILDINGS.apartment.cost - BUILDINGS.house.cost;
export const houseUpgradePrice = (state) => UPGRADE_COST * (atNight(state) ? 2 : 1);

export function upgradeHouse(state, index, monthPart = 0) {
  if (state.over) return { ok: false, reason: 'The game is over.' };
  if (state.buildsLeft < 1) return { ok: false, reason: 'No builds left this turn.' };
  const tile = state.tiles[index];
  if (!tile || tile.type !== 'house' || !isBuilt(state, tile)) {
    return { ok: false, reason: 'Only a finished house can upgrade.' };
  }
  if (tile.owner !== state.current) return { ok: false, reason: 'That belongs to the other player.' };
  const price = houseUpgradePrice(state);
  if (state.money[state.current] < price) return { ok: false, reason: `Upgrading costs $${price}.` };
  const tiles = state.tiles.slice();
  const now = monthsPlayed(state);
  const extraMonths = Math.max(1, BUILDINGS.apartment.months - BUILDINGS.house.months);
  tiles[index] = { type: 'apartment', owner: state.current, start: now + monthPart, ready: now + extraMonths };
  const money = state.money.slice();
  money[state.current] -= price;
  return { ok: true, state: { ...state, tiles, money, buildsLeft: state.buildsLeft - 1 } };
}
