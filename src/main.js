// Draws the game and turns clicks and key presses into moves.
// All rules live in game.js.

import {
  BUILDINGS, BUILDS_PER_TURN, CLEAR_COST, COLS, EFFECT_RANGE, MODES, MONTHS, ROWS, SECONDS_PER_MONTH, STAR_GOALS, START_YEAR,
  act, advanceMonth, homeSize, isBuilt, monthsLeft, newGame, problemWith, progress, residents, result, stats, undoTo,
} from './game.js';
import { meadow, menuDiorama, picture } from './art.js';

const $ = (id) => document.getElementById(id);
const CITY_NAMES = ['Blue City', 'Red City'];
const TICK_MS = 250;
const MONTH_MS = SECONDS_PER_MONTH * 1000;
const TOOLS = [...Object.keys(BUILDINGS), 'clear'];

let state = null;
let history = [];
let tool = 'house';
let focused = 0;
let hovered = null;
let fresh = []; // Tiles that just changed, which pop into view.
let message = '';
let monthMs = 0; // How much of the current month has gone by.
let lastTick = 0;
const drawn = []; // The HTML each tile shows now.

$('menu-scene').innerHTML = menuDiorama();

const tiles = Array.from({ length: COLS * ROWS }, (_, index) => {
  const tile = document.createElement('button');
  tile.type = 'button';
  tile.addEventListener('click', () => build(index));
  tile.addEventListener('focus', () => {
    moveFocus(index);
    setHovered(index);
  });
  tile.addEventListener('pointerenter', () => setHovered(index));
  tile.addEventListener('pointerleave', () => {
    if (hovered === index) setHovered(null);
  });
  $('map').append(tile);
  return tile;
});
$('map').addEventListener('pointerleave', () => setHovered(null));
$('map').style.setProperty('--cols', COLS);

