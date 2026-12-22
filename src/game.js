// The rules of Duo City. Pure functions only: no DOM, no timers, no randomness.
// Every action returns { ok, state } or { ok: false, reason } and never changes
// the state it was given, which is what makes undo and testing simple.

export const COLS = 10;
export const ROWS = 8;
export const BUILDS_PER_TURN = 3;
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
// from: this is the upgraded version of that building, and can only be made by upgrading one.
// output: how many farms or mines an upgraded one counts as.
export const UPGRADE_COST = 100;
export const BUILDINGS = {
  road: { name: 'Road', cost: 10, months: 0, help: 'Connects new land. Shared by everyone.' },
  house: { name: 'House', cost: 50, months: 3, people: 4, help: 'Home for 4. Likes parks, dislikes factories.' },
  apartment: { name: 'Apartment', cost: 140, months: 6, people: 8, help: 'Big home for 8. Likes parks, dislikes factories.' },
  shop: { name: 'Shop', cost: 80, months: 4, jobs: 3, pay: 7, help: '3 jobs that pay $7 a year each.' },
  factory: { name: 'Factory', cost: 100, months: 6, jobs: 6, pay: 5, help: '6 jobs that pay $5 a year each. Homes nearby lose 2 people.' },
  park: { name: 'Park', cost: 40, months: 2, help: 'Homes nearby gain 2 people.' },
  school: { name: 'School', cost: 90, months: 5, jobs: 2, pay: 4, help: '2 jobs ($4/yr). Homes nearby gain 1 person.' },
  windmill: { name: 'Windmill', cost: 70, months: 3, jobs: 1, pay: 6, boost: 1, help: '1 job ($6/yr). Clean power! Homes nearby gain 1 person. Grinds wheat: $5 a year extra for each farm.' },
  farm: { name: 'Farm', cost: 60, months: 3, jobs: 4, pay: 6, on: ['crops'], help: 'Goes on crops. 4 jobs that pay $6 a year each.' },
  mine: { name: 'Mine', cost: 70, months: 5, jobs: 4, pay: 5, on: ['coal', 'iron'], help: 'Goes on coal or iron. 4 jobs that pay $5 a year each. A coal mine and an iron mine together earn a factory $60 a year extra.' },
  bank: { name: 'Bank', cost: 250, months: 5, jobs: 4, pay: 5, help: '4 jobs that pay $5 a year each. Homes nearby stay the same.' },
  waterwheel: { name: 'Water Wheel', cost: 80, months: 4, jobs: 2, pay: 6, boost: 2, riverside: true, help: 'Goes beside the river. Hydro power! 2 jobs that pay $6 a year each. Homes right next to it gain 2 people. Grinds wheat: $5 a year extra for each farm.' },
  megaturbine: { name: 'Mega Turbine', from: 'windmill', cost: UPGRADE_COST, months: 4, jobs: 2, pay: 8, boost: 2, help: '2 jobs that pay $8 a year each. Homes nearby gain 2 people. Grinds wheat: $5 a year extra for each farm.' },
  hydroplant: { name: 'Hydro Plant', from: 'waterwheel', cost: UPGRADE_COST, months: 5, jobs: 4, pay: 7, boost: 3, help: '4 jobs that pay $7 a year each. Homes right next to it gain 3 people. Grinds wheat: $5 a year extra for each farm.' },
  deepmine: { name: 'Deep Mine', from: 'mine', cost: UPGRADE_COST, months: 5, jobs: 7, pay: 6, output: 2, help: '7 jobs that pay $6 a year each. Digs up as much as 2 mines.' },
  greenhouse: { name: 'Greenhouse Farm', from: 'farm', cost: UPGRADE_COST, months: 4, jobs: 7, pay: 7, output: 2, help: '7 jobs that pay $7 a year each. Grows as much wheat as 2 farms.' },
};
// What each building turns into when it is upgraded.
export const UPGRADES = Object.fromEntries(
  Object.entries(BUILDINGS).filter(([, { from }]) => from).map(([type, { from }]) => [from, type]),
);
// An upgraded building still counts as the kind it was.
const kindOf = (type) => BUILDINGS[type]?.from ?? type;
export const CLEAR_COST = 10;
export const RIVER_COL = 6;

