// Where people live, work and walk. Pure functions only, like game.js, and just for show:
// nothing here changes money or points.

import { BUILDINGS, COLS, ROWS, isWater, jobsOf, residents, wither, working } from './game.js';

// Places people like to stop and admire on the way home.
export const SIGHTS = ['park', 'windmill', 'megaturbine', 'waterwheel', 'hydroplant', 'grandpark', 'bandstand'];
// A sight is nearby if stopping there makes the walk home at most this many tiles longer.
export const MAX_DETOUR = 6;
// The most walks worked out at once.
export const MAX_WALKS = 150;

const SIDES = [0, 1, 2, 3]; // Up, right, down, left. Corner n is where side n starts, clockwise.
const SIDEWALK = 0.28; // From the middle of the road to the middle of the sidewalk, in tiles.
const DOOR_DEPTH = 0.12;
const CROSSING_COST = 1; // People would rather stay on their side of the road.

// Scratch tables for route(): the cost of reaching each corner, the corner before it, which entrance the walk
// began at, and the queue number of corners still waiting. A table slot only counts if its stamp is the current call's.
const SLOTS = COLS * ROWS * 4;
const bCost = new Float64Array(SLOTS);
const bBefore = new Int32Array(SLOTS);
const bStart = new Int16Array(SLOTS);
const bGen = new Uint32Array(SLOTS);
const qSeq = new Int32Array(SLOTS);
const qGen = new Uint32Array(SLOTS);
let gen = 0;

const opposite = (side) => (side + 2) % 4;
const isRoad = (state, index) => state.tiles[index]?.type === 'road';

function beside(index, side) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  if (side === 0) return row > 0 ? index - COLS : -1;
  if (side === 1) return col < COLS - 1 ? index + 1 : -1;
  if (side === 2) return row < ROWS - 1 ? index + COLS : -1;
  return col > 0 ? index - 1 : -1;
}

function cornerPoint(tile, corner, sidewalk = SIDEWALK) {
  return {
    col: (tile % COLS) + 0.5 + (corner === 1 || corner === 2 ? sidewalk : -sidewalk),
    row: Math.floor(tile / COLS) + 0.5 + (corner >= 2 ? sidewalk : -sidewalk),
  };
}

const distance = (a, b) => Math.hypot(a.col - b.col, a.row - b.row);

// The spot to admire a sight from: at the front, and on the dry side of a water wheel.
function sightSpot(state, index) {
  const riverOnRight = ['waterwheel', 'hydroplant'].includes(state.tiles[index].type) && index % COLS < COLS - 1 && isWater(index + 1, state.map);
  return { x: riverOnRight ? 0.12 : 0.88, y: 0.86 };
}

// Every way to step from the sidewalk to a building: into its door, or to the front of a sight.
function entrances(state, index, sidewalk, asSight) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const spot = asSight ? sightSpot(state, index) : { x: 0.5, y: 0.5 };
  return SIDES.filter((side) => isRoad(state, beside(index, side))).map((side) => {
    const road = beside(index, side);
    const upDown = side % 2 === 0;
    const sign = side === 0 || side === 3 ? -1 : 1;
    const curb = upDown
      ? { col: col + spot.x, row: row + 0.5 + sign * (1 - sidewalk) }
      : { col: col + 0.5 + sign * (1 - sidewalk), row: row + spot.y };
    const door = 0.5 + sign * (0.5 - DOOR_DEPTH);
    const inside = asSight ? { col: col + spot.x, row: row + spot.y }
      : upDown ? { col: curb.col, row: row + door } : { col: col + door, row: curb.row };
    // Doors at the back of a building are hidden behind it in 2.5D, so keep the depth of the road.
    const depth = (road % COLS) + Math.floor(road / COLS);
    const path = [curb, inside];
    if (!asSight) Object.assign(inside, { depth, road });
    else if (side === 0 && spot.x < 0.5) {
      // This way to the front leads behind a water wheel's house.
      Object.assign(curb, { depth, road });
      path.splice(1, 0, { col: curb.col, row: row + 0.78 });
    }
    const facing = opposite(side);
    return { road, inside, curb, path, corners: [facing, (facing + 1) % 4] };
  });
}

