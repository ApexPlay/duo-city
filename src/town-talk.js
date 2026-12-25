// What the Mayor and the townspeople say. Everything here is worked out from the real state of the game: no text
// promises an effect the rules do not have. No browser needed, so all of it is tested.
import {
  BUILDINGS, CITY_LEVELS, CIVIC, COLS, ENDLESS_GOALS, STAR_GOALS, cityLevel, demand, isHome, isPark, kindOf, reach,
  residents, stats, whenFinished, wither, working,
} from './game.js';
import { MAX_WALKS, commutesCached, route } from './streets.js';

const FIRST = ['Ada', 'Bram', 'Cleo', 'Dov', 'Edda', 'Finn', 'Greta', 'Hugo', 'Ines', 'Jory', 'Kaya', 'Leif', 'Mina', 'Nico', 'Oona', 'Pim', 'Rosa', 'Sven', 'Tilda', 'Wim'];
const LAST = ['Applewhite', 'Birchley', 'Copperfold', 'Dunmere', 'Elmsworth', 'Fernhollow', 'Gullsby', 'Honeywick', 'Inkpen', 'Larkmoor', 'Millbrook', 'Nettlebee', 'Oatley', 'Pennywhistle', 'Quillby', 'Rookford', 'Snowdrift', 'Thimbleton'];

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
// The same person always has the same name.
export function townName(key) {
  const h = hash(key);
  return `${FIRST[h % FIRST.length]} ${LAST[(h >>> 8) % LAST.length]}`;
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const the = (type) => `the ${BUILDINGS[type].name}`;

// How the Mayor looks: 'worried' when more than 4 people have no job (the same line as the "people have no job" tip),
// 'happy' when nobody waits for work and the city has moved up from level 1, else 'calm'.
export function mayorMood(state, player) {
  const { people, jobs } = stats(state, player);
  if (people > jobs + 4) return 'worried';
  return people > 0 && people <= jobs && cityLevel(state, player) > 1 ? 'happy' : 'calm';
}

// One line of real numbers for a demand bar: how it is now, and what is still being built.
export function demandFact(state, player, kind) {
  const now = stats(state, player);
  const later = stats(whenFinished(state), player);
  const idle = now.people - now.jobs;
  if (kind === 'homes') {
    const coming = later.people - now.people;
    const line = idle < 0 ? `${plural(-idle, 'job')} with nobody to do ${idle === -1 ? 'it' : 'them'}.`
      : now.people === 0 ? 'Nobody lives here yet.' : 'Every job is filled.';
    return line + (coming > 0 ? ` Room for ${coming} more people is being built.` : '');
  }
  const coming = later.jobs - now.jobs;
  const line = idle > 0 ? `${plural(idle, 'person', 'people')} looking for work.` : now.people ? 'Everybody has work.' : 'Nobody needs work yet.';
  return line + (coming > 0 ? ` ${plural(coming, 'job')} on the way.` : '');
}

// The one thing to aim for next. City levels count people, so a level goal always asks for people.
export function nextGoal(state, player) {
  const { people, jobs, score } = stats(state, player);
  const level = cityLevel(state, player);
  if (people > jobs + 4) return `Add ${people - jobs} jobs so everybody has work.`;
  if (level < CITY_LEVELS.length) return `Welcome ${plural(CITY_LEVELS[level] - people, 'more person', 'more people')} to reach Level ${level + 1}.`;
  if (state.mode === 'solo' && !state.endless) {
    const star = STAR_GOALS.find((goal) => score < goal);
    if (star) return `Score ${star - score} more points for the next star.`;
  }
  if (state.mode === 'solo' && state.endless) {
    const goal = ENDLESS_GOALS.find((n) => people < n);
    if (goal) return `Grow to ${goal} people. ${goal - people} to go.`;
  }
  return jobs > people ? `Build homes: ${plural(jobs - people, 'job')} still free.` : 'Add homes and jobs together to keep growing.';
}

const mine = (state, player) => state.tiles.flatMap((tile, index) => (tile?.owner === player && working(state, tile) ? [index] : []));
// Working buildings of a kind that reach this tile, without withered parks.
const near = (state, index, kind) => reach(kind, index).filter((n) => kindOf(working(state, state.tiles[n])) === kind && wither(state, n) < 1).length;

// What a townsperson says in the yearly report. `pick` is any number, such as the year: the same one gives the same quote.
export function quoteFor(state, player, pick = state.year) {
  const { people, jobs } = stats(state, player);
  if (!people) return null;
  const own = mine(state, player);
  const has = (kind) => own.some((index) => kindOf(state.tiles[index].type) === kind);
  const lines = [];
  if (people > jobs + 4) lines.push('Wish there were more places to work.', 'Still looking for a job. Maybe next year!');
  if (jobs > people) lines.push('We could use more hands at work.');
  if (people === jobs) lines.push('Everybody on my street has a job.');
  if (own.some((index) => isHome(state.tiles[index]) && near(state, index, 'park'))) lines.push('Love having a park close to home.');
  if (own.some((index) => isHome(state.tiles[index]) && near(state, index, 'factory'))) lines.push('The factory is a bit close to my house.');
  if (own.some((index) => isPark(state.tiles[index]) && wither(state, index) === 1)) lines.push('Our poor park has withered.');
  if (has('library')) lines.push('I borrowed three books from the library.');
  if (has('clinic')) lines.push('Good to have a clinic in town.');
  if (has('school')) lines.push('The children love their school.');
  if (has('townhall')) lines.push('I set my watch by the Town Hall clock.');
  if (!has('park')) lines.push('A park would be lovely.');
  if (!lines.length) lines.push('I like it here.');
  const h = hash(`${pick}:${player}`);
  return { text: lines[h % lines.length], name: townName(`quote${h}`) };
}

const LONG = 12; // Tiles of pavement.
const walkOf = (state, home, work) => {
  const walk = route(state, home, work);
  return !walk ? null : walk.length > LONG ? 'Long walk to work' : walk.length < 5 ? 'Short walk to work' : null;
};

// What people think of a finished building, or '' when there is nothing to say. Added to the text of a clicked building.
export function neighbourLine(state, index) {
  const tile = state.tiles[index];
  const type = working(state, tile);
  if (!type) return '';
  const kind = kindOf(type);
  const walks = commutesCached(state);
  if (isHome(tile)) {
    const likes = ['park', ...CIVIC].filter((k) => near(state, index, k)).map(the);
    const parts = [];
    if (near(state, index, 'factory')) parts.push('Too close to a Factory');
    if (likes.length) parts.push(`Close to ${likes.slice(0, 2).join(' and ')}`);
    const trip = walks.find((walk) => walk.home === index);
    const walk = trip && walkOf(state, index, trip.work);
    if (walk) parts.push(walk);
    return parts.length ? `Residents say: ${parts.slice(0, 2).join(' · ')}.` : '';
  }
  if (kind === 'park' || CIVIC.includes(kind)) {
    if (wither(state, index) === 1) return '';
    const homes = reach(kind, index).filter((n) => residents(state, n) > 0).length;
    return homes ? `${plural(homes, 'home')} close enough to enjoy it.` : 'No homes close enough to enjoy it yet.';
  }
  // The list of walks stops at MAX_WALKS, so in a big city a missing worker proves nothing.
  if (!BUILDINGS[type].jobs || walks.length >= Math.floor(MAX_WALKS / state.money.length)) return '';
  const staff = walks.filter((walk) => walk.work === index).length;
  return staff ? `${plural(staff, 'neighbour')} walk${staff === 1 ? 's' : ''} to work here.` : '';
}

// The card of somebody in the street. person: { key, home, work, at, goal, target, mayor }.
export function personCard(state, person) {
  const nameAt = (index) => (state.tiles[index] ? BUILDINGS[state.tiles[index].type].name : 'town');
  if (person.mayor) {
    return { name: 'The Mayor', role: 'Runs the city', line: person.at === 'sight' ? `Inspecting the ${nameAt(person.sight)}` : `Off to see the ${nameAt(person.target)}` };
  }
  const line = person.at === 'sight' ? `Enjoying the ${nameAt(person.sight)}`
    : person.goal === 'work' ? `Heading to the ${nameAt(person.work)}`
      : person.goal === 'sight' ? `Off to the ${nameAt(person.target)}` : 'Walking home from work';
  return { name: townName(person.key), role: `Works at the ${nameAt(person.work)}`, line };
}

// Which bubble fits somebody in the street now, or null: a coin on the way home from a shop or bank job, a sparkle by a
// school, library or clinic, a heart by a park, and a briefcase while many people have no job.
export function bubbleFor(state, player, person) {
  if (person.mayor) return null;
  const work = kindOf(state.tiles[person.work]?.type);
  if (person.at === 'sight') return kindOf(state.tiles[person.sight]?.type) === 'park' ? 'heart' : 'sparkle';
  if (person.goal === 'home' && ['shop', 'bank'].includes(work)) return 'coin';
  if (CIVIC.includes(work)) return 'sparkle';
  const { people, jobs } = stats(state, player);
  return people > jobs + 4 ? 'briefcase' : null;
}

// The little drawing of the Mayor. mood: calm, happy, worried. season: '' or the id of a season that has just begun.
export function mayorPicture(mood = 'calm', season = '') {
  const ink = '#2a2b2e';
  const line = `stroke="${ink}" stroke-linecap="round" stroke-linejoin="round"`;
  const brows = { calm: 'M14.6 19.4h3.6M21.8 19.4h3.6', happy: 'M14.4 19.5q2-1.3 3.9-.2M21.7 19.3q1.9-1.1 3.9.2', worried: 'M14.2 20.6l3.9-1.7M21.9 18.9l3.9 1.7' }[mood];
  const eyes = mood === 'happy' ? `<path fill="none" ${line} stroke-width="1.3" d="M14.8 22.6q1.6-1.9 3.2 0M22 22.6q1.6-1.9 3.2 0"/>` : `<g fill="${ink}"><circle cx="16.5" cy="22" r="1.15"/><circle cx="23.5" cy="22" r="1.15"/></g>`;
  const mouth = { calm: 'M18 28.4h4', happy: 'M17 28q3 3.4 6 0z', worried: 'M18 29.4q2-1.8 4 0' }[mood];
  const extra = {
    winter: `<path fill="#c0573f" ${line} stroke-width="1.2" d="M11.6 31.4q8.4 4.4 16.8 0v3.4q-8.4 4-16.8 0z"/><path fill="#c0573f" ${line} stroke-width="1.2" d="M24.6 34.6l3.6-.8.8 5.2h-3.8z"/>`,
    spring: `<g ${line} stroke-width=".7" fill="#f4a4b4"><circle cx="26" cy="10.6" r="1.6"/><circle cx="28.6" cy="10.6" r="1.6"/><circle cx="27.3" cy="8.6" r="1.6"/></g><circle cx="27.3" cy="10" r="1" fill="#f7cf55"/>`,
    summer: `<path fill="#33424e" ${line} stroke-width="1" d="M13.4 19.4h5.8v2.2a2.9 2.7 0 0 1-5.8 0zM20.8 19.4h5.8v2.2a2.9 2.7 0 0 1-5.8 0zM19.2 20h1.6"/>`,
    autumn: `<path fill="#d9812f" ${line} stroke-width=".8" d="M25.4 12.4c-.4-3 1.4-5 4.6-5.4.4 3-1.2 5.2-4.6 5.4zl2.6-3"/>`,
  }[season] ?? '';
  return `<svg class="mayor" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#dbe9e2"/>`
    + `<path fill="#3b4a63" ${line} stroke-width="1.4" d="M6.8 38.4c.8-5 4.6-7 9-7.2h8.4c4.4.2 8.2 2.2 9 7.2a19 19 0 0 1-26.4 0z"/><path fill="#fffaf0" d="M17 31.4h6l-3 5z"/>`
    + `<path fill="none" stroke="var(--city, #3f6ea8)" stroke-width="3" d="M12.4 32.4L25.6 39"/>`
    + `<path fill="#f0c39c" ${line} stroke-width="1.4" d="M11.8 17h16.4v6.4a8.2 8.6 0 0 1-16.4 0z"/><path fill="#e8e4da" ${line} stroke-width="1" d="M11.8 17.2v5.4c-1.8-.4-2.4-3.6 0-5.4zM28.2 17.2v5.4c1.8-.4 2.4-3.6 0-5.4z"/>`
    + `<path fill="none" ${line} stroke-width="1.2" d="${brows}"/>${eyes}<circle cx="20" cy="23.6" r="1.5" fill="#dd9a78"/>`
    + `<path fill="${mood === 'happy' ? '#a8433a' : 'none'}" ${line} stroke-width="1.1" d="${mouth}"/>`
    + `<path fill="#f1ede3" ${line} stroke-width="1.1" d="M20 25c-1.6-1.2-4-.8-6.2 1.6 2.4 1 4.8.8 6.2-.4 1.4 1.2 3.8 1.4 6.2.4-2.2-2.4-4.6-2.8-6.2-1.6z"/>`
    + `<path fill="#2f3440" ${line} stroke-width="1.4" d="M13.2 15.6L12.6 4.6h14.8l-.6 11z"/><path fill="var(--city, #3f6ea8)" d="M13 12h14l-.2 3H13.2z"/><path fill="#2f3440" ${line} stroke-width="1.4" d="M8.8 15.4h22.4v2H8.8z"/>`
    + `${extra}</svg>`;
}
