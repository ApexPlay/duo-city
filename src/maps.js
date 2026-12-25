// The shape of the land: its size, where the water and the first roads are, and what is special about each named map.
// Pure data and functions, with no imports, so the rules in game.js can build on it.
// A saved game keeps only its map's id, so never change where the water of a released map is: add a new id instead.

export const COLS = 64;
export const ROWS = 64;
// Every map has a bridge where the main road (this row) crosses this column.
export const RIVER_COL = Math.floor(COLS * 0.56);
export const MAIN_ROAD = Math.floor(ROWS / 2);

const colOf = (index) => index % COLS;
const rowOf = (index) => Math.floor(index / COLS);
const all = Array.from({ length: COLS * ROWS }, (_, index) => index);
const pick = (test) => new Set(all.filter((index) => test(colOf(index), rowOf(index))));

// Quiet Creek: the column where the creek leaves each row. It walks sideways along a row to get there.
// It never touches itself, and runs straight down for a while at the bridge.
const CREEK = [
  37, 37, 36, 35, 33, 32, 31, 31, 32, 33, 34, 35, 36, 37, 37, 36,
  35, 34, 32, 31, 30, 30, 31, 31, 32, 32, 33, 33, 33, 34, 34, 35,
  35, 35, 36, 36, 37, 37, 37, 38, 38, 39, 39, 40, 40, 39, 38, 36,
  35, 34, 33, 33, 34, 35, 36, 37, 38, 39, 39, 38, 37, 35, 34, 34,
];
const creek = pick((col, row) => {
  const from = CREEK[Math.max(0, row - 1)];
  return col >= Math.min(from, CREEK[row]) && col <= Math.max(from, CREEK[row]);
});

// Twin Valley: two ridges along the main road, with gaps (passes) for roads and for the river.
const RIDGES = [MAIN_ROAD - 6, MAIN_ROAD + 6];
const WAVE = [0, 0, -1, -1, 0, 0, 0, 1, 1, 0];
const PASS_EVERY = 8;
const fromRidge = (col, row) => Math.min(...RIDGES.map((ridge, i) => Math.abs(row - ridge - WAVE[(col + i * 5) % WAVE.length])));
const ridges = pick((col, row) => {
  if (Math.abs(col - RIVER_COL) <= 1 || col % PASS_EVERY >= PASS_EVERY - 2) return false;
  // One tile thick, with a second row of peaks on the outer side here and there.
  return fromRidge(col, row) === 0 || (col % 4 !== 1 && Math.abs(row - MAIN_ROAD) > 6 && fromRidge(col, row) === 1);
});

// Busy Crossing: the second road, and the room around the place where the two meet.
export const CROSS_COL = RIVER_COL - 3;
const ROOM = 9;
const nearCrossing = (col, row) => Math.max(Math.abs(col - CROSS_COL), Math.abs(row - MAIN_ROAD)) <= ROOM;

const offRoad = (row, gap) => Math.abs(row - MAIN_ROAD) >= gap;

// What each named map does differently. Everything left out is as on a random map.
// water: the river tiles. crossCol: a second road along this column. narrow: the water is drawn as a creek. boats: false for none.
// ridges: tiles that are mountains. mountains: how many more are scattered. plants: how many of each kind.
// patchFits, mountainFits, plantFits: where those may go, on top of the usual rules.
export const LAYOUTS = {
  valley: {
    ridges,
    mountains: 0,
    plants: { trees: 90, pines: 230, flowers: 260 },
    patchFits: (col, row) => fromRidge(col, row) > 2,
    plantFits: (kind, col, row) => (kind === 'pines' ? fromRidge(col, row) <= 3 : fromRidge(col, row) > 1),
  },
  creek: {
    water: creek,
    narrow: true,
    boats: false,
    mountains: 14,
    plants: { trees: 360, pines: 230, flowers: 60 },
    plantFits: (kind, col, row) => kind === 'flowers' || offRoad(row, 2),
  },
  crossing: {
    crossCol: CROSS_COL,
    mountains: 30,
    plants: { trees: 150, pines: 60, flowers: 200 },
    patchFits: (col, row) => Math.abs(col - CROSS_COL) >= 3 && !nearCrossing(col, row),
    mountainFits: (col, row) => !nearCrossing(col, row),
    plantFits: (kind, col, row) => kind === 'flowers' || !nearCrossing(col, row),
  },
};
export const layoutOf = (map) => (map && Object.hasOwn(LAYOUTS, map) ? LAYOUTS[map] : {});

// map: the id of a named map, or nothing for the straight river of a random one.
export function isWater(index, map = null) {
  const { water } = layoutOf(map);
  return water ? water.has(index) : colOf(index) === RIVER_COL;
}

// The road tiles a new game starts with. The main road comes first.
export function firstRoads(map = null) {
  const { crossCol } = layoutOf(map);
  return all.filter((index) => rowOf(index) === MAIN_ROAD)
    .concat(all.filter((index) => colOf(index) === crossCol && rowOf(index) !== MAIN_ROAD));
}