export function isWater(index) {
  return index % COLS === RIVER_COL;
}

// Dry land right next to the river.
export function isRiverside(index) {
  return !isWater(index) && neighbors(index).some(isWater);
}

// Patches of land that only one kind of building fits on. count: how many are on each map.
// There are two of each, so both players can find some.
export const LAND = {
  crops: { name: 'Crops', count: 3, hint: 'Crops grow here. A farm fits on them.' },
  coal: { name: 'Coal', count: 2, hint: 'There is coal here. A mine fits on it.' },
  iron: { name: 'Iron', count: 2, hint: 'There is iron here. A mine fits on it.' },
};
// Patches are at least this many tiles from the main road.
export const PATCH_DISTANCE = 3;
// And at least this many steps from each other, so roads always fit between them.
export const PATCH_SPACING = 3;
// Extra yearly money for a factory that gets coal from one mine and iron from another.
export const SUPPLY_BONUS = 60;

// Yearly money a windmill or water wheel earns from each farm, by grinding its wheat.
export const GRIND_PAY = 5;
const MILLS = ['windmill', 'waterwheel'];

const HOME_SWING = 2;
const SCHOOL_BOOST = 1;
const MAX_EFFECTS = 2;
const TAX_PER_PERSON = 2;

// Solo star goals, in points.
export const STAR_GOALS = [300, 600, 900];

