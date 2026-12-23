// Draws people walking between home and work. Each one goes to work, clocks out, sometimes stops
// to admire a sight, and goes home again. Just for show: the rules know nothing about them.

import { COLS, ROWS, working } from './game.js';
import { ISO, isoPoint } from './art.js';
import { rotatePoint } from './rotate.js';
import { commutesCached, route, sightsNearCached } from './streets.js';

const MAX_PEOPLE = 60; // Keeps big cities smooth on phones.
const SIGHT_CHANCE = 0.5;
const WALK_SPEED = 0.55; // Tiles a second.
const CROSS_SPEED = 0.95;
// Muted storybook outfits: coat, scarf, hat. The coat and hat are picked from the person's key.
const COATS = ['#c0674a', '#8da586', '#6b7f9e', '#e6d9b8', '#b8893f', '#7d5a6b'];
const SCARVES = ['#8da586', '#e6d9b8', '#c0674a', '#6b7f9e'];
const HATS = ['#2f3d5c', '#5a3b2e', '#3f4a3a', '#2f3d5c'];
const SKINS = ['#f3cfae', '#d9a273', '#a86f45', '#6f4629'];
const INK = '#2a2b2e';

const between = (low, high) => low + Math.random() * (high - low);
const oneOf = (list) => list[Math.floor(Math.random() * list.length)];

// A small stable number from a key, so the same person always looks the same.
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Chunky pawn: round head, wide coat, stubby legs, ink outline of constant 1px, small oval shadow.
function drawPerson(key) {
  const h = hash(key);
  const pick = (list, shift) => list[(h >>> shift) % list.length];
  const coat = pick(COATS, 0);
  const apron = coat === '#e6d9b8' ? '' : (h >>> 9) % 4 === 0 ? '<path d="M4.6 12.4h4.8l.5 5.2H4.1z" fill="#f1e8d0" stroke="#2a2b2e" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>' : '';
  const hat = (h >>> 12) % 3 === 0
    ? `<path d="M3 4.6a4 3.6 0 0 1 8 0z" fill="${pick(HATS, 15)}" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`
    : `<path d="M3.1 4.7a3.9 3.9 0 0 1 7.8 0c-1.6-1-4.6-1.4-7.8 0z" fill="${pick(['#3a2a1e', '#7a4a26', '#d9b25f', '#1f1d1c'], 18)}"/>`;
  const element = document.createElement('span');
  element.className = 'person inside';
  element.innerHTML = `<svg viewBox="0 0 14 22">
    <ellipse cx="7" cy="21" rx="5" ry="1.4" fill="rgba(30,35,30,.25)"/>
    <g class="bob">
      <path class="leg" stroke="${INK}" stroke-width="3" stroke-linecap="round" d="M5.2 17.6v2.2"/>
      <path class="leg" stroke="#4a4540" stroke-width="3" stroke-linecap="round" d="M8.8 17.6v2.2"/>
      <path d="M4.3 9.6h5.4c1.7 0 2.6 1.6 2.9 4l.4 4.2H1l.4-4.2c.3-2.400 1.200-4 2.900-4z" fill="${coat}" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
      ${apron}
      <path d="M3.9 9.2c1.800 1.100 4.400 1.100 6.200 0v1.800c-1.800 1-4.400 1-6.200 0z" fill="${pick(SCARVES, 5)}" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
      <circle cx="7" cy="5.2" r="4" fill="${pick(SKINS, 21)}" stroke="${INK}" stroke-width="1" vector-effect="non-scaling-stroke"/>
      ${hat}
      <circle cx="8.700" cy="5.800" r=".55" fill="${INK}"/>
    </g>
  </svg>`;
  return element;
}

