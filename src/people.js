// Draws people walking between home and work. Each one goes to work, clocks out, sometimes stops
// to admire a sight, and goes home again. Just for show: the rules know nothing about them.

import { COLS, ROWS, working } from './game.js';
import { ISO, isoPoint } from './art.js';
import { commutes, route, sightsNear } from './streets.js';

const MAX_PEOPLE = 60; // Keeps big cities smooth on phones.
const SIGHT_CHANCE = 0.5;
const WALK_SPEED = 0.55; // Tiles a second.
const CROSS_SPEED = 0.95;
const SHIRTS = ['#d9532f', '#2e6bd9', '#e8b325', '#3d9970', '#8e5bb5', '#e07a9a', '#f2f0e6'];
const SKINS = ['#f3cfae', '#d9a273', '#a86f45', '#6f4629'];
const HAIR = ['#3a2a1e', '#7a4a26', '#d9b25f', '#1f1d1c', '#9a9a96'];

const between = (low, high) => low + Math.random() * (high - low);
const oneOf = (list) => list[Math.floor(Math.random() * list.length)];

function drawPerson() {
  const element = document.createElement('span');
  element.className = 'person inside';
  element.style.setProperty('--shirt', oneOf(SHIRTS));
  element.innerHTML = `<svg viewBox="0 0 12 24">
    <ellipse cx="6" cy="23" rx="4.6" ry="1.2" fill="#1f281c" opacity=".28"/>
    <path class="leg" stroke="#38445c" stroke-width="2.3" stroke-linecap="round" d="M4.9 15.5v6.3"/>
    <path class="leg" stroke="#2c364b" stroke-width="2.3" stroke-linecap="round" d="M7.1 15.5v6.3"/>
    <rect x="2.7" y="8.2" width="6.6" height="8.6" rx="2.6" fill="var(--shirt)" stroke="#273022" stroke-opacity=".45" stroke-width=".6"/>
    <circle cx="6" cy="4.8" r="3.5" fill="${oneOf(SKINS)}"/>
    <path fill="${oneOf(HAIR)}" d="M2.3 5.2a3.7 3.9 0 0 1 7.2-1.5C7.5 4.3 5.6 3.9 4.2 3.7 4 4.6 3.3 5.2 2.3 5.2z"/>
  </svg>`;
  return element;
}

// roadIsClear(a, b, seconds) says if no car comes by while someone crosses from a to b.
export function createPeople(layer, roadIsClear) {
  const walkers = new Map();
  let state = null;
  let view = 'flat';
  let lastFrame = 0;
  let running = false;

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
    const sights = Math.random() < SIGHT_CHANCE ? sightsNear(state, work, home) : [];
    if (sights.length) return setOff(walker, work, oneOf(sights), 'sight');
    return setOff(walker, work, home, 'home');
  }

  const toScreen = ({ col, row }) => {
    if (view !== 'iso') return { x: col / COLS, y: row / ROWS };
    const point = isoPoint(col, row);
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
    const seconds = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;
    const { clientWidth: width, clientHeight: height } = layer;
    if (!width) return; // In the menu, or hidden for people who prefer less motion.
    for (const [key, walker] of walkers) {
      move(walker, seconds);
      if (walker.retired && walker.element.classList.contains('inside')) {
        remove(key);
        continue;
      }
      if (!walker.position) continue;
      const { x, y } = toScreen(walker.position);
      walker.element.style.transform = `translate(${(x * width).toFixed(1)}px, ${(y * height).toFixed(1)}px)`;
      // In 2.5D, buildings further to the front cover people.
      const { points, step, position } = walker;
      const depth = points[step]?.depth ?? points[step - 1]?.depth ?? Math.floor(position.col) + Math.floor(position.row);
      walker.element.style.zIndex = view === 'iso' ? depth + 2 : 3;
    }
  }

  function remove(key) {
    walkers.get(key).element.remove();
    walkers.delete(key);
  }

  // Call after every change to the city. People who are out finish their walk if they still can.
  function sync(nextState, nextView) {
    state = nextState;
    view = nextView;
    const wanted = new Map(commutes(state)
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
      const element = drawPerson();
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
