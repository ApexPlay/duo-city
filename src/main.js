// Draws the game and turns clicks and key presses into moves.
// All rules live in game.js.

import {
  BUILDINGS, BUILDS_PER_TURN, CLEAR_COST, COLS, MODES, MONTHS, ROWS, SECONDS_PER_MONTH, STAR_GOALS, START_YEAR,
  act, advanceMonth, monthsLeft, newGame, problemWith, residents, result, stats, undoTo,
} from './game.js';
import { picture } from './art.js';

const $ = (id) => document.getElementById(id);
const CITY_NAMES = ['Blue City', 'Red City'];
const TICK_MS = 250;
const MONTH_MS = SECONDS_PER_MONTH * 1000;
const TOOLS = [...Object.keys(BUILDINGS), 'clear'];

let state = null;
let history = [];
let tool = 'house';
let focused = 0;
let message = '';
let monthMs = 0; // How much of the current month has gone by.
let lastTick = 0;

const tiles = Array.from({ length: COLS * ROWS }, (_, index) => {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.addEventListener('click', () => build(index));
  tile.addEventListener('focus', () => moveFocus(index));
  $('map').append(tile);
  return tile;
});
$('map').style.setProperty('--cols', COLS);

const toolButtons = TOOLS.map((id, i) => {
  const { name, cost, help } = BUILDINGS[id] ?? {
    name: 'Clear', cost: CLEAR_COST, help: 'Removes one of your own buildings.',
  };
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tool';
  button.title = `${help} (key ${i + 1})`;
  button.innerHTML = `${picture(id)}<span>${name}</span><small>$${cost}</small>`;
  button.addEventListener('click', () => pickTool(id));
  $('tools').append(button);
  return button;
});

const monthMarks = MONTHS.map((name) => {
  const mark = document.createElement('span');
  mark.textContent = name[0];
  $('months').append(mark);
  return mark;
});

function start(mode) {
  state = newGame(mode);
  monthMs = 0;
  history = [];
  tool = 'house';
  message = 'Pick a building, then tap a bright spot beside the road.';
  $('menu').hidden = true;
  $('game').hidden = false;
  moveFocus((ROWS / 2 - 1) * COLS);
  render();
}

function showMenu() {
  $('game').hidden = true;
  $('menu').hidden = false;
}

function pickTool(id) {
  tool = id;
  message = BUILDINGS[id]?.help ?? 'Removes one of your own buildings.';
  render();
}

function build(index) {
  const move = act(state, tool, index);
  if (move.ok) {
    const before = stats(state, state.current);
    const after = stats(move.state, state.current);
    history.push(state);
    state = move.state;
    message = describeChange(before, after);
  } else {
    message = move.reason;
  }
  render();
}

function describeChange(before, after) {
  const signed = (n) => (n > 0 ? `+${n}` : `${n}`);
  const changes = [];
  if (after.people !== before.people) changes.push(`${signed(after.people - before.people)} people`);
  if (after.jobs !== before.jobs) changes.push(`${signed(after.jobs - before.jobs)} jobs`);
  if (after.people < after.jobs) changes.push('some jobs need more people');
  else if (after.people > after.jobs) changes.push('some people need jobs');
  return changes.length ? `Done: ${changes.join(', ')}.` : 'Done.';
}

function undo() {
  if (!history.length) return;
  state = undoTo(state, history.pop());
  message = 'Took that back.';
  render();
}

// Time stands still in the menu, behind a dialog, and while the page is out of sight.
function tick() {
  const now = performance.now();
  // A device waking from sleep can report a huge gap, which should not skip months.
  const passed = Math.min(now - lastTick, 1000);
  lastTick = now;
  if (!state || state.over || $('game').hidden || $('dialog').open || document.hidden) return;
  monthMs += passed;
  if (monthMs >= MONTH_MS) {
    monthMs -= MONTH_MS;
    nextMonth();
  } else {
    renderClock();
  }
}

function nextMonth() {
  const turnEnds = monthsLeft(state) === 1;
  const player = state.current;
  const { income } = stats(state, player);
  state = advanceMonth(state);
  if (!turnEnds) {
    renderClock();
    return;
  }
  history = [];
  message = state.mode === 'duo'
    ? `${CITY_NAMES[player]} earned $${income}. ${CITY_NAMES[state.current]}, your turn.`
    : `Happy ${state.year}! Your city earned $${income}.`;
  if (state.over) message = 'That was the last year.';
  render();
  if (state.over) showResult();
}

function showResult() {
  const { scores, stars, winner } = result(state);
  let title;
  let body;
  if (state.mode === 'solo') {
    title = ['A good first try!', 'A lovely town!', 'A busy city!', 'A superstar city!'][stars];
    const next = STAR_GOALS[stars];
    body = `
      <p class="stars" role="img" aria-label="${stars} of ${STAR_GOALS.length} stars">${
        STAR_GOALS.map((_, i) => `<span class="${i < stars ? 'won' : ''}">★</span>`).join('')}</p>
      <p>You scored ${scores[0]} points.${next ? ` The next star is at ${next}.` : ''}</p>`;
  } else {
    title = winner === null ? 'It is a tie!' : `${CITY_NAMES[winner]} wins!`;
    body = `<p>${CITY_NAMES.map((name, i) => `${name}: ${scores[i]} points`).join('<br>')}</p>`;
  }
  ask({ title, body, ok: 'Play again', cancel: 'Look at the map', onOk: () => start(state.mode) });
}