// roadIsClear(a, b, seconds) says if no car comes by while someone crosses from a to b.
export function createPeople(layer, roadIsClear) {
  const walkers = new Map();
  let state = null;
  let view = 'flat';
  let turn = 0; // Quarter turns of the 2.5D map, see rotate.js.
  let lastFrame = 0;
  let running = false;
  // The layer's size, kept up to date by the browser: reading clientWidth every frame forces a layout.
  const size = { width: layer.clientWidth, height: layer.clientHeight };
  new ResizeObserver(() => {
    size.width = layer.clientWidth;
    size.height = layer.clientHeight;
  }).observe(layer);

  const isRoad = (index) => state.tiles[index]?.type === 'road';

  function goInside(walker, at) {
    walker.at = at;
    walker.needs = [];
    walker.element.classList.remove('walking', 'admiring');
    walker.element.classList.add('inside');
    walker.wait = at === 'home' ? between(3, 8) : between(5, 10);
  }

  function setOff(walker, from, to, goal) {
    const { sidewalk } = walker;
    const walk = route(state, from, to, { sidewalk, fromSight: walker.at === 'sight', toSight: goal === 'sight' });
    if (!walk) return goInside(walker, 'home');
    walker.at = 'walking';
    walker.goal = goal;
    walker.target = to;
    walker.points = walk.points;
    // People at the same sight stand a little apart.
    if (goal === 'sight') {
      const spot = walk.points.at(-1);
      walk.points[walk.points.length - 1] = { col: spot.col + between(-0.09, 0.09), row: spot.row + between(-0.07, 0.07) };
    }
    if (walker.position && from === walker.sight) walk.points[0] = walker.position;
    walker.step = 1;
    walker.position = { ...walk.points[0] };
    walker.needs = [...walk.roads, from, to].map((index) => [index, isRoad(index)]);
    walker.element.classList.remove('inside', 'admiring');
    walker.element.classList.add('walking');
  }

  function arrive(walker) {
    if (walker.goal !== 'sight') {
      goInside(walker, walker.goal);
      return;
    }
    walker.at = 'sight';
    walker.sight = walker.target;
    walker.wait = between(3, 4.5);
    walker.element.classList.remove('walking');
    walker.element.classList.add('admiring');
    face(walker, { col: (walker.sight % COLS) + 0.5, row: Math.floor(walker.sight / COLS) + 0.5 });
  }

  function leave(walker) {
    const { home, work, sight } = walker;
    if (walker.at === 'home') return setOff(walker, home, work, 'work');
    if (walker.at === 'sight') return setOff(walker, sight, home, 'home');
    const sights = Math.random() < SIGHT_CHANCE ? sightsNearCached(state, work, home) : [];
    if (sights.length) return setOff(walker, work, oneOf(sights), 'sight');
    return setOff(walker, work, home, 'home');
  }

  const toScreen = ({ col, row }) => {
    if (view !== 'iso') return { x: col / COLS, y: row / ROWS };
    const [rx, ry] = rotatePoint(col, row, turn, COLS);
    const point = isoPoint(rx, ry);
    return { x: point.x / ISO.viewW, y: point.y / ISO.viewH };
  };

  function face(walker, target) {
    const turn = toScreen(target).x - toScreen(walker.position).x;
    if (Math.abs(turn) > 0.001) walker.element.style.setProperty('--face', turn < 0 ? -1 : 1);
  }

  function move(walker, seconds) {
    if (walker.at !== 'walking') {
      walker.wait -= seconds;
      if (walker.wait <= 0) leave(walker);
      return;
    }
    const from = walker.points[walker.step - 1];
    const next = walker.points[walker.step];
    const left = Math.hypot(next.col - walker.position.col, next.row - walker.position.row);
    const atCurb = walker.position.col === from.col && walker.position.row === from.row;
    if (atCurb && next.crosses && !roadIsClear(from, next, left / CROSS_SPEED)) {
      walker.element.classList.remove('walking');
      return;
    }
    walker.element.classList.add('walking');
    face(walker, next);
    const stride = seconds * (next.crosses ? CROSS_SPEED : WALK_SPEED);
    if (stride < left) {
      walker.position.col += (next.col - walker.position.col) * (stride / left);
      walker.position.row += (next.row - walker.position.row) * (stride / left);
      return;
    }
    walker.position = { col: next.col, row: next.row };
    walker.step += 1;
    if (walker.step === walker.points.length) arrive(walker);
  }

  function frame(now) {
    if (!walkers.size) {
      running = false;
      return;
    }
    requestAnimationFrame(frame);
    // About 30 updates a second is smooth enough for walkers this small, and halves the repainting.
    if (now - lastFrame < 30) return;
    const seconds = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;
    const { width, height } = size;
    if (!width) return; // In the menu, or hidden for people who prefer less motion.
    for (const [key, walker] of walkers) {
      move(walker, seconds);
      if (walker.retired && walker.element.classList.contains('inside')) {
        remove(key);
        continue;
      }
      if (!walker.position) continue;
      if (walker.element.hasAttribute('data-off')) continue; // Nobody can see them: they still walk, but are not redrawn.
      const { x, y } = toScreen(walker.position);
      walker.element.style.transform = `translate(${(x * width).toFixed(1)}px, ${(y * height).toFixed(1)}px)`;
      // In 2.5D, buildings further to the front cover people.
      const { points, step, position } = walker;
      const spot = points[step]?.road ?? points[step - 1]?.road;
      const [dx, dy] = spot === undefined
        ? rotatePoint(Math.floor(position.col) + 0.5, Math.floor(position.row) + 0.5, turn, COLS)
        : rotatePoint((spot % COLS) + 0.5, Math.floor(spot / COLS) + 0.5, turn, COLS);
      const z = view === 'iso' ? Math.floor(dx) + Math.floor(dy) + 2 : 3;
      if (walker.z !== z) {
        walker.z = z;
        walker.element.style.zIndex = z;
      }
    }
  }

  function remove(key) {
    walkers.get(key).element.remove();
    walkers.delete(key);
  }

  // Call after every change to the city. People who are out finish their walk if they still can.
  function sync(nextState, nextView, nextTurn = 0) {
    state = nextState;
    view = nextView;
    turn = nextTurn;
    const wanted = new Map([...commutesCached(state)]
      .sort((a, b) => a.nth - b.nth) // Someone from every walk first, if there are too many people.
      .slice(0, MAX_PEOPLE)
      .map((commute) => [`${commute.home}-${commute.work}-${commute.nth}`, commute]));
    for (const [key, walker] of walkers) {
      walker.retired = !wanted.has(key);
      const stillThere = walker.needs.every(([index, wasRoad]) => working(state, state.tiles[index]) && isRoad(index) === wasRoad);
      if (!stillThere) goInside(walker, 'home');
    }
    for (const [key, { home, work }] of wanted) {
      if (walkers.has(key)) continue;
      const element = drawPerson(key);
      layer.append(element);
      walkers.set(key, {
        home, work, element, at: 'home', wait: between(0.3, 7), needs: [], points: [], step: 0, position: null,
        sidewalk: between(0.3, 0.35), // So people do not all walk in one line.
      });
    }
    if (walkers.size && !running) {
      running = true;
      lastFrame = performance.now();
      requestAnimationFrame(frame);
    }
  }

  function clear() {
    for (const key of [...walkers.keys()]) remove(key);
  }

  return { sync, clear };
}
