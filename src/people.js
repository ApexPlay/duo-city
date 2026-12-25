// Draws people walking between home and work. Each one goes to work, clocks out, sometimes stops
// to admire a sight, and goes home again. Just for show: the rules know nothing about them.
//
// Everybody is drawn on ONE canvas that sits over the map, instead of one animated element each: moving
// 60 small elements made the browser repaint the map under them 30 times a second. Each pawn is drawn
// once per look and pose into a small picture and stamped onto the canvas. In 2.5D a nearer building
// covers a person behind it: the person is drawn on a scratch canvas, the shapes of the buildings in
// front are rubbed out of it (see occluders), and the rest is laid on the map.

import { COLS, ROWS, working } from './game.js';
import { ISO, isoPoint } from './art.js';
import { rotatePoint, unrotateCell } from './rotate.js';
import { commutesCached, route, sightsNearCached } from './streets.js';

const MAX_PEOPLE = 60; // Keeps big cities smooth on phones.
const SIGHT_CHANCE = 0.5;
const WALK_SPEED = 0.55; // Tiles a second.
const CROSS_SPEED = 0.95;
const FADE = 0.26; // Seconds to fade in or out at a door.
const STEP_MS = 220; // How long one pose of the walk lasts.
// Muted storybook outfits: coat, scarf, hat. The coat and hat are picked from the person's key.
const COATS = ['#c0674a', '#8da586', '#6b7f9e', '#e6d9b8', '#b8893f', '#7d5a6b'];
const SCARVES = ['#8da586', '#e6d9b8', '#c0674a', '#6b7f9e'];
const HATS = ['#2f3d5c', '#5a3b2e', '#3f4a3a', '#2f3d5c'];
const HAIRS = ['#3a2a1e', '#7a4a26', '#d9b25f', '#1f1d1c'];
const SKINS = ['#f3cfae', '#d9a273', '#a86f45', '#6f4629'];
const INK = '#2a2b2e';
const PAWN = { width: 14, height: 22, pad: 2 }; // A pawn is drawn in 14 x 22 units, with room round it for outlines.

const between = (low, high) => low + Math.random() * (high - low);
const oneOf = (list) => list[Math.floor(Math.random() * list.length)];

// A small stable number from a key, so the same person always looks the same.
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

// What a person wears, picked from their key: the same key always gives the same look.
export function personLook(key) {
  const h = hash(key);
  const pick = (list, shift) => list[(h >>> shift) % list.length];
  const coat = pick(COATS, 0);
  return {
    id: `${h}`,
    coat,
    apron: coat !== '#e6d9b8' && (h >>> 9) % 4 === 0,
    scarf: pick(SCARVES, 5),
    skin: pick(SKINS, 21),
    cap: (h >>> 12) % 3 === 0 ? pick(HATS, 15) : null, // A hat, or else just hair.
    hair: pick(HAIRS, 18),
    phase: (h >>> 3) % 880, // So people do not all swing their legs together (milliseconds).
  };
}

// The Mayor of each city: a dark coat, a top hat, and a sash in the city's colour.
const MAYORS = ['#3f6ea8', '#c0452f'].map((sash, player) => ({
  id: `mayor${player}`, coat: '#39435a', scarf: '#fffaf0', skin: SKINS[0], hair: '#e8e4da', topHat: '#2f3440', sash, phase: 0,
}));

// The icons that float over people now and then, in 14 x 14 units.
const BUBBLES = {
  heart: ['#d6336c', 'M7 9.6C3.6 7.4 3.4 5.6 4.4 4.7c.9-.8 2.1-.4 2.6.6.5-1 1.7-1.4 2.6-.6 1 .9.8 2.7-2.6 4.9z'],
  sparkle: ['#e0a21c', 'M7 2.7l1.1 2.8L10.9 6.6 8.1 7.7 7 10.5 5.9 7.7 3.1 6.6 5.9 5.5z'],
  briefcase: ['#8a5a34', 'M3.6 5.2h2V4h2.8v1.2h2v4.6H3.6zM6.4 4.8h1.2v.4H6.4z'],
  coin: ['#e0a21c', 'M7 3.2a3.3 3.3 0 1 0 .01 0zM6.5 4.8h1v3.4h-1z'],
};
const BUBBLE_SECONDS = 3.2;