// The shortest walk between two buildings along the sidewalks, or null if no road joins them.
// In `points`, `crosses` marks a step over a road, and `depth` how far to the front it is in 2.5D. A sight is admired from outside, not entered.
export function route(state, from, to, { fromSight = false, toSight = false, sidewalk = SIDEWALK } = {}) {
  const starts = entrances(state, from, sidewalk, fromSight);
  const ends = entrances(state, to, sidewalk, toSight);
  // The best way found so far to each corner (id = road tile * 4 + corner), in tables that are reused between calls.
  gen += 1;
  const seen = (id) => bGen[id] === gen;
  // The corners still to visit, as a binary heap ordered by cost, then by when they were queued
  // (so ties go the way a first-come scan would). `seq` holds the queue number of each corner now waiting.
  const heap = [];
  const waiting = (id) => qGen[id] === gen && qSeq[id] >= 0;
  let queued = 0;
  const less = (a, b) => a.cost < b.cost || (a.cost === b.cost && a.n < b.n);
  const push = (item) => {
    let i = heap.push(item) - 1;
    while (i > 0) {
      const up = (i - 1) >> 1;
      if (!less(heap[i], heap[up])) break;
      [heap[i], heap[up]] = [heap[up], heap[i]];
      i = up;
    }
  };
  const pop = () => {
    const top = heap[0];
    const tail = heap.pop();
    if (heap.length) {
      heap[0] = tail;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && less(heap[l], heap[m])) m = l;
        if (r < heap.length && less(heap[r], heap[m])) m = r;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]];
        i = m;
      }
    }
    return top;
  };
  const reachCorner = (id, cost, before, start) => {
    if (seen(id) && bCost[id] <= cost) return;
    bGen[id] = gen;
    bCost[id] = cost;
    bBefore[id] = before;
    bStart[id] = start;
    if (!waiting(id)) {
      qGen[id] = gen;
      qSeq[id] = queued++;
    }
    push({ id, cost, n: qSeq[id] });
  };
  const pointOf = (id) => cornerPoint(Math.floor(id / 4), id % 4, sidewalk);
  // What it costs to get from a corner to the door, once the corner is reached.
  const endCosts = new Map();
  for (const end of ends) {
    for (const corner of end.corners) {
      const id = end.road * 4 + corner;
      endCosts.set(id, Math.min(endCosts.get(id) ?? Infinity, distance(pointOf(id), end.curb) + distance(end.curb, end.inside)));
    }
  }
  let cutoff = Infinity; // The cheapest whole walk found so far: nothing dearer than this can win.

  for (const start of starts) {
    for (const corner of start.corners) {
      const id = start.road * 4 + corner;
      reachCorner(id, distance(start.inside, start.curb) + distance(start.curb, pointOf(id)), -1, starts.indexOf(start));
    }
  }
  while (heap.length) {
    const { id, cost: popped } = pop();
    if (!waiting(id) || popped !== bCost[id]) continue; // An older, dearer entry.
    qSeq[id] = -1;
    if (popped > cutoff) break;
    const tile = Math.floor(id / 4);
    const corner = id % 4;
    const cost = bCost[id];
    const start = bStart[id];
    if (endCosts.has(id)) cutoff = Math.min(cutoff, cost + endCosts.get(id));
    const back = (corner + 3) % 4;
    // Along both sides that meet in this corner, to the next corner and to the next road.
    for (const [side, nextCorner, partner] of [[corner, (corner + 1) % 4, (corner + 3) % 4], [back, back, (back + 2) % 4]]) {
      const next = beside(tile, side);
      const crossing = next === -1 ? side % 2 === 1 : isRoad(state, next);
      reachCorner(tile * 4 + nextCorner, cost + 2 * sidewalk + (crossing ? CROSSING_COST : 0), id, start);
      if (isRoad(state, next)) reachCorner(next * 4 + partner, cost + 1 - 2 * sidewalk, id, start);
    }
  }

  let last = null;
  for (const end of ends) {
    for (const corner of end.corners) {
      const id = end.road * 4 + corner;
      if (!seen(id)) continue;
      const cost = bCost[id] + distance(pointOf(id), end.curb) + distance(end.curb, end.inside);
      if (!last || cost < last.cost) last = { id, end, cost };
    }
  }
  if (!last) return null;

  const corners = [];
  for (let id = last.id; id !== -1; id = bBefore[id]) corners.unshift(id);
  const start = starts[bStart[corners[0]]];
  const points = [
    ...start.path.toReversed(),
    ...corners.map((id, i) => ({
      ...pointOf(id),
      crosses: i > 0 && Math.floor(corners[i - 1] / 4) === Math.floor(id / 4),
    })),
    ...last.end.path,
  ];
  const length = points.slice(1).reduce((sum, point, i) => sum + distance(points[i], point), 0);
  return { points, length, roads: [...new Set(corners.map((id) => Math.floor(id / 4)))] };
}

// The homes to try for a workplace, closest walk first. A walk is never shorter than the straight
// line between the two tiles, so homes are measured nearest-first and the search stops once the
// walks found already fill every job and no home left to measure could come in ahead of them.
// How long a walk is depends only on where the roads are, so the lengths are remembered until a road changes:
// a big city would otherwise search every street again for every building and every month.
let lengths = new Map();
let lengthsFor = '';
function walkLength(state, from, to) {
  const pair = from * COLS * ROWS + to;
  let length = lengths.get(pair);
  if (length === undefined) lengths.set(pair, length = route(state, from, to)?.length ?? null);
  return length ?? undefined;
}

