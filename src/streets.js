// Where people live, work and walk. Pure functions only, like game.js, and just for show:
// nothing here changes money or points.

import { BUILDINGS, COLS, ROWS, isWater, residents, wither, working } from './game.js';

// Places people like to stop and admire on the way home.
export const SIGHTS = ['park', 'windmill', 'megaturbine', 'waterwheel', 'hydroplant'];
// A sight is nearby if stopping there makes the walk home at most this many tiles longer.
export const MAX_DETOUR = 6;

const SIDES = [0, 1, 2, 3]; // Up, right, down, left. Corner n is where side n starts, clockwise.
const SIDEWALK = 0.32; // From the middle of the road to the middle of the sidewalk, in tiles.
const DOOR_DEPTH = 0.12;
const CROSSING_COST = 1; // People would rather stay on their side of the road.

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
  const riverOnRight = ['waterwheel', 'hydroplant'].includes(state.tiles[index].type) && index % COLS < COLS - 1 && isWater(index + 1);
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
    if (!asSight) inside.depth = depth;
    else if (side === 0 && spot.x < 0.5) {
      // This way to the front leads behind a water wheel's house.
      curb.depth = depth;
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
  const best = new Map(); // Corner id (road tile * 4 + corner) to { cost, before, start }.
  const open = new Set();
  const reachCorner = (id, cost, before, start) => {
    if (best.has(id) && best.get(id).cost <= cost) return;
    best.set(id, { cost, before, start });
    open.add(id);
  };
  const pointOf = (id) => cornerPoint(Math.floor(id / 4), id % 4, sidewalk);

  for (const start of starts) {
    for (const corner of start.corners) {
      const id = start.road * 4 + corner;
      reachCorner(id, distance(start.inside, start.curb) + distance(start.curb, pointOf(id)), null, start);
    }
  }
  while (open.size) {
    let id = null;
    for (const other of open) if (id === null || best.get(other).cost < best.get(id).cost) id = other;
    open.delete(id);
    const tile = Math.floor(id / 4);
    const corner = id % 4;
    const { cost, start } = best.get(id);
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
      if (!best.has(id)) continue;
      const cost = best.get(id).cost + distance(pointOf(id), end.curb) + distance(end.curb, end.inside);
      if (!last || cost < last.cost) last = { id, end, cost };
    }
  }
  if (!last) return null;

  const corners = [];
  for (let id = last.id; id !== null; id = best.get(id).before) corners.unshift(id);
  const { start } = best.get(corners[0]);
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

// Who works where: one { home, work, nth } for each person with a job. Better paid jobs fill up
// first, as in the rules, and go to whoever lives closest. `nth` counts people with the same walk.
export function commutes(state) {
  const found = [];
  state.money.forEach((_, player) => {
    const mine = state.tiles.map((_, index) => index)
      .filter((index) => state.tiles[index]?.owner === player && working(state, state.tiles[index]));
    const building = (index) => BUILDINGS[working(state, state.tiles[index])];
    const homes = mine.map((index) => ({ index, free: residents(state, index) })).filter(({ free }) => free > 0);
    const places = mine.filter((index) => building(index).jobs)
      .sort((a, b) => building(b).pay - building(a).pay);
    for (const work of places) {
      let jobs = building(work).jobs;
      const near = homes.filter(({ free }) => free > 0)
        .map((home) => ({ home, length: route(state, home.index, work)?.length }))
        .filter(({ length }) => length !== undefined)
        .sort((a, b) => a.length - b.length);
      for (const { home } of near) {
        const hired = Math.min(jobs, home.free);
        for (let nth = 0; nth < hired; nth++) found.push({ home: home.index, work, nth });
        home.free -= hired;
        jobs -= hired;
      }
    }
  });
  return found;
}

// Finished sights, but no withered parks, that are on the way home from work, or only a little further.
export function sightsNear(state, work, home) {
  const straight = route(state, work, home);
  if (!straight) return [];
  return state.tiles.map((_, index) => index).filter((index) => {
    if (index === work || !SIGHTS.includes(working(state, state.tiles[index])) || wither(state, index) === 1) return false;
    const there = route(state, work, index, { toSight: true });
    const back = route(state, index, home, { fromSight: true });
    return there && back && there.length + back.length - straight.length <= MAX_DETOUR;
  });
}