// The pose of the walk at a time: 0 to 3 while walking, 4 when standing still.
export function poseAt(moving, time, phase = 0) {
  if (!moving) return 4;
  return Math.floor((time + phase) / STEP_MS) % 4;
}

// Leg swing (degrees) and bob (picture units) for each pose.
const POSES = [
  { swing: -24, bob: 0 },
  { swing: 0, bob: -0.7 },
  { swing: 24, bob: 0 },
  { swing: 0, bob: -0.7 },
  { swing: 0, bob: 0 },
  { swing: 0, bob: 0, wave: 0 }, // The Mayor waving: arm up, arm out.
  { swing: 0, bob: -0.5, wave: 1 },
];

// The pawn's shapes, made on first use (Path2D only exists in a browser).
let shapes = null;
const shapesOf = () => shapes ??= {
  body: new Path2D('M4.3 9.6h5.4c1.7 0 2.6 1.6 2.9 4l.4 4.2H1l.4-4.2c.3-2.4 1.2-4 2.9-4z'),
  apron: new Path2D('M4.6 12.4h4.8l.5 5.2H4.1z'),
  scarf: new Path2D('M3.9 9.2c1.8 1.1 4.4 1.1 6.2 0v1.8c-1.8 1-4.4 1-6.2 0z'),
  cap: new Path2D('M3 4.6a4 3.6 0 0 1 8 0z'),
  topHat: new Path2D('M4.2 2.9L4-1.6h6L9.8 2.9h1.9v1.3H2.3V2.9z'),
  hatBand: new Path2D('M4.2 1.2h5.6v1.5H4.2z'),
  sash: new Path2D('M3.4 10.4l1.7-.7 5.8 7.8H8.6z'),
  hair: new Path2D('M3.1 4.7a3.9 3.9 0 0 1 7.8 0c-1.6-1-4.6-1.4-7.8 0z'),
};

