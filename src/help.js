// Play help: where a game's view starts, what a spot would give, and demand in plain words.
// Pure functions. Every number comes from the rules in game.js.
import {
  BUILDINGS, COLS, MOUNTAINS, NEXT_LEVEL, RIVER_COL, ROWS,
  act, harmsGreenery, homeSize, incomeBreakdown, isBuilt, isHome, jobsOf, kindOf, priceOf, whenFinished, working,
} from './game.js';
import { demandMood } from './hud.js';

const START_GAP = 4; // Tiles from the bridge to where a city with no buildings yet starts.

// The spot the view centres on: the middle of this city's buildings, or its own side of the bridge.
export function homeSpot(state, player) {
  let col = 0;
  let row = 0;
  let count = 0;
  state.tiles.forEach((tile, index) => {
    if (tile?.owner !== player) return; // Roads have no owner.
    col += index % COLS;
    row += Math.floor(index / COLS);
    count++;
  });
  if (count) return { col: col / count, row: row / count };
  return { col: RIVER_COL + (player === 1 ? START_GAP : -START_GAP), row: ROWS / 2 };
}

// How far each spot is from this city, in steps of fade: 0 near its buildings, 1 a little out, 2 far away.
export function spotFade(state, player) {
  const own = state.tiles.flatMap((tile, i) => (tile?.owner === player ? [[i % COLS, Math.floor(i / COLS)]] : []));
  if (!own.length) { const { col, row } = homeSpot(state, player); own.push([col, row]); }
  return (index) => {
    const [c, r] = [index % COLS, Math.floor(index / COLS)];
    const d = Math.min(...own.map(([x, y]) => Math.max(Math.abs(x - c), Math.abs(y - r))));
    return d <= 2 ? 0 : d <= 5 ? 1 : 2;
  };
}

const plural = (n, one, many = `${one}s`) => `${Math.abs(n)} ${Math.abs(n) === 1 ? one : many}`;
const signed = (n) => (n > 0 ? `+${n}` : `−${-n}`);

// What using `tool` on this spot would cost and give once everything is ready, or null if it is not allowed.
export function buildPreview(state, tool, index) {
  const move = act(state, tool, index);
  if (!move.ok) return null;
  // What is inside a mountain stays a secret, so its preview never looks at the result.
  if (state.mountains[index]) {
    return { title: `Clear the mountain · $${MOUNTAINS.cost}`, lines: ['Frees this land. There is no undo.'] };
  }
  const player = state.current;
  const tile = state.tiles[index];
  const clearing = tool === 'clear';
  const type = tool === 'levelup' ? NEXT_LEVEL[tile.type] : clearing ? tile.type : tool;
  const building = BUILDINGS[type];
  const price = `$${priceOf(state, tool)}`;
  const wait = !clearing && building.months ? ` · ready in ${plural(building.months, 'month')}` : '';
  const title = `${clearing ? 'Clear the ' : ''}${building.name} · ${price}${wait}`;
  if (type === 'road') return { title, lines: ['Lets you build beside it. Everyone can use it.', 'Does not use up a build.'] };

  const before = whenFinished(state);
  const after = whenFinished(move.state);
  const was = incomeBreakdown(before, player);
  const will = incomeBreakdown(after, player);
  const lines = [];
  if (!clearing && building.people) lines.push(`Room for ${plural(homeSize(after, index), 'person', 'people')}`);
  if (tool === 'levelup') {
    const more = will.jobs - was.jobs;
    if (more) lines.push(`${signed(more)} ${Math.abs(more) === 1 ? 'job' : 'jobs'}`);
  } else if (!clearing && building.jobs) {
    const jobs = jobsOf(state, type, player);
    const filled = will.workers - was.workers;
    const note = filled >= jobs ? '' : filled > 0 ? `, ${filled} filled for now` : ', empty until more people move in';
    lines.push(`${plural(jobs, 'job')}${note}`);
  }

  // Homes elsewhere that this makes bigger or smaller, per city.
  const change = { own: 0, other: 0 };
  after.tiles.forEach((home, i) => {
    if (i === index || !isHome(home)) return;
    change[home.owner === player ? 'own' : 'other'] += homeSize(after, i) - homeSize(before, i);
  });
  if (change.own) lines.push(`Your homes nearby: ${signed(change.own)} ${Math.abs(change.own) === 1 ? 'person' : 'people'}`);
  if (change.other) lines.push(`Other city's homes: ${signed(change.other)} ${Math.abs(change.other) === 1 ? 'person' : 'people'}`);

  const money = will.income - was.income;
  if (money) lines.push(`You earn $${Math.abs(money)} ${money > 0 ? 'more' : 'less'} a year`);
  else lines.push('No change in money for now');
  if (tool === 'factory' && harmsGreenery(state, index)) lines.push('Parks and trees next to it will wither');
  return { title, lines };
}

// How many of each building this city has: `built` ones at work and `coming` ones still going up.
// A levelled-up building counts as the kind it was, and once more under `levelup`.
// Roads are shared and stay for good, so `road` is how many were added to the first `startRoads`.
export function buildingCounts(state, player, startRoads = COLS) {
  const counts = { road: { built: -startRoads, coming: 0 } };
  const of = (id) => (counts[id] ??= { built: 0, coming: 0 });
  for (const tile of state.tiles) {
    if (!tile) continue;
    if (tile.type === 'road') { counts.road.built++; continue; }
    if (tile.owner !== player) continue;
    const done = isBuilt(state, tile);
    if (BUILDINGS[tile.type].from) of('levelup')[done ? 'built' : 'coming']++;
    of(kindOf(tile.type))[working(state, tile) ? 'built' : 'coming']++;
  }
  counts.road.built = Math.max(0, counts.road.built);
  return counts;
}

// The tab to point at while the demand hint says "soon": Work for factories, Town when it is only shops.
export function urgentTab(demand, locked = []) {
  const urgent = (kind) => !locked.includes(kind) && demandMood(demand[kind]) === 'high';
  return urgent('factories') ? 'work' : urgent('shops') ? 'town' : null;
}

const WANTS = { homes: 'People need homes', shops: 'People want shops', factories: 'Workers need factories' };
const WOULD_HELP = { homes: 'More homes would help', shops: 'A shop would help', factories: 'A factory would help' };

// The demand bars in one plain sentence. `locked` names the kinds this city cannot build yet.
export function demandAdvice(demand, locked = []) {
  const open = Object.keys(WANTS).filter((kind) => !locked.includes(kind));
  const urgent = open.filter((kind) => demandMood(demand[kind]) === 'high');
  if (urgent.length === 1) return WANTS[urgent[0]];
  if (urgent.length > 1) return `Build ${urgent.join(' or ')} soon`;
  const [best] = open.filter((kind) => demandMood(demand[kind]) === 'fine').sort((a, b) => demand[b] - demand[a]);
  return best ? WOULD_HELP[best] : 'Your town has enough for now';
}