const toolButtons = TOOLS.map((id, i) => {
  const { name, cost } = BUILDINGS[id] ?? { name: 'Clear', cost: CLEAR_COST };
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tool';
  button.title = `${helpFor(id)} (key ${i + 1})`;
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
  hovered = null;
  fresh = [];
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

function helpFor(id) {
  if (id === 'clear') return 'Removes one of your own buildings.';
  const { help, months } = BUILDINGS[id];
  return months ? `${help} Takes ${months} months to build.` : help;
}

function pickTool(id) {
  tool = id;
  message = helpFor(id);
  render();
}

function setHovered(index) {
  if (hovered === index) return;
  hovered = index;
  updateRangeHighlight();
}

function updateRangeHighlight() {
  tiles.forEach((el) => el.classList.remove('range-good', 'range-bad'));
  if (!state || state.over || hovered == null) return;
  if (tool !== 'park' && tool !== 'factory') return;
  if (problemWith(state, tool, hovered)) return;

  const col = hovered % COLS;
  const row = Math.floor(hovered / COLS);
  const cls = tool === 'park' ? 'range-good' : 'range-bad';
  for (let r = Math.max(0, row - EFFECT_RANGE); r <= Math.min(ROWS - 1, row + EFFECT_RANGE); r++) {
    for (let c = Math.max(0, col - EFFECT_RANGE); c <= Math.min(COLS - 1, col + EFFECT_RANGE); c++) {
      const idx = r * COLS + c;
      if (idx !== hovered) tiles[idx].classList.add(cls);
    }
  }
}

function build(index) {
  const move = act(state, tool, index, monthMs / MONTH_MS);
  if (move.ok) {
    const before = stats(state, state.current);
    const after = stats(move.state, state.current);
    history.push(state);
    state = move.state;
    fresh = [index];
    const tile = state.tiles[index];
    message = tile && !isBuilt(state, tile)
      ? `Building a ${BUILDINGS[tool].name.toLowerCase()}. It will be ready in ${readyMonth(tile)}.`
      : `Done${describeChange(before, after)}.`;
  } else {
    fresh = [];
    message = move.reason;
  }
  render();
}

const readyMonth = (tile) => MONTHS[tile.ready % MONTHS.length];

function describeChange(before, after) {
  const signed = (n) => (n > 0 ? `+${n}` : `${n}`);
  const changes = [];
  if (after.people !== before.people) changes.push(`${signed(after.people - before.people)} people`);
  if (after.jobs !== before.jobs) changes.push(`${signed(after.jobs - before.jobs)} jobs`);
  if (after.people < after.jobs) changes.push('some jobs need more people');
  else if (after.people > after.jobs) changes.push('some people need jobs');
  return changes.length ? `: ${changes.join(', ')}` : '';
}

function undo() {
  if (!history.length) return;
  state = undoTo(state, history.pop());
  fresh = [];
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
    renderProgress();
  }
}

function nextMonth() {
  const turnEnds = monthsLeft(state) === 1;
  const player = state.current;
  const { income } = stats(state, player);
  const before = state;
  state = advanceMonth(state);
  const opened = describeOpenings(before);
  if (!turnEnds) {
    if (opened) {
      message = opened;
      render();
    } else {
      renderClock();
      renderProgress();
    }
    return;
  }
  history = [];
  hovered = null;
  message = state.mode === 'duo'
    ? `${CITY_NAMES[player]} earned $${income}. ${CITY_NAMES[state.current]}, your turn.`
    : `Happy ${state.year}! Your city earned $${income}.`;
  if (opened) message += ` ${opened}`;
  if (state.over) message = 'That was the last year. Everything is finished!';
  render();
  if (state.over) showResult();
}

// Says which buildings were finished since the earlier state, and pops them into view.
function describeOpenings(before) {
  fresh = tiles.map((_, index) => index).filter((index) => {
    const tile = state.tiles[index];
    return tile && isBuilt(state, tile) && !isBuilt(before, tile);
  });
  return state.money.map((_, player) => {
    const names = fresh
      .filter((index) => state.tiles[index].owner === player)
      .map((index) => BUILDINGS[state.tiles[index].type].name.toLowerCase());
    if (!names.length) return '';
    const whose = state.mode === 'duo' ? `${CITY_NAMES[player]}'s` : 'Your';
    const what = names.length === 1 ? `${names[0]} is` : `${names.slice(0, -1).join(', ')} and ${names.at(-1)} are`;
    return `${whose} ${what} ready${describeChange(stats(before, player), stats(state, player))}.`;
  }).filter(Boolean).join(' ');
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
  renderProgress();
  updateRangeHighlight();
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
    const tag = active ? (state.mode === 'duo' ? 'Your turn' : 'Building') : state.over ? 'Finished' : 'Waiting';
    const pips = active
      ? `<span class="pips" aria-hidden="true">${Array.from(
          { length: BUILDS_PER_TURN },
          (_, i) => `<i class="pip${i < state.buildsLeft ? ' full' : ''}"></i>`,
        ).join('')}</span>`
      : '';
    const builds = active
      ? `${state.buildsLeft} of ${BUILDS_PER_TURN} builds left`
      : state.over ? 'All done' : 'Next up';
    return `
      <section class="player" data-player="${player}" ${active ? 'data-active' : ''}>
        <div class="player-head">
          <h2><span class="city-swatch" aria-hidden="true"></span>${name}</h2>
          <span class="status-tag">${tag}</span>
        </div>
        <p class="builds-row">${pips}<span>${builds}</span></p>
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
  const alt = (row + col) % 2 === 1;
  const allowed = !problemWith(state, tool, index);
  const people = residents(state, index);

  // Roads run off the edge of the map, so the town feels connected to the world.
  const links = [
    row > 0 && isRoad(index - COLS),
    col === COLS - 1 || isRoad(index + 1),
    row < ROWS - 1 && isRoad(index + COLS),
    col === 0 || isRoad(index - 1),
  ];

  const classes = ['tile'];
  if (alt) classes.push('alt');
  if (allowed) classes.push('allowed');
  if (fresh.includes(index)) classes.push('just-built');
  element.className = classes.join(' ');

  if (tile?.owner == null) delete element.dataset.player;
  else element.dataset.player = tile.owner;

  const ground = tile ? '' : meadow(index);
  const waiting = tile && !isBuilt(state, tile);
  const art = tile ? picture(tile.type, links, homeSize(state, index)) : '';
  const picked = waiting ? `<span class="site">
      <span class="plan">${art}</span><span class="rising">${art}</span>
    </span><span class="progress"><i></i><em></em></span>` : art;
  const count = tile?.type === 'house' && !waiting ? `<b>${people}</b>` : '';
  const ghost = allowed
    ? `<span class="ghost" data-player="${state.current}" aria-hidden="true">${picture(tool, links, 4)}</span>`
    : '';
  const nextHtml = ground + picked + count + ghost;
  if (drawn[index] !== nextHtml) {
    element.innerHTML = nextHtml;
    drawn[index] = nextHtml;
  }

  let label = tile ? BUILDINGS[tile.type].name : 'Empty land';
  if (waiting) label += `, being built, ready in ${readyMonth(tile)}`;
  else if (tile?.type === 'house') label += `, ${people} people`;
  if (tile?.owner != null && state.mode === 'duo') label += `, ${CITY_NAMES[tile.owner]}`;
  if (allowed) label += tool === 'clear' ? ', can clear' : ', can build';
  element.setAttribute('aria-label', `Row ${row + 1}, column ${col + 1}: ${label}`);
}

// Runs many times a second, so it only touches tiles that are being built.
function renderProgress() {
  state.tiles.forEach((tile, index) => {
    if (!tile || isBuilt(state, tile)) return;
    const percent = Math.floor(progress(state, tile, monthMs / MONTH_MS) * 100);
    tiles[index].style.setProperty('--done', `${percent}%`);
    tiles[index].querySelector('.progress em').textContent = `${percent}%`;
  });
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