// Draws one pose: chunky pawn with round head, wide coat, stubby legs, ink outline of constant width, and a small
// oval shadow. One picture unit is `unit` pixels, and `line` is the outline width in units.
function paintPawn(ctx, look, pose, unit, line) {
  const { swing, bob, wave } = POSES[pose];
  const s = shapesOf();
  ctx.save();
  ctx.setTransform(unit, 0, 0, unit, PAWN.pad * unit, PAWN.pad * unit);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = 'rgba(30,38,52,.2)'; // A soft edge and a darker middle.
  ctx.beginPath();
  ctx.ellipse(7, 21, 6.8, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(30,38,52,.3)';
  ctx.beginPath();
  ctx.ellipse(7, 21, 4.9, 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, bob);
  ctx.lineWidth = 3;
  [[5.2, INK, swing], [8.8, '#4a4540', -swing]].forEach(([x, color, angle]) => {
    ctx.save();
    ctx.translate(x, 17.6);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 2.2);
    ctx.stroke();
    ctx.restore();
  });
  ctx.lineWidth = line;
  ctx.strokeStyle = INK;
  const solid = (path, fill) => {
    ctx.fillStyle = fill;
    ctx.fill(path);
    ctx.stroke(path);
  };
  solid(s.body, look.coat);
  if (look.sash) {
    ctx.fillStyle = look.sash;
    ctx.fill(s.sash);
  }
  if (wave !== undefined) {
    const hand = wave ? [14.6, 8] : [13.4, 5.6];
    for (const [color, width] of [[INK, 3.2], [look.coat, 1.9]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(10.8, 11.6);
      ctx.lineTo(...hand);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = line;
  }
  if (look.apron) solid(s.apron, '#f1e8d0');
  solid(s.scarf, look.scarf);
  ctx.fillStyle = look.skin;
  ctx.beginPath();
  ctx.arc(7, 5.2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (look.topHat) {
    solid(s.topHat, look.topHat);
    ctx.fillStyle = look.sash;
    ctx.fill(s.hatBand);
  } else if (look.cap) solid(s.cap, look.cap);
  else {
    ctx.fillStyle = look.hair;
    ctx.fill(s.hair);
  }
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(8.7, 5.8, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Where a tile's upright picture (building, trees) is drawn in 2.5D, in the map's own units. A tile at (col, row)
// on the turned map has its top corner at isoPoint(col, row); the picture is square, 78% as wide as the tile,
// centred on it, and sits 24% of the tile's height above the tile's bottom. See `.iso-sprite` in styles.css.
export function spriteBox(col, row) {
  const { x, y } = isoPoint(col, row);
  const size = ISO.tw * 0.78;
  return { x: x - size / 2, y: y + ISO.th * 0.76 - size, size };
}

// A building's picture as a small bitmap to rub people out with. Drawing the SVG itself every time would make the
// browser redraw all its shapes, so it is drawn once into a canvas and kept.
const MASK = 128;
const outlines = new Map();
function outlineOf(sprite) {
  let found = outlines.get(sprite);
  if (found === undefined) {
    const image = new Image();
    found = { mask: null };
    image.onload = () => {
      const mask = document.createElement('canvas');
      mask.width = MASK;
      mask.height = MASK;
      mask.getContext('2d').drawImage(image, 0, 0, MASK, MASK);
      found.mask = mask;
    };
    const svg = sprite.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${MASK}" height="${MASK}" `);
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    outlines.set(sprite, found);
  }
  return found;
}

// roadIsClear(a, b, seconds) says if no car comes by while someone crosses from a to b.
// frame is the scrolling box around the map. sprites(index) gives the 2.5D picture (an <svg> string) of
// what stands on a tile, or '' if nothing tall does.
// pickBubble(person) says which bubble fits somebody, or null.
export function createPeople(layer, roadIsClear, { frame, sprites = () => '', pickBubble = () => null } = {}) {
  const walkers = new Map();
  let state = null;
  let view = 'flat';
  let turn = 0; // Quarter turns of the 2.5D map, see rotate.js.
  let lastFrame = 0;
  let running = false;
  let scaleDirty = true; // The zoom or pixel density may have changed.
  let scrolled = true; // The visible part of the map may have moved.
  const dpr = () => window.devicePixelRatio || 1;
  // The layer's size, kept up to date by the browser: reading clientWidth every frame forces a layout.
  const size = { width: layer.clientWidth, height: layer.clientHeight };
  new ResizeObserver(() => {
    size.width = layer.clientWidth;
    size.height = layer.clientHeight;
    scaleDirty = true;
    scrolled = true;
  }).observe(layer);
  frame?.addEventListener('scroll', () => { scrolled = true; }, { passive: true });

  // The canvas covers the part of the map that can be seen, plus some room, and moves when the map scrolls too far.
  const canvas = document.createElement('canvas');
  canvas.className = 'people-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  layer.append(canvas);
  const ctx = canvas.getContext('2d');
  const stage = { x: 0, y: 0, width: 0, height: 0, ratio: 1 }; // The canvas in layer pixels.
  // A hidden stand-in for a person: the page's own style says how wide people are at this zoom.
  const probe = document.createElement('span');
  probe.className = 'person';
  probe.style.cssText = 'position:absolute;visibility:hidden;width:var(--person);height:0';
  layer.append(probe);
  let pawn = 10; // Width of a person in css pixels.
  let bubble = null; // { walker, kind, left }: never more than one at a time.
  let bubbleWait = 6;
  const toInspect = [[], []]; // New buildings each Mayor still wants to see.
  const sheets = new Map(); // `${look}|${pose}` -> small canvas, thrown away when the zoom changes.
  const scratch = document.createElement('canvas');
  const scratchCtx = scratch.getContext('2d');

  const isRoad = (index) => state.tiles[index]?.type === 'road';

  function goInside(walker, at) {
    walker.at = at;
    walker.needs = [];
    walker.inside = true;
    walker.moving = false;
    walker.admiring = false;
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
    walker.inside = false;
    walker.admiring = false;
    walker.moving = true;
  }

  function arrive(walker) {
    if (walker.goal !== 'sight') {
      goInside(walker, walker.goal);
      return;
    }
    walker.at = 'sight';
    walker.sight = walker.target;
    walker.wait = between(3, 4.5);
    walker.moving = false;
    walker.admiring = true;
    face(walker, { col: (walker.sight % COLS) + 0.5, row: Math.floor(walker.sight / COLS) + 0.5 });
  }

  function leave(walker) {
    const { home, work, sight } = walker;
    if (walker.mayor) {
      const to = nextStop(walker);
      return to === null ? goInside(walker, 'home') : setOff(walker, walker.at === 'sight' ? sight : home, to, 'sight');
    }
    if (walker.at === 'home') return setOff(walker, home, work, 'work');
    if (walker.at === 'sight') return setOff(walker, sight, home, 'home');
    const sights = Math.random() < SIGHT_CHANCE ? sightsNearCached(state, work, home) : [];
    if (sights.length) return setOff(walker, work, oneOf(sights), 'sight');
    return setOff(walker, work, home, 'home');
  }

  // Where a Mayor goes next: the newest building not seen yet, or else any other building of the city by a road.
  function nextStop(walker) {
    const here = walker.at === 'sight' ? walker.sight : walker.home;
    const fits = (index) => index !== here && state.tiles[index]?.owner === walker.player && working(state, state.tiles[index]);
    const fresh = toInspect[walker.player];
    while (fresh.length) {
      const index = fresh.pop();
      if (fits(index)) return index;
    }
    const all = state.tiles.map((_, index) => index).filter(fits);
    return all.length ? oneOf(all) : null;
  }

  const toScreen = ({ col, row }) => {
    if (view !== 'iso') return { x: col / COLS, y: row / ROWS };
    const [rx, ry] = rotatePoint(col, row, turn, COLS);
    const point = isoPoint(rx, ry);
    return { x: point.x / ISO.viewW, y: point.y / ISO.viewH };
  };

  function face(walker, target) {
    const sideways = toScreen(target).x - toScreen(walker.position).x;
    if (Math.abs(sideways) > 0.001) walker.face = sideways < 0 ? -1 : 1;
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
      walker.moving = false;
      return;
    }
    walker.moving = true;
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

  // The size of a person, and the pictures made for it, follow the zoom and the screen's pixel density.
  function refreshScale() {
    scaleDirty = false;
    const width = probe.getBoundingClientRect().width || 10;
    if (width !== pawn || dpr() !== stage.ratio) {
      pawn = width;
      sheets.clear();
    }
  }

  // Keeps the canvas over what can be seen. It moves only when the map has scrolled out of its spare room.
  function fitStage() {
    scrolled = false;
    if (!frame) return;
    const f = frame.getBoundingClientRect();
    const l = layer.getBoundingClientRect();
    const seen = {
      left: Math.max(0, f.left - l.left),
      top: Math.max(0, f.top - l.top),
      right: Math.min(size.width, f.right - l.left),
      bottom: Math.min(size.height, f.bottom - l.top),
    };
    const room = 40;
    const ratio = dpr();
    const stays = stage.width > 0 && ratio === stage.ratio && canvas.width === Math.round(stage.width * ratio)
      && seen.left - room >= stage.x - 1 && seen.top - room >= stage.y - 1
      && seen.right + room <= stage.x + stage.width + 1 && seen.bottom + room <= stage.y + stage.height + 1;
    if (stays) return;
    const spareX = Math.max(160, (seen.right - seen.left) * 0.25);
    const spareY = Math.max(160, (seen.bottom - seen.top) * 0.25);
    stage.x = Math.max(0, Math.floor(seen.left - spareX));
    stage.y = Math.max(0, Math.floor(seen.top - spareY));
    stage.width = Math.max(1, Math.min(size.width, Math.ceil(seen.right + spareX)) - stage.x);
    stage.height = Math.max(1, Math.min(size.height, Math.ceil(seen.bottom + spareY)) - stage.y);
    stage.ratio = ratio;
    canvas.width = Math.round(stage.width * ratio);
    canvas.height = Math.round(stage.height * ratio);
    canvas.style.cssText = `left:${stage.x}px;top:${stage.y}px;width:${stage.width}px;height:${stage.height}px`;
    for (const walker of walkers.values()) walker.painted = null; // Resizing wiped the canvas.
  }

  function sheetFor(look, pose) {
    const key = `${look.id}|${pose}`;
    let sheet = sheets.get(key);
    if (!sheet) {
      const unit = (pawn / PAWN.width) * stage.ratio;
      sheet = document.createElement('canvas');
      sheet.width = Math.ceil((PAWN.width + PAWN.pad * 2) * unit);
      sheet.height = Math.ceil((PAWN.height + PAWN.pad * 2) * unit);
      paintPawn(sheet.getContext('2d'), look, pose, unit, stage.ratio / unit);
      sheets.set(key, sheet);
    }
    return sheet;
  }

  // The turned-map cell a walker is near: tiles with a larger column plus row are in front of them.
  function depthOf(walker) {
    const { points, step, position } = walker;
    const spot = points[step]?.road ?? points[step - 1]?.road;
    return spot === undefined
      ? rotatePoint(Math.floor(position.col) + 0.5, Math.floor(position.row) + 0.5, turn, COLS)
      : rotatePoint((spot % COLS) + 0.5, Math.floor(spot / COLS) + 0.5, turn, COLS);
  }

  // The pictures of buildings in front of a walker that cover part of the box (layer pixels).
  function occluders(walker, box) {
    if (view !== 'iso') return null;
    const [dx, dy] = depthOf(walker);
    const k = size.width / ISO.viewW;
    let found = null;
    // A building rises about three tile steps above its own tile, so only tiles up to three steps in front can cover someone.
    for (let i = 0; i <= 3; i++) {
      for (let j = 0; i + j <= 3; j++) {
        if (i + j === 0) continue; // The same depth: people are drawn over their tile, as the old layer was.
        const col = Math.floor(dx) + i;
        const row = Math.floor(dy) + j;
        if (col >= COLS || row >= ROWS) continue;
        const [gr, gc] = unrotateCell(row, col, turn, COLS);
        const sprite = sprites(gr * COLS + gc);
        if (!sprite) continue;
        const outline = outlineOf(sprite);
        if (!outline.mask) continue;
        const at = spriteBox(col, row);
        const left = at.x * k;
        const top = at.y * k;
        const extent = at.size * k;
        if (left > box.x + box.width || left + extent < box.x || top > box.y + box.height || top + extent < box.y) continue;
        (found ??= []).push({ mask: outline.mask, left, top, extent });
      }
    }
    return found;
  }

  function bubbleSheet(kind) {
    const key = `bubble|${kind}`;
    let sheet = sheets.get(key);
    if (!sheet) {
      const unit = (Math.max(pawn, 13) / 14) * 1.25 * stage.ratio;
      sheet = document.createElement('canvas');
      sheet.width = sheet.height = Math.ceil(14 * unit);
      const c = sheet.getContext('2d');
      c.setTransform(unit, 0, 0, unit, 0, 0);
      c.lineJoin = 'round';
      c.fillStyle = '#fffdf6';
      c.strokeStyle = INK;
      c.lineWidth = 0.9;
      const shape = new Path2D('M4 .8h6a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H8.4L7 13.4 5.6 11.8H4a3 3 0 0 1-3-3v-5a3 3 0 0 1 3-3z');
      c.fill(shape);
      c.stroke(shape);
      const [color, path] = BUBBLES[kind];
      c.fillStyle = color;
      c.fill(new Path2D(path), 'evenodd');
      sheets.set(key, sheet);
    }
    return sheet;
  }

  function paintWalker(walker, now, x, y) {
    const ratio = stage.ratio;
    const sheet = sheetFor(walker.look, now < walker.waveUntil ? 5 + (Math.floor(now / 260) % 2) : poseAt(walker.moving, now, walker.look.phase));
    const unit = pawn / PAWN.width;
    const full = pawn * (PAWN.height / PAWN.width);
    // The pawn's picture is centred on x, with its bottom 4% of its height below y.
    const left = Math.round((x - pawn / 2 - PAWN.pad * unit) * ratio) / ratio;
    const top = Math.round((y + full * 0.04 - full - PAWN.pad * unit) * ratio) / ratio;
    const mark = bubble?.walker === walker ? bubbleSheet(bubble.kind) : null;
    const heart = walker.admiring && !walker.mayor && !mark;
    const fs = Math.max(10, pawn * 1.15);
    const lift = mark ? mark.height / ratio : heart ? pawn * 1.9 + fs * 0.5 : 0;
    const width = Math.max(sheet.width, mark?.width ?? 0) / ratio;
    const box = { x: Math.floor(Math.min(left, x - width / 2) * ratio) / ratio, y: top - lift, width: width + 1, height: sheet.height / ratio + lift };
    walker.painted = { x: box.x - 1, y: box.y - 1, width: box.width + 2, height: box.height + 2 };
    const cover = occluders(walker, box);
    const w = Math.ceil(box.width * ratio) + 2;
    const h = Math.ceil(box.height * ratio) + 2;
    let target = ctx;
    let ox = stage.x;
    let oy = stage.y;
    if (cover) {
      if (scratch.width < w || scratch.height < h) {
        scratch.width = Math.max(scratch.width, w);
        scratch.height = Math.max(scratch.height, h);
      }
      scratchCtx.setTransform(1, 0, 0, 1, 0, 0);
      scratchCtx.clearRect(0, 0, scratch.width, scratch.height);
      target = scratchCtx;
      ox = box.x;
      oy = box.y;
    }
    target.save();
    target.setTransform(ratio, 0, 0, ratio, -ox * ratio, -oy * ratio);
    target.globalAlpha = walker.alpha;
    if (walker.face < 0) {
      target.translate(x, 0);
      target.scale(-1, 1);
      target.translate(-x, 0);
    }
    target.drawImage(sheet, left, top, sheet.width / ratio, sheet.height / ratio);
    target.restore();
    if (mark) {
      target.save();
      target.setTransform(ratio, 0, 0, ratio, -ox * ratio, -oy * ratio);
      target.globalAlpha = walker.alpha * Math.min(1, bubble.left * 3, (BUBBLE_SECONDS - bubble.left) * 5);
      target.drawImage(mark, x - mark.width / ratio / 2, top - mark.height / ratio + 1, mark.width / ratio, mark.height / ratio);
      target.restore();
    }
    if (heart) {
      // A heart floats over someone admiring a sight.
      target.save();
      target.setTransform(ratio, 0, 0, ratio, -ox * ratio, -oy * ratio);
      target.globalAlpha = walker.alpha;
      const wave = (Math.sin((now / 1300) * Math.PI * 2) + 1) / 2;
      target.font = `${(fs * (0.85 + 0.25 * wave)).toFixed(1)}px sans-serif`;
      target.textAlign = 'center';
      target.textBaseline = 'alphabetic';
      const baseline = y - pawn * 1.9 - fs * 0.2 * wave;
      target.lineWidth = 3;
      target.lineJoin = 'round';
      target.strokeStyle = '#fff';
      target.strokeText('\u2665', x, baseline);
      target.fillStyle = '#d6336c';
      target.fillText('\u2665', x, baseline);
      target.restore();
    }
    if (cover) {
      scratchCtx.save();
      scratchCtx.setTransform(ratio, 0, 0, ratio, -box.x * ratio, -box.y * ratio);
      scratchCtx.globalCompositeOperation = 'destination-out';
      for (const c of cover) scratchCtx.drawImage(c.mask, c.left, c.top, c.extent, c.extent);
      scratchCtx.restore();
      ctx.drawImage(scratch, 0, 0, w, h, Math.round((box.x - stage.x) * ratio), Math.round((box.y - stage.y) * ratio), w, h);
    }
  }

  function wipe(walker) {
    const p = walker.painted;
    if (p) ctx.clearRect((p.x - stage.x) * stage.ratio - 1, (p.y - stage.y) * stage.ratio - 1, p.width * stage.ratio + 2, p.height * stage.ratio + 2);
    walker.painted = null;
  }

  function paint(now) {
    if (scaleDirty) refreshScale();
    if (scrolled) fitStage();
    if (!stage.width) return;
    // Rub out where people were, then draw them where they are now: nothing else on the canvas is touched.
    for (const walker of walkers.values()) wipe(walker);
    const margin = pawn * 4;
    for (const walker of walkers.values()) {
      if (!walker.position || walker.alpha <= 0.01) continue;
      const { x, y } = toScreen(walker.position);
      const px = x * size.width;
      const py = y * size.height;
      if (px < stage.x - margin || px > stage.x + stage.width + margin || py < stage.y - margin || py > stage.y + stage.height + margin) continue;
      paintWalker(walker, now, px, py);
    }
  }

  function tick(now) {
    if (!walkers.size) {
      running = false;
      return;
    }
    requestAnimationFrame(tick);
    // About 30 updates a second is smooth enough for walkers this small.
    if (now - lastFrame < 30) return;
    const seconds = Math.min((now - lastFrame) / 1000, 0.1);
    lastFrame = now;
    if (!size.width) return; // In the menu, or hidden for people who prefer less motion.
    for (const [key, walker] of walkers) {
      move(walker, seconds);
      if (walker.retired && walker.inside) {
        remove(key);
        continue;
      }
      const goal = walker.inside ? 0 : 1;
      walker.alpha += Math.sign(goal - walker.alpha) * Math.min(Math.abs(goal - walker.alpha), seconds / FADE);
    }
    blowBubble(seconds);
    paint(now);
  }

  // Every 9 to 16 seconds one person who can be seen may get a bubble for a moment.
  function blowBubble(seconds) {
    if (bubble) {
      bubble.left -= seconds;
      if (bubble.left <= 0 || bubble.walker.inside) bubble = null;
      return;
    }
    bubbleWait -= seconds;
    if (bubbleWait > 0) return;
    bubbleWait = between(9, 16);
    const out = [...walkers].filter(([, walker]) => walker.painted && walker.alpha > 0.9);
    if (!out.length) return;
    const [key, walker] = oneOf(out);
    const kind = pickBubble(personOf(key, walker));
    if (kind) bubble = { walker, kind, left: BUBBLE_SECONDS };
  }

  const personOf = (key, { home, work, at, goal, target, sight, mayor, player }) => ({ key, home, work, at, goal, target, sight, mayor, player });

  // Who is drawn at a point of the page, or null. Only looks at people who are on the canvas now.
  function personAt(clientX, clientY, slack = 3) {
    if (!walkers.size) return null;
    const box = canvas.getBoundingClientRect();
    const x = clientX - box.left + stage.x;
    const y = clientY - box.top + stage.y;
    let found = null;
    for (const [key, walker] of walkers) {
      const p = walker.painted;
      if (!p || walker.alpha < 0.5 || x < p.x - slack || x > p.x + p.width + slack || y < p.y - slack || y > p.y + p.height + slack) continue;
      const far = Math.hypot(x - p.x - p.width / 2, y - p.y - p.height / 2);
      if (!found || far < found.far) found = { far, person: personOf(key, walker) };
    }
    return found?.person ?? null;
  }

  // A Mayor waves: on a new city level and at the end of a year.
  function wave(player) {
    const walker = walkers.get(`mayor-${player}`);
    if (walker) walker.waveUntil = performance.now() + 3200;
  }
  // Buildings that have just been finished, for their Mayor to look at.
  function inspect(player, indexes) {
    toInspect[player].push(...indexes);
    toInspect[player].splice(0, toInspect[player].length - 3);
  }

  function remove(key) {
    wipe(walkers.get(key));
    walkers.delete(key);
  }

  // Call after every change to the city. People who are out finish their walk if they still can.
  function sync(nextState, nextView, nextTurn = 0) {
    if (nextView !== view) scaleDirty = true;
    state = nextState;
    view = nextView;
    turn = nextTurn;
    const wanted = new Map([...commutesCached(state)]
      .sort((a, b) => a.nth - b.nth) // Someone from every walk first, if there are too many people.
      .slice(0, MAX_PEOPLE)
      .map((commute) => [`${commute.home}-${commute.work}-${commute.nth}`, commute]));
    state.money.forEach((_, player) => {
      const own = state.tiles.map((_, index) => index).filter((index) => state.tiles[index]?.owner === player && working(state, state.tiles[index]));
      const home = own.find((index) => state.tiles[index].type === 'townhall') ?? own[0];
      if (home !== undefined) wanted.set(`mayor-${player}`, { home, work: home, mayor: true, player });
    });
    for (const [key, walker] of walkers) {
      walker.retired = !wanted.has(key);
      const stillThere = walker.needs.every(([index, wasRoad]) => working(state, state.tiles[index]) && isRoad(index) === wasRoad);
      if (!stillThere) goInside(walker, 'home');
    }
    for (const [key, { home, work, mayor = false, player = null }] of wanted) {
      if (walkers.has(key)) {
        if (mayor) walkers.get(key).home = home;
        continue;
      }
      walkers.set(key, {
        home, work, mayor, player, waveUntil: 0, look: mayor ? MAYORS[player] : personLook(key), at: 'home', wait: between(0.3, 7), needs: [], points: [], step: 0, position: null,
        inside: true, moving: false, admiring: false, face: 1, alpha: 0, painted: null,
        sidewalk: between(0.279, 0.291), // So people do not all walk in one line.
      });
    }
    if (walkers.size && !running) {
      running = true;
      lastFrame = performance.now();
      requestAnimationFrame(tick);
    }
  }

  function clear() {
    for (const key of [...walkers.keys()]) remove(key);
    bubble = null;
    toInspect.forEach((list) => { list.length = 0; });
  }

  return { sync, clear, personAt, wave, inspect };
}
