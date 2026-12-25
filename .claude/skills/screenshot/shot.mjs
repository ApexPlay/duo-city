// Screenshots of Metrocity from this checkout in headless Edge. See SKILL.md.
// usage (from the checkout root): node --experimental-websocket .claude/skills/screenshot/shot.mjs <out-folder>
import { existsSync, mkdirSync, unlinkSync, writeFileSync, rmdirSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const out = resolve(process.argv[2] ?? '');
if (!process.argv[2]) { console.error('usage: shot.mjs <output-folder>'); process.exit(1); }
mkdirSync(out, { recursive: true });
const HEADLESS = process.env.HEADLESS ?? 'C:/Users/snka/settlers-game/.claude/skills/headless.mjs';
const EDGE = process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// One browser at a time: wait while another `shot-` Edge is running.
const others = () => spawnSync('powershell', ['-NoProfile', '-Command',
  `(Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like '*shot-*' } | Measure-Object).Count`],
  { encoding: 'utf8' }).stdout.trim();
for (let i = 0; i < 60 && others() !== '0'; i++) { console.log('Another shot run is open, waiting...'); await wait(5000); }

// launch() starts `node tools/serve.js`; this checkout only has scripts/serve.mjs, so add a shim and remove it on exit.
const shim = resolve('tools/serve.js');
const madeDir = !existsSync(resolve('tools'));
if (!existsSync(shim)) {
  mkdirSync(resolve('tools'), { recursive: true });
  writeFileSync(shim, "import '../scripts/serve.mjs';\n");
  process.on('exit', () => {
    try { unlinkSync(shim); if (madeDir && !readdirSync(resolve('tools')).length) rmdirSync(resolve('tools')); } catch { /* ignore */ }
  });
}
const { launch } = await import(pathToFileURL(HEADLESS).href);
const port = 8200 + Math.floor(Math.random() * 500);
const debugPort = port + 1000;
const stop = launch({
  edge: EDGE, port, debugPort, giveUpMs: 240000, giveUpMessage: 'Gave up after 4 minutes.',
  edgeArgs: ['--headless', '--disable-gpu', '--no-first-run'],
});

let tab;
for (let i = 0; i < 50 && !tab; i++) {
  try { tab = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`, { method: 'PUT' })).json(); } catch { await wait(200); }
}
if (!tab) { console.error('Edge did not start.'); stop(1); }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const calls = new Map();
const errors = [];
// main.js keeps its state private, so the test page gets a hook appended to it.
const HOOK = `\n;window.__duo = { get state() { return state; }, set state(v) { state = v; }, render, setMap(v) { selectedMap = MAP_SEEDS.find(({ id }) => id === v); },
  toggleView, toggleNight, centerOnBridge, setTilePx, sizeIso, isoPoint, ISO, COLS, ROWS, get view() { return view; }, get night() { return night; } };\n`;
ws.addEventListener('message', async (e) => {
  const m = JSON.parse(e.data);
  if (m.id) calls.get(m.id)?.(m);
  else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errors.push(`console.${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(' ')}`);
  else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(`log: ${m.params.entry.text} ${m.params.entry.url ?? ''}`);
  else if (m.method === 'Fetch.requestPaused') {
    const { requestId, responseHeaders = [] } = m.params;
    const { result } = await send('Fetch.getResponseBody', { requestId });
    const body = (result.base64Encoded ? Buffer.from(result.body, 'base64').toString() : result.body) + HOOK;
    await send('Fetch.fulfillRequest', { requestId, responseCode: 200,
      responseHeaders: responseHeaders.filter((h) => h.name.toLowerCase() !== 'content-length'), body: Buffer.from(body).toString('base64') });
  }
});
const send = (method, params = {}) => new Promise((r) => { calls.set(++id, r); ws.send(JSON.stringify({ id, method, params })); }).then((m) => m.error ? { result: {}, error: m.error } : m);
const run = async (expression) => {
  const { result } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) errors.push(result.exceptionDetails.exception?.description);
  return result.result?.value;
};
const size = (width, height, mobile) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
const shot = async (name) => {
  const { result } = await send('Page.captureScreenshot');
  const file = join(out, `${name}.png`);
  writeFileSync(file, Buffer.from(result.data, 'base64'));
  console.log(file);
};

await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
await send('Fetch.enable', { patterns: [{ urlPattern: '*src/main.js*', requestStage: 'Response' }] });
await size(1366, 768, false);
await send('Page.navigate', { url: `http://localhost:${port}/` });
await wait(2500);
await run("__duo.setMap('valley'); document.querySelector('.mode[data-mode=duo]').click()");
await wait(800);

// Build the town with the game's own act(), ignoring money and the per-turn build limit.
console.log('town:', await run(`(async () => {
  const g = await import('/src/game.js');
  const d = window.__duo, C = g.COLS, R = g.ROWS, mid = R / 2, river = g.RIVER_COL;
  let s = { ...d.state, allUnlocked: true };
  const at = (c, r) => r * C + c;
  const put = (type, c, r, p, clearHill = false) => {
    if (c < 0 || c >= C || r < 0 || r >= R) return false;
    s = { ...s, current: p, buildsLeft: 999, money: [1e6, 1e6] };
    if (clearHill && s.mountains[at(c, r)]) { const x = g.act(s, 'clear', at(c, r)); if (x.ok) s = x.state; }
    const x = g.act(s, type, at(c, r));
    if (x.ok) s = x.state;
    return x.ok;
  };
  const placed = {}, missed = [];
  const note = (type, ok) => { if (ok) placed[type] = (placed[type] || 0) + 1; else missed.push(type); };
  for (const p of [0, 1]) {
    const dir = p ? 1 : -1, near = p ? river + 1 : river - 1, inside = (c) => p ? c > river : c < river;
    // farms and mines on the patches closest to the bridge, each with a road up to the main road
    for (const [kind, type, n] of [['crops', 'farm', 2], ['coal', 'mine', 1], ['iron', 'mine', 1]]) {
      const spots = s.land.map((k, i) => k === kind ? i : -1).filter((i) => i >= 0 && inside(i % C))
        .sort((a, b) => (Math.abs(a % C - river) + Math.abs(Math.floor(a / C) - mid)) - (Math.abs(b % C - river) + Math.abs(Math.floor(b / C) - mid)));
      for (const i of spots.slice(0, n)) {
        const c = i % C, r = Math.floor(i / C), step = r < mid ? -1 : 1;
        for (let y = mid + step; y !== r; y += step) put('road', c, y, p, true);
        note(type, put(type, c, r, p));
      }
    }
    // a side street up and down, with buildings on both sides of it
    const street = near + dir * 6;
    for (let y = mid - 8; y <= mid + 8; y++) if (y !== mid) put('road', street, y, p, true);
    const mix = ['house', 'apartment', 'shop', 'park', 'school', 'house', 'library', 'clinic'];
    let k = p * 3;
    for (const y of [mid - 7, mid - 6, mid - 5, mid - 4, mid - 3, mid - 2, mid + 2, mid + 3, mid + 4, mid + 5, mid + 6, mid + 7]) {
      for (const side of [-1, 1]) note(mix[k++ % mix.length], put(mix[(k - 1) % mix.length], street + side, y, p));
    }
    // both sides of the main road
    const row = ['house', 'house', 'apartment', 'shop', 'park', 'house', 'bank', 'apartment', 'park', 'house'];
    for (let j = 0; j < 10; j++) {
      const c = near + dir * (j + (j > 4 ? 2 : 0)); if (c === street) continue;
      note(row[j], put(row[j], c, mid - 1, p));
      note(row[(j + 4) % 10], put(row[(j + 4) % 10], c, mid + 1, p));
    }
    note('windmill', put('windmill', near + dir * 12, mid - 1, p));
    note('factory', put('factory', near + dir * 14, mid + 1, p));
    note('waterwheel', put('waterwheel', near, mid - 2, p));
  }
  // finished buildings, except the last few, which stay under construction
  const open = s.tiles.map((t, i) => t && t.ready !== undefined && t.type !== 'road' ? i : -1).filter((i) => i >= 0);
  const building = new Set(open.slice(-3));
  s.tiles = s.tiles.map((t, i) => { if (!t || building.has(i)) return t; const { start, ready, ...rest } = t; return rest; });
  s = { ...s, current: 0, buildsLeft: 2, money: [420, 380] };
  d.state = s; d.render(); d.setTilePx(innerWidth < 720 ? 40 : 52, false); d.centerOnBridge();
  return JSON.stringify({ placed, missed });
})()`));
await wait(1200);

// Scroll the map so a tile is in the middle (mountain, forest and river corner of the west bank).
const look = (col, row) => run(`(() => {
  const d = __duo, f = document.getElementById('map-frame'), w = f.querySelector('.map-wrap');
  const [fx, fy] = d.view === 'iso' ? (({ x, y }) => [x / d.ISO.viewW, y / d.ISO.viewH])(d.isoPoint(${col} + .5, ${row} + .5)) : [(${col} + .5) / d.COLS, (${row} + .5) / d.ROWS];
  f.scrollLeft = w.offsetLeft + fx * w.offsetWidth - f.clientWidth / 2; f.scrollTop = w.offsetTop + fy * w.offsetHeight - f.clientHeight / 2;
})()`);
const setView = async (want) => { if (await run('__duo.view') !== want) { await run('__duo.toggleView()'); await wait(700); } };
const setNight = async (want) => { if (await run('__duo.night') !== want) { await run('__duo.toggleNight()'); await wait(700); } };
// the tile with the most mountains, trees and river within 6 tiles, away from the road
const corner = await run(`(() => { const d = __duo.state, C = 64; let best = [20, 20, -1];
  for (let r = 4; r < 24; r++) for (let c = 6; c < 56; c++) { let n = 0;
    for (let y = -4; y <= 4; y++) for (let x = -6; x <= 6; x++) { const i = (r + y) * C + c + x; if (d.mountains[i]) n += 3; if (d.plants[i]) n++; if (c + x === 35) n += 2; }
    if (n > best[2]) best = [c, r, n]; }
  return best; })()`);
console.log('scenery corner (col,row,score):', corner);

for (const [name, w, h, mobile] of [['desktop', 1366, 768, false], ['phone', 390, 844, true]]) {
  await size(w, h, mobile);
  await run(`__duo.setTilePx(${mobile ? 40 : 52}, false)`);
  await setNight(false);
  await setView('iso'); await run('__duo.centerOnBridge()'); await wait(500); await shot(`${name}-2.5d`);
  await look(corner[0], corner[1]); await wait(400); await shot(`${name}-2.5d-scenery`);
  await setNight(true); await run('__duo.centerOnBridge()'); await wait(500); await shot(`${name}-2.5d-night`);
  await setNight(false);
  await setView('flat'); await run('__duo.centerOnBridge()'); await wait(500); await shot(`${name}-flat`);
}
// every building picture at 42px and 84px, on both banks of the river, over the page
await size(1366, 768, false); await setView('flat');
await run(`(async () => {
  const a = await import('/src/art.js');
  const types = ['windmill', 'waterwheel', 'farm', 'mine', 'megaturbine', 'hydroplant', 'deepmine', 'greenhouse'];
  const cell = (t, px, cls) => '<div class="' + cls + '" style="display:inline-block;width:' + px + 'px;height:' + px + 'px;margin:4px;vertical-align:bottom">' + a.picture(t) + '</div>';
  const g = document.createElement('div');
  g.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#9bc873;padding:10px;overflow:auto';
  g.innerHTML = types.map((t) => cell(t, 160, '') + cell(t, 42, '') + (t === 'waterwheel' || t === 'hydroplant' ? cell(t, 160, 'river-left') : '')).join('');
  document.body.append(g);
})()`);
await wait(500); await shot('gallery');
console.log('errors:', errors.length ? errors : 'none');
stop(errors.length ? 1 : 0);
