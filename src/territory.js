// Each city's territory: the land within REACH tiles of its buildings, drawn as a bold colored line
// with little posts, over the flat map or the 2.5D map. Pure functions, no DOM. The picture is drawn
// again only when the buildings change, so it costs nothing while the game runs.
import { COLS, ROWS } from './game.js';
import { ISO, isoPoint } from './art.js';

const REACH = 2;
const INK = '#2a2b2e';
const NEAR = 255;

// Who owns each tile of the map, as 0, 1, or -1 for nobody. A tile near both cities goes to the nearer one.
export function claims(tiles, players = 2) {
  const dist = Array.from({ length: players }, () => new Uint8Array(COLS * ROWS).fill(NEAR));
  tiles.forEach((tile, index) => {
    if (!tile || tile.owner == null || tile.owner >= players) return;
    const col = index % COLS;
    const row = Math.floor(index / COLS);
    for (let r = Math.max(0, row - REACH); r <= Math.min(ROWS - 1, row + REACH); r++) {
      for (let c = Math.max(0, col - REACH); c <= Math.min(COLS - 1, col + REACH); c++) {
        const spot = r * COLS + c;
        const d = Math.max(Math.abs(r - row), Math.abs(c - col));
        if (d < dist[tile.owner][spot]) dist[tile.owner][spot] = d;
      }
    }
  });
  const owner = new Int8Array(COLS * ROWS).fill(-1);
  for (let i = 0; i < owner.length; i++) {
    let best = NEAR;
    let tie = false;
    for (let p = 0; p < players; p++) {
      if (dist[p][i] < best) { best = dist[p][i]; owner[i] = p; tie = false; } else if (dist[p][i] === best && best < NEAR) tie = true;
    }
    if (tie) owner[i] = -1;
  }
  return owner;
}

// The outline of one player's land as closed loops of corner points [col, row] on the tile grid.
export function loops(owner, player) {
  const next = new Map(); // grid point -> the points a boundary edge leads to, going clockwise
  const key = (c, r) => r * (COLS + 1) + c;
  const link = (c1, r1, c2, r2) => {
    const k = key(c1, r1);
    if (!next.has(k)) next.set(k, []);
    next.get(k).push([c2, r2]);
  };
  const mine = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && owner[r * COLS + c] === player;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!mine(c, r)) continue;
      if (!mine(c, r - 1)) link(c, r, c + 1, r);
      if (!mine(c + 1, r)) link(c + 1, r, c + 1, r + 1);
      if (!mine(c, r + 1)) link(c + 1, r + 1, c, r + 1);
      if (!mine(c - 1, r)) link(c, r + 1, c, r);
    }
  }
  const result = [];
  for (const [startKey, outs] of next) {
    while (outs.length) {
      const points = [];
      let [c, r] = [startKey % (COLS + 1), Math.floor(startKey / (COLS + 1))];
      const first = [c, r];
      do {
        points.push([c, r]);
        const list = next.get(key(c, r));
        [c, r] = list.pop();
      } while (c !== first[0] || r !== first[1]);
      result.push(corners(points));
    }
  }
  return result;
}

// Drops the points in the middle of a straight run, so only the corners are left.
function corners(points) {
  const n = points.length;
  return points.filter((p, i) => {
    const a = points[(i + n - 1) % n];
    const b = points[(i + 1) % n];
    return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]);
  });
}

// A closed path through the corners with each one rounded off. `at` maps a tile-grid point to picture coordinates.
function roundedPath(loop, at) {
  const n = loop.length;
  const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let d = '';
  loop.forEach((p, i) => {
    const a = loop[(i + n - 1) % n];
    const b = loop[(i + 1) % n];
    const from = at(...mid(p, a, Math.min(0.45, 0.35 / Math.hypot(a[0] - p[0], a[1] - p[1]))));
    const to = at(...mid(p, b, Math.min(0.45, 0.35 / Math.hypot(b[0] - p[0], b[1] - p[1]))));
    const q = at(...p);
    d += `${i ? 'L' : 'M'}${from[0].toFixed(1)} ${from[1].toFixed(1)}Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}`;
  });
  return `${d}Z`;
}

// Small posts spread evenly along each straight side.
function postsOf(loop, at) {
  const out = [];
  loop.forEach((p, i) => {
    const b = loop[(i + 1) % loop.length];
    const length = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const count = Math.max(1, Math.round(length / 3));
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count;
      out.push(at(p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t));
    }
  });
  return out;
}

const COLORS = ['var(--blue, #3b638f)', 'var(--red, #b84a2f)'];

// The picture for the whole map, as an SVG string that fills the map. Empty when nobody owns anything.
export function territorySvg(tiles, players, iso) {
  const owner = claims(tiles, players);
  const at = iso ? (c, r) => { const p = isoPoint(c, r); return [p.x, p.y]; } : (c, r) => [c, r];
  // Line widths below are written for the 2.5D picture and scaled down for the flat one, where a tile is 1 unit.
  const w = (n) => (n * (iso ? 1 : 0.02)).toFixed(3);
  const post = iso ? 21 : 0.42;
  let body = '';
  for (let p = 0; p < players; p++) {
    const own = loops(owner, p);
    if (!own.length) continue;
    const d = own.map((loop) => roundedPath(loop, at)).join('');
    const posts = own.flatMap((loop) => postsOf(loop, at)).sort((a, b) => a[1] - b[1]);
    const color = COLORS[p];
    body += `<path d="${d}" fill="${color}" fill-opacity=".09" fill-rule="evenodd"/>`
      + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w(11.5)}" stroke-linejoin="round"/>`
      + `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w(7)}" stroke-linejoin="round"/>`
      + `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${p ? 0.7 : 0.3}" stroke-width="${w(1.6)}" stroke-linejoin="round"${p ? ` stroke-dasharray="${w(8)} ${w(8)}"` : ''}/>`;
    body += posts.map(([x, y]) => `<path d="M${x.toFixed(1)} ${y.toFixed(1)}v${-post}" stroke="${INK}" stroke-width="${w(9.4)}" stroke-linecap="round"/>`
      + `<path d="M${x.toFixed(1)} ${y.toFixed(1)}v${-post}" stroke="#d9b27a" stroke-width="${w(5)}" stroke-linecap="round"/>`
      + `<circle cx="${x.toFixed(1)}" cy="${(y - post).toFixed(1)}" r="${w(3.4)}" fill="${color}" stroke="${INK}" stroke-width="${w(1.5)}"/>`).join('');
  }
  if (!body) return '';
  const box = iso ? `0 0 ${ISO.viewW} ${ISO.viewH}` : `0 0 ${COLS} ${ROWS}`;
  return `<svg viewBox="${box}" preserveAspectRatio="none" aria-hidden="true" class="territory-svg">${body}</svg>`;
}
