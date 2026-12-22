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
export const BUILDINGS = {
  road: { name: 'Road', cost: 10, months: 0, help: 'Connects new land. Shared by everyone.' },
  house: { name: 'House', cost: 50, months: 3, help: 'Home for 4. Likes parks, dislikes factories.' },
  shop: { name: 'Shop', cost: 80, months: 4, jobs: 3, pay: 7, help: '3 jobs that pay $7 a year each.' },
  factory: { name: 'Factory', cost: 100, months: 6, jobs: 6, pay: 5, help: '6 jobs that pay $5 a year each. Homes nearby lose 2 people.' },
  park: { name: 'Park', cost: 40, months: 2, help: 'Homes nearby gain 2 people.' },
  school: { name: 'School', cost: 90, months: 5, jobs: 2, pay: 4, help: '2 jobs ($4/yr). Homes nearby gain 1 person.' },
  windmill: { name: 'Windmill', cost: 70, months: 3, jobs: 1, pay: 6, help: '1 job ($6/yr). Clean power! Homes nearby gain 1 person.' },
};
export const CLEAR_COST = 10;
export const RIVER_COL = 6;

export function isWater(index) {
  return index % COLS === RIVER_COL;
}

const HOME_BASE = 4;
const HOME_SWING = 2;
const SCHOOL_BOOST = 1;
const WINDMILL_BOOST = 1;
const MAX_EFFECTS = 2;
const TAX_PER_PERSON = 2;

// Solo star goals, in points.
export const STAR_GOALS = [300, 600, 900];

export function newGame(mode) {
  const { players } = MODES[mode];
  const tiles = Array(COLS * ROWS).fill(null);
  const mainRoad = Math.floor(ROWS / 2);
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

// The same city with everything finished, to preview what a build will do.
export function whenFinished(state) {
  return { ...state, tiles: state.tiles.map((tile) => tile && { type: tile.type, owner: tile.owner }) };
}

// How much of a building is done, from 0 to 1. monthPart is how much of this month has gone by.
export function progress(state, tile, monthPart = 0) {
  if (isBuilt(state, tile)) return 1;
  return Math.max(0, (monthsPlayed(state) + monthPart - tile.start) / (tile.ready - tile.start));
}

// Counts finished buildings only.
function countNearby(state, index, type) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  let count = 0;
  for (let r = Math.max(0, row - EFFECT_RANGE); r <= Math.min(ROWS - 1, row + EFFECT_RANGE); r++) {
    for (let c = Math.max(0, col - EFFECT_RANGE); c <= Math.min(COLS - 1, col + EFFECT_RANGE); c++) {
      const tile = state.tiles[r * COLS + c];
      if (tile?.type === type && isBuilt(state, tile)) count++;
    }
  }
  return count;
}

// How many people a home here has room for, also while it is still being built.
export function homeSize(state, index) {
  const parks = Math.min(MAX_EFFECTS, countNearby(state, index, 'park'));
  const factories = Math.min(MAX_EFFECTS, countNearby(state, index, 'factory'));
  const schools = Math.min(MAX_EFFECTS, countNearby(state, index, 'school'));
  const windmills = Math.min(MAX_EFFECTS, countNearby(state, index, 'windmill'));
  return Math.max(0, HOME_BASE + HOME_SWING * (parks - factories) + schools * SCHOOL_BOOST + windmills * WINDMILL_BOOST);
}

export function residents(state, index) {
  const tile = state.tiles[index];
  return tile?.type === 'house' && isBuilt(state, tile) ? homeSize(state, index) : 0;
}

export function stats(state, player) {
  let people = 0;
  let shopJobs = 0;
  let windmillJobs = 0;
  let factoryJobs = 0;
  let schoolJobs = 0;
  state.tiles.forEach((tile, index) => {
    if (tile?.owner !== player || !isBuilt(state, tile)) return;
    if (tile.type === 'house') people += residents(state, index);
    if (tile.type === 'shop') shopJobs += BUILDINGS.shop.jobs;
    if (tile.type === 'windmill') windmillJobs += BUILDINGS.windmill.jobs;
    if (tile.type === 'factory') factoryJobs += BUILDINGS.factory.jobs;
    if (tile.type === 'school') schoolJobs += BUILDINGS.school.jobs;
  });
  const jobs = shopJobs + windmillJobs + factoryJobs + schoolJobs;
  const workers = Math.min(people, jobs);
  // Better paid jobs fill up first: shop ($7), windmill ($6), factory ($5), school ($4).
  const shopWorkers = Math.min(workers, shopJobs);
  const afterShops = workers - shopWorkers;
  const windmillWorkers = Math.min(afterShops, windmillJobs);
  const afterWindmills = afterShops - windmillWorkers;
  const factoryWorkers = Math.min(afterWindmills, factoryJobs);
  const schoolWorkers = afterWindmills - factoryWorkers;
  const income =
    people * TAX_PER_PERSON +
    shopWorkers * BUILDINGS.shop.pay +
    windmillWorkers * BUILDINGS.windmill.pay +
    factoryWorkers * BUILDINGS.factory.pay +
    schoolWorkers * BUILDINGS.school.pay;
  return { people, jobs, workers, income, score: people * 10 + workers * 5 };
}

export const costOf = (tool) => (tool === 'clear' ? CLEAR_COST : BUILDINGS[tool].cost);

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

  const building = BUILDINGS[tool];
  if (!building) return 'Pick something to build first.';
  if (tile) return 'That spot is taken.';
  if (isWater(index) && tool !== 'road') return 'Build a road here for a bridge.';
  if (!neighbors(index).some((n) => state.tiles[n]?.type === 'road')) {
    return 'Build next to a road.';
  }
  if (!canAfford(state, tool)) return `You need $${building.cost} for that.`;
  return null;
}

// Fun town-newspaper milestones unlocked by a player's city.
export function milestones(state, player) {
  const { people } = stats(state, player);
  const has = (type) => state.tiles.some((t) => t?.owner === player && t.type === type && isBuilt(state, t));
  const found = [];
  if (people >= 10) found.push({ id: 'pop10', text: 'Town News: 10 people live in the city!' });
  if (people >= 25) found.push({ id: 'pop25', text: 'Town News: 25 residents! The town is buzzing.' });
  if (has('shop')) found.push({ id: 'shop', text: 'Town News: First shop opened for business!' });
  if (has('school')) found.push({ id: 'school', text: 'Town News: First school welcomed students!' });
  if (has('windmill')) found.push({ id: 'windmill', text: 'Town News: Clean windmill power is online!' });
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
  tiles[index] = clearing ? null : { type: tool, owner: tool === 'road' ? null : state.current };
  const months = BUILDINGS[tool]?.months;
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