function nearest(state, work, homes, jobs) {
  const col = work % COLS;
  const row = Math.floor(work / COLS);
  const bound = (home) => Math.hypot(
    Math.max(0, Math.abs((home.index % COLS) - col) - 1),
    Math.max(0, Math.abs(Math.floor(home.index / COLS) - row) - 1),
  ) - 1e-9;
  const queue = homes.map((home, order) => ({ home, order, lower: bound(home) })).sort((a, b) => a.lower - b.lower || a.order - b.order);
  const measured = [];
  for (let i = 0; i < queue.length; i++) {
    const length = walkLength(state, queue[i].home.index, work);
    if (length !== undefined) measured.push({ home: queue[i].home, order: queue[i].order, length });
    const next = i + 1 < queue.length ? queue[i + 1].lower : Infinity;
    let room = 0;
    for (const { home, length: l } of measured) if (l < next) room += home.free;
    if (room >= jobs) break;
  }
  return measured.sort((a, b) => a.length - b.length || a.order - b.order);
}

// Who works where: one { home, work, nth } for each person with a job. Better paid jobs fill up
// first, as in the rules, and go to whoever lives closest. `nth` counts people with the same walk.
export function commutes(state) {
  const roads = state.tiles.map((tile) => (tile?.type === 'road' ? 1 : 0)).join('');
  if (roads !== lengthsFor) {
    lengthsFor = roads;
    lengths = new Map();
  }
  const found = [];
  // The walks are just for show, so a huge city only works out this many, shared fairly.
  const share = Math.floor(MAX_WALKS / state.money.length);
  state.money.forEach((_, player) => {
    let left = share;
    const mine = state.tiles.map((_, index) => index)
      .filter((index) => state.tiles[index]?.owner === player && working(state, state.tiles[index]));
    const building = (index) => BUILDINGS[working(state, state.tiles[index])];
    const homes = mine.map((index) => ({ index, free: residents(state, index) })).filter(({ free }) => free > 0);
    const places = mine.filter((index) => building(index).jobs)
      .sort((a, b) => building(b).pay - building(a).pay);
    for (const work of places) {
      if (!left) break;
      let jobs = Math.min(jobsOf(state, working(state, state.tiles[work]), player), left);
      const near = nearest(state, work, homes.filter(({ free }) => free > 0), jobs);
      for (const { home } of near) {
        const hired = Math.min(jobs, home.free);
        for (let nth = 0; nth < hired; nth++) found.push({ home: home.index, work, nth });
        home.free -= hired;
        jobs -= hired;
        left -= hired;
      }
    }
  });
  return found;
}

// The same walks as commutes(), remembered while nothing that decides them has changed. The picture is
// redrawn every month, but the city only changes when someone builds, so most calls cost one pass over the tiles.
let lastKey = '';
let lastWalks = [];
export function commutesCached(state) {
  const key = `${state.money.length}|${state.upgrades}|${state.tiles.map((tile, index) => (tile ? `${tile.owner}${working(state, tile)}${residents(state, index)}${tile.type === 'road' ? 'r' : wither(state, index) === 1 ? 'w' : ''}` : '')).join(',')}`;
  if (key !== lastKey) {
    lastWalks = commutes(state);
    lastKey = key;
    sightWalks = new Map();
  }
  return lastWalks;
}

// Finished sights, but no withered parks, that are on the way home from work, or only a little further.
export function sightsNear(state, work, home) {
  const straight = route(state, work, home);
  if (!straight) return [];
  const gap = (a, b) => Math.hypot(
    Math.max(0, Math.abs((a % COLS) - (b % COLS)) - 1),
    Math.max(0, Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS)) - 1),
  ) - 1e-9;
  return state.tiles.map((_, index) => index).filter((index) => {
    if (index === work || !SIGHTS.includes(working(state, state.tiles[index])) || wither(state, index) === 1) return false;
    // Walks are never shorter than the straight line, so a sight far off the way is skipped without a search.
    if (gap(work, index) + gap(index, home) > straight.length + MAX_DETOUR) return false;
    const there = route(state, work, index, { toSight: true });
    const back = route(state, index, home, { fromSight: true });
    return there && back && there.length + back.length - straight.length <= MAX_DETOUR;
  });
}

// The same answers as sightsNear(), remembered until the city changes (see commutesCached).
let sightWalks = new Map();
export function sightsNearCached(state, work, home) {
  const key = `${work}-${home}`;
  if (!sightWalks.has(key)) sightWalks.set(key, sightsNear(state, work, home));
  return sightWalks.get(key);
}