function ask({ title, body, ok, cancel, onOk }) {
  $('dialog-title').textContent = title;
  $('dialog-body').innerHTML = body;
  $('dialog-ok').textContent = ok;
  $('dialog-cancel').textContent = cancel;
  $('dialog-ok').onclick = () => {
    $('dialog').close();
    onOk();
  };
  $('dialog').showModal();
}

function quit() {
  if (state.over || (state.year === START_YEAR && state.current === 0 && !history.length)) {
    showMenu();
    return;
  }
  ask({
    title: 'Start a new game?',
    body: '<p>This city will be gone.</p>',
    ok: 'New game',
    cancel: 'Keep playing',
    onOk: showMenu,
  });
}

// Only one tile is in the tab order; arrow keys move between tiles.
function moveFocus(index) {
  tiles[focused].tabIndex = -1;
  focused = index;
  tiles[focused].tabIndex = 0;
}

function onMapKey(event) {
  const col = focused % COLS;
  const row = Math.floor(focused / COLS);
  const next = {
    ArrowUp: row > 0 && focused - COLS,
    ArrowDown: row < ROWS - 1 && focused + COLS,
    ArrowLeft: col > 0 && focused - 1,
    ArrowRight: col < COLS - 1 && focused + 1,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  if (next !== false) tiles[next].focus();
}

function render() {
  $('game').dataset.player = state.current;
  renderClock();
  $('message').textContent = message;
  renderPlayers();
  tiles.forEach(renderTile);
  toolButtons.forEach((button, i) => {
    button.setAttribute('aria-pressed', TOOLS[i] === tool);
    button.disabled = state.over;
  });
  $('undo').disabled = !history.length;
}

function renderClock() {
  $('date').textContent = `${MONTHS[state.month]} ${state.year}`;
  $('year').textContent = `Year ${state.year - START_YEAR + 1} of ${MODES[state.mode].years}`;

  const seconds = Math.ceil((monthsLeft(state) * MONTH_MS - monthMs) / 1000);
  const next = state.mode === 'duo' && state.current === 0 ? `${CITY_NAMES[1]}'s turn` : 'New year';
  $('countdown').textContent = state.over ? 'All years are done' : `${next} in ${seconds}s`;
  monthMarks.forEach((mark, month) => {
    mark.className = month < state.month || state.over ? 'past' : month === state.month ? 'now' : '';
  });
}

function renderPlayers() {
  $('players').innerHTML = state.money.map((money, player) => {
    const { people, jobs, income, score } = stats(state, player);
    const active = player === state.current && !state.over;
    const name = state.mode === 'duo' ? CITY_NAMES[player] : 'Your city';
    const builds = active
      ? `${state.buildsLeft} of ${BUILDS_PER_TURN} builds left`
      : state.over ? 'Finished' : 'Waiting';
    return `
      <section class="player" data-player="${player}" ${active ? 'data-active' : ''}>
        <h2>${name}</h2><p class="builds">${builds}</p>
        <dl>
          <div><dt>Money</dt><dd>$${money} <small>+$${income}</small></dd></div>
          <div><dt>People</dt><dd>${people}</dd></div>
          <div><dt>Jobs</dt><dd>${jobs}</dd></div>
          <div><dt>Points</dt><dd>${score}</dd></div>
        </dl>
      </section>`;
  }).join('');
}

function isRoad(index) {
  return state.tiles[index]?.type === 'road';
}

function renderTile(element, index) {
  const tile = state.tiles[index];
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const allowed = !problemWith(state, tool, index);
  const people = residents(state, index);

  // Roads run off the edge of the map, so the town feels connected to the world.
  const links = [
    row > 0 && isRoad(index - COLS),
    col === COLS - 1 || isRoad(index + 1),
    row < ROWS - 1 && isRoad(index + COLS),
    col === 0 || isRoad(index - 1),
  ];
  element.className = `tile${allowed ? ' allowed' : ''}`;
  if (tile?.owner == null) delete element.dataset.player;
  else element.dataset.player = tile.owner;

  const picked = tile ? picture(tile.type, links) : '';
  const count = tile?.type === 'house' ? `<b>${people}</b>` : '';
  if (element.innerHTML !== picked + count) element.innerHTML = picked + count;

  let label = tile ? BUILDINGS[tile.type].name : 'Empty land';
  if (tile?.type === 'house') label += `, ${people} people`;
  if (tile?.owner != null && state.mode === 'duo') label += `, ${CITY_NAMES[tile.owner]}`;
  if (allowed) label += tool === 'clear' ? ', can clear' : ', can build';
  element.setAttribute('aria-label', `Row ${row + 1}, column ${col + 1}: ${label}`);
}

document.querySelectorAll('[data-mode]').forEach((button) => {
  button.addEventListener('click', () => start(button.dataset.mode));
});
$('map').addEventListener('keydown', onMapKey);
$('undo').addEventListener('click', undo);
$('quit').addEventListener('click', quit);
$('dialog-cancel').addEventListener('click', () => $('dialog').close());
document.addEventListener('keydown', (event) => {
  if ($('game').hidden || $('dialog').open || state.over) return;
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const picked = TOOLS[Number(event.key) - 1];
  if (picked) pickTool(picked);
});
setInterval(tick, TICK_MS);