const mainRoad = Math.floor(ROWS / 2);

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
export function makeLand(seed) {
  const pick = generator(seed);
  const kinds = Object.entries(LAND).flatMap(([kind, { count }]) => Array(count).fill(kind));
  for (;;) {
    const land = Array(COLS * ROWS).fill(null);
    let spots = land.map((_, index) => index)
      .filter((index) => !isWater(index) && Math.abs(Math.floor(index / COLS) - mainRoad) >= PATCH_DISTANCE);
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

// Without a seed the land is all empty grass.
export function newGame(mode, seed = null) {
  const { players } = MODES[mode];
  const tiles = Array(COLS * ROWS).fill(null);
  for (let col = 0; col < COLS; col++) {
    tiles[mainRoad * COLS + col] = { type: 'road', owner: null };
  }
  return {
    mode,
    year: START_YEAR,
    month: 0,
    current: 0,
    buildsLeft: BUILDS_PER_TURN,
    money: Array(players).fill(START_MONEY),
    // Pay too small to make a whole dollar yet, in twelfths of a dollar.
    change: Array(players).fill(0),
    tiles,
    // What is in the ground. It stays there under a building.
    land: seed === null ? Array(COLS * ROWS).fill(null) : makeLand(seed),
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

// Months since the game began.
const monthsPlayed = (state) => (state.year - START_YEAR) * MONTHS.length + state.month;

// Everything still being built is finished when the game ends, so a late build is never wasted.
export function isBuilt(state, tile) {
  return state.over || tile.ready === undefined || monthsPlayed(state) >= tile.ready;
}

// The type of building at work on this tile now, or null while a new one goes up.
// During an upgrade the old building keeps working.
export function working(state, tile) {
  if (!tile) return null;
  return isBuilt(state, tile) ? tile.type : tile.from ?? null;
}

// The same city with everything finished, to preview what a build will do.
export function whenFinished(state) {
  return { ...state, tiles: state.tiles.map((tile) => tile && { type: tile.type, owner: tile.owner }) };
}

// How much of a building is done, from 0 to 1. monthPart is how much of this month has gone by.
export function progress(state, tile, monthPart = 0) {
  if (isBuilt(state, tile)) return 1;
  return Math.max(0, (monthsPlayed(state) + monthPart - tile.start) / (tile.ready - tile.start));
}

// The tiles around this one where a building of this type changes homes.
// A water wheel only reaches the tiles it touches, the others reach further.
export function reach(type, index) {
  const kind = kindOf(type);
  if (kind === 'waterwheel') return neighbors(index);
  if (!['park', 'factory', 'school', 'windmill'].includes(kind)) return [];
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const found = [];
  for (let r = Math.max(0, row - EFFECT_RANGE); r <= Math.min(ROWS - 1, row + EFFECT_RANGE); r++) {
    for (let c = Math.max(0, col - EFFECT_RANGE); c <= Math.min(COLS - 1, col + EFFECT_RANGE); c++) {
      if (r !== row || c !== col) found.push(r * COLS + c);
    }
  }
  return found;
}

// The working buildings of this kind that reach a tile, upgraded ones included.
function nearby(state, index, kind) {
  return reach(kind, index)
    .map((n) => working(state, state.tiles[n]))
    .filter((type) => type && kindOf(type) === kind);
}

const countNearby = (state, index, kind) => nearby(state, index, kind).length;

// People added by the best mills in reach, up to a limit.
function millBoost(state, index, kind) {
  const boosts = nearby(state, index, kind).map((type) => BUILDINGS[type].boost);
  return boosts.sort((a, b) => b - a).slice(0, MAX_EFFECTS).reduce((sum, boost) => sum + boost, 0);
}

export const isHome = (tile) => Boolean(tile && BUILDINGS[tile.type].people);

// How many people the home here has room for, also while it is still being built.
export function homeSize(state, index) {
  const tile = state.tiles[index];
  if (!isHome(tile)) return 0;
  const parks = Math.min(MAX_EFFECTS, countNearby(state, index, 'park'));
  const factories = Math.min(MAX_EFFECTS, countNearby(state, index, 'factory'));
  const schools = Math.min(MAX_EFFECTS, countNearby(state, index, 'school'));
  return Math.max(0, BUILDINGS[tile.type].people + HOME_SWING * (parks - factories)
    + schools * SCHOOL_BOOST + millBoost(state, index, 'windmill') + millBoost(state, index, 'waterwheel'));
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

// Working coal and iron mines on the whole map (a deep mine counts as 2), and how many of this player's factories get both.
// Cities share what they mine: each pair of mines supplies one factory in every city.
export function supply(state, player) {
  const coal = output(state, 'mine', (_, index) => state.land[index] === 'coal');
  const iron = output(state, 'mine', (_, index) => state.land[index] === 'iron');
  const factories = output(state, 'factory', (tile) => tile.owner === player);
  return { coal, iron, supplied: Math.min(coal, iron, factories) };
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

export function stats(state, player) {
  let people = 0;
  const open = new Map(WORKPLACES.map((building) => [building, 0]));
  state.tiles.forEach((tile, index) => {
    const type = working(state, tile);
    if (!type || tile.owner !== player) return;
    people += residents(state, index);
    const building = BUILDINGS[type];
    if (building.jobs) open.set(building, open.get(building) + building.jobs);
  });
  let jobs = 0;
  let workers = 0;
  let income = people * TAX_PER_PERSON + supply(state, player).supplied * SUPPLY_BONUS + grinding(state, player).income;
  for (const [{ pay }, count] of open) {
    const hired = Math.min(people - workers, count);
    jobs += count;
    workers += hired;
    income += hired * pay;
  }
  return { people, jobs, workers, income, score: people * 10 + workers * 5 };
}

const TOOL_COSTS = { clear: CLEAR_COST, upgrade: UPGRADE_COST };
export const costOf = (tool) => TOOL_COSTS[tool] ?? BUILDINGS[tool].cost;

export function canAfford(state, tool) {
  return state.money[state.current] >= costOf(tool);
}

// Simple R/C/I demand levels (0-100) showing what a city needs most, counting what is still being built.
export function demand(state, player) {
  const { people, jobs } = stats(whenFinished(state), player);
  let shops = 0;
  let factories = 0;
  state.tiles.forEach((tile) => {
    if (tile?.owner !== player) return;
    if (tile.type === 'shop') shops++;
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
  if (state.buildsLeft < 1) return 'No builds left. You get more next year.';
  const tile = state.tiles[index];

  if (tool === 'clear') {
    if (!tile) return 'There is nothing to clear here.';
    if (tile.type === 'road') return 'Roads are shared, so they stay.';
    if (tile.owner !== state.current) return 'That belongs to the other player.';
    if (!canAfford(state, tool)) return `Clearing costs $${CLEAR_COST}.`;
    return null;
  }

  if (tool === 'upgrade') {
    if (!UPGRADES[kindOf(tile?.type)]) return 'Only a windmill, water wheel, mine or farm can be upgraded.';
    if (tile.owner !== state.current) return 'That belongs to the other player.';
    if (!isBuilt(state, tile)) return 'Wait until this is finished.';
    if (BUILDINGS[tile.type].from) return 'This is already upgraded.';
    if (!canAfford(state, tool)) return `Upgrading costs $${UPGRADE_COST}.`;
    return null;
  }

  const building = BUILDINGS[tool];
  if (!building || building.from) return 'Pick something to build first.';
  if (tile) return 'That spot is taken.';
  if (building.riverside && !isRiverside(index)) return 'Water wheels go on land right beside the river.';
  if (isWater(index) && tool !== 'road') return 'Build a road here for a bridge.';
  const kind = state.land[index];
  if (building.on && !building.on.includes(kind)) {
    return tool === 'farm' ? 'Farms go on crops.' : 'Mines go on coal or iron.';
  }
  if (kind && !building.on) return LAND[kind].hint;
  if (!neighbors(index).some((n) => state.tiles[n]?.type === 'road')) {
    return building.on ? 'Build a road to this patch first.' : 'Build next to a road.';
  }
  if (!canAfford(state, tool)) return `You need $${building.cost} for that.`;
  return null;
}

// Fun town-newspaper milestones unlocked by a player's city.
export function milestones(state, player) {
  const { people } = stats(state, player);
  const open = state.tiles.filter((t) => t?.owner === player).map((t) => working(state, t)).filter(Boolean);
  const has = (kind) => open.some((type) => kindOf(type) === kind);
  const found = [];
  if (people >= 10) found.push({ id: 'pop10', text: 'Town News: 10 people live in the city!' });
  if (people >= 25) found.push({ id: 'pop25', text: 'Town News: 25 residents! The town is buzzing.' });
  if (has('shop')) found.push({ id: 'shop', text: 'Town News: First shop opened for business!' });
  if (has('school')) found.push({ id: 'school', text: 'Town News: First school welcomed students!' });
  if (has('windmill')) found.push({ id: 'windmill', text: 'Town News: Clean windmill power is online!' });
  if (has('waterwheel')) found.push({ id: 'waterwheel', text: 'Town News: Hydro power from the river is online!' });
  if (open.some((type) => BUILDINGS[type].from)) found.push({ id: 'upgrade', text: 'Town News: The first upgrade is finished!' });
  if (grinding(state, player).income) found.push({ id: 'wheat', text: 'Town News: The first wheat is ground into flour!' });
  if (state.tiles.some((t, i) => t?.type === 'road' && isWater(i) && i !== Math.floor(ROWS / 2) * COLS + RIVER_COL)) {
    found.push({ id: 'bridge', text: 'Town News: A new bridge crosses the river!' });
  }
  return found;
}

// monthPart is how much of this month has gone by, from 0 to 1.
export function act(state, tool, index, monthPart = 0) {
  const reason = problemWith(state, tool, index);
  if (reason) return { ok: false, reason };
  const clearing = tool === 'clear';
  const tiles = state.tiles.slice();
  const from = tool === 'upgrade' ? state.tiles[index].type : null;
  const type = from ? UPGRADES[from] : tool;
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
  money[state.current] -= costOf(tool);
  return { ok: true, state: { ...state, tiles, money, buildsLeft: state.buildsLeft - 1 } };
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
  const paid = payMonth(state);
  if (monthsLeft(paid) > 1) return { ...paid, month: paid.month + 1 };
  return endTurn(paid);
}

export function endTurn(state) {
  if (state.over) return state;
  const { players, years } = MODES[state.mode];
  const current = (state.current + 1) % players;
  const year = current === 0 ? state.year + 1 : state.year;
  if (year >= START_YEAR + years) return { ...state, buildsLeft: 0, over: true };
  const month = current * turnLength(state.mode);
  return { ...state, current, year, month, buildsLeft: BUILDS_PER_TURN };
}

export function result(state) {
  const scores = state.money.map((_, player) => stats(state, player).score);
  if (state.mode === 'solo') {
    return { scores, stars: STAR_GOALS.filter((goal) => scores[0] >= goal).length };
  }
  const winner = scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1;
  return { scores, winner };
}
