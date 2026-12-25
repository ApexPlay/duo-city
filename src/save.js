// Turns a game into text to keep on this device, and back. Pure functions only.

import { BUILDINGS, COLS, LAND, MODES, ORES, PLANTS, ROWS, UPGRADES } from './game.js';
import { newScoreLog } from './chart.js';
import { LAYOUTS } from './maps.js';

export const SAVE_VERSION = 1;
const SIZE = COLS * ROWS;
export const NAME_MAX = 24;
// A town name as it is kept and shown: one tidy line, or '' for no name. It is only ever put on the page as text.
export const cleanName = (name) => (typeof name === 'string' ? [...name.replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim() : '');
const MAPS = ['tiles', 'land', 'mountains', 'plants'];

// Most of the map is empty, so only the spots with something on them are written down.
const shrink = (list) => list.flatMap((value, index) => (value ? [[index, value]] : []));

function grow(entries, fits) {
  const list = Array(SIZE).fill(null);
  for (const [index, value] of entries) {
    if (!Number.isInteger(index) || index < 0 || index >= SIZE || !fits(value)) throw new Error('bad map');
    list[index] = value;
  }
  return list;
}

const has = (object, key) => typeof key === 'string' && Object.hasOwn(object, key);
const FITS = {
  tiles: (tile) => has(BUILDINGS, tile?.type) && (tile.from === undefined || has(BUILDINGS, tile.from)),
  land: (kind) => has(LAND, kind),
  mountains: (mountain) => mountain?.ore === null || has(ORES, mountain?.ore),
  plants: (plant) => has(PLANTS, plant?.kind),
};

// game: { state, monthMs, scores, seen, eventYear, yearBook, name }. scores is the score log, seen the news already told.
export function pack({ state, ...rest }) {
  const small = { ...state };
  for (const name of MAPS) small[name] = shrink(state[name]);
  return JSON.stringify({ version: SAVE_VERSION, ...rest, state: small });
}

// The saved game, or null if the text is broken, or from a version of the game that saved differently.
export function unpack(text) {
  try {
    const { version, state: small, monthMs, scores, seen, eventYear, yearBook, name } = JSON.parse(text);
    if (version !== SAVE_VERSION || !has(MODES, small.mode)) return null;
    const { players } = MODES[small.mode];
    // Games saved before the named maps had their own shape don't say which map they are on: all had the straight river.
    const state = { ...small, map: small.map ?? null };
    for (const name of MAPS) state[name] = grow(small[name], FITS[name]);
    const whole = (n, below = Infinity) => Number.isInteger(n) && n >= 0 && n < below;
    const perCity = (list, fits) => Array.isArray(list) && list.length === players && list.every(fits);
    const good = (state.map === null || has(LAYOUTS, state.map)) && whole(state.year) && whole(state.month, 12) && whole(state.current, players) && whole(state.buildsLeft)
      && typeof state.over === 'boolean' && typeof state.endless === 'boolean'
      && perCity(state.money, Number.isFinite) && perCity(state.change, Number.isFinite)
      && perCity(state.levels, (level) => whole(level))
      && perCity(state.upgrades, (owned) => Array.isArray(owned) && owned.every((id) => has(UPGRADES, id)));
    if (!good) return null;
    // The chart and the news are extras: a game still loads without them.
    const chart = perCity(scores?.series, Array.isArray) && whole(scores.turns) && whole(scores.every) && scores.every > 0;
    return {
      state,
      monthMs: Number.isFinite(monthMs) && monthMs > 0 ? monthMs : 0,
      scores: chart ? scores : newScoreLog(players),
      seen: Array.isArray(seen) ? seen : [],
      eventYear: eventYear ?? null,
      ...(cleanName(name) ? { name: cleanName(name) } : {}),
      ...(perCity(yearBook?.earned, Number.isFinite) && perCity(yearBook.people, Number.isFinite) ? { yearBook } : {}),
    };
  } catch {
    return null;
  }
}
