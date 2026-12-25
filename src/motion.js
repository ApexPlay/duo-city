// The map's moving details, drawn cheaply. An animation inside a tile's SVG makes the browser lay out and paint the
// page again on every frame, so chimney smoke goes on one canvas of its own, and the turning things step together.

const FRAME_MS = 50;
const SPINS = new Set(['spin-blades', 'glint']);
const easeOut = (p) => 1 - (1 - p) ** 2;
const easeInOut = (p) => p * p * (3 - 2 * p);
const mix = (a, b, p) => a + (b - a) * p;

// One puff of the two, at time t (0 to 1) of its loop: the same movement as puff-float and puff-winter in styles.css.
function puffAt(t, winter) {
  if (!winter) {
    const p = easeInOut(t);
    return { x: 2.2 * p, y: -3.5 * p, scale: mix(0.8, 1.25, p), alpha: mix(0.7, 0, p) };
  }
  const half = t < 0.5;
  const p = easeOut(half ? t * 2 : t * 2 - 1);
  const alpha = t < 0.15 ? mix(0, 0.95, easeOut(t / 0.15))
    : half ? mix(0.95, 0.7, easeOut((t - 0.15) / 0.35)) : mix(0.7, 0, p);
  return half
    ? { x: 1.2 * p, y: -5 * p, scale: mix(0.6, 1.5, p), alpha }
    : { x: mix(1.2, 4.5, p), y: mix(-5, -11, p), scale: mix(1.5, 2.4, p), alpha };
}

// Makes the turning and glinting things in view change on the same beats, so the page is redrawn once for all of them.
// Returns the tiles where a new building is still popping in. Asking for the animations is slow, so it is asked once.
function syncSpins(map) {
  const popping = new Set();
  for (const animation of map.getAnimations?.({ subtree: true }) ?? []) {
    if (animation.playState !== 'running') continue;
    if (animation.animationName === 'pop-in') popping.add(animation.effect.target.closest('.tile'));
    else if (SPINS.has(animation.animationName) && animation.startTime !== 0) animation.startTime = 0;
  }
  return popping;
}

// `source` lists the tiles in view that have a chimney, as { element, html }. `game` carries the season and zoom.
export function createSmoke(map, { frame, game, source }) {
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'smoke-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  map.append(canvas);
  const ctx = canvas.getContext('2d');
  const known = new Map(); // Where the chimneys are in each picture, measured once, in tile widths.
  const stage = { x: 0, y: 0, width: 0, height: 0, ratio: 1 };
  let puffs = [];
  let timer = null;
  let queued = null;

  // The circles the art draws are hidden by the style sheet, but still say where the smoke starts.
  function measure(element) {
    const box = element.getBoundingClientRect();
    if (!box.width) return null;
    return [...element.querySelectorAll('.chimney-puff circle')].map((circle, i) => {
      const rect = circle.getBoundingClientRect();
      return {
        x: (rect.left + rect.width / 2 - box.left) / box.width,
        y: (rect.top + rect.height / 2 - box.top) / box.width,
        r: rect.width / 2 / box.width,
        unit: rect.width / 2 / circle.r.baseVal.value / box.width,
        second: i % 2 === 1,
      };
    }).filter((puff) => puff.r > 0);
  }

  // Keeps the canvas over what can be seen. It moves only when the map has scrolled out of its spare room.
  function fitStage() {
    const f = frame.getBoundingClientRect();
    const m = map.getBoundingClientRect();
    const left = Math.max(0, f.left - m.left);
    const top = Math.max(0, f.top - m.top);
    const right = Math.min(m.width, f.right - m.left);
    const bottom = Math.min(m.height, f.bottom - m.top);
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const stays = stage.width > 0 && ratio === stage.ratio && left >= stage.x && top >= stage.y
      && right <= stage.x + stage.width && bottom <= stage.y + stage.height;
    if (stays) return;
    stage.x = Math.max(0, Math.floor(left - 160));
    stage.y = Math.max(0, Math.floor(top - 160));
    stage.width = Math.max(1, Math.min(Math.floor(m.width), Math.ceil(right + 160)) - stage.x);
    stage.height = Math.max(1, Math.min(Math.floor(m.height), Math.ceil(bottom + 160)) - stage.y);
    stage.ratio = ratio;
    canvas.width = Math.round(stage.width * ratio);
    canvas.height = Math.round(stage.height * ratio);
    canvas.style.cssText = `left:${stage.x}px;top:${stage.y}px;width:${stage.width}px;height:${stage.height}px`;
  }

  function paint() {
    if (document.hidden || !puffs.length) return;
    const winter = game.dataset.season === 'winter';
    const seconds = winter ? 5.5 : 4;
    const now = game.dataset.far === 'true' ? 1 : performance.now() / 1000; // Far out the smoke holds still.
    ctx.setTransform(stage.ratio, 0, 0, stage.ratio, -stage.x * stage.ratio, -stage.y * stage.ratio);
    ctx.clearRect(stage.x, stage.y, stage.width, stage.height);
    ctx.fillStyle = winter ? '#b4c1cd' : '#fff';
    ctx.strokeStyle = '#8496a6';
    const shapes = [false, true].map((second) => {
      const delay = second ? (winter ? -2.75 : 1.8) : 0;
      return puffAt(((((now - delay) / seconds) % 1) + 1) % 1, winter);
    });
    for (const puff of puffs) {
      const shape = shapes[puff.second ? 1 : 0];
      ctx.globalAlpha = shape.alpha;
      ctx.beginPath();
      ctx.arc(puff.x + shape.x * puff.unit, puff.y + shape.y * puff.unit, puff.r * shape.scale, 0, Math.PI * 2);
      ctx.fill();
      if (winter) {
        ctx.lineWidth = 0.4 * puff.unit * shape.scale;
        ctx.stroke();
      }
    }
  }

  function update() {
    queued = null;
    const popping = syncSpins(map);
    if (still?.matches || !map.offsetWidth) return;
    let again = false;
    puffs = [];
    for (const { element, html } of source()) {
      let spots = known.get(html);
      if (!spots) {
        spots = popping.has(element) ? null : measure(element); // Mid-pop it would measure the wrong size.
        if (!spots) {
          again = true;
          continue;
        }
        if (known.size > 500) known.clear();
        known.set(html, spots);
      }
      const width = element.offsetWidth;
      for (const spot of spots) {
        puffs.push({ x: element.offsetLeft + spot.x * width, y: element.offsetTop + spot.y * width, r: spot.r * width, unit: spot.unit * width, second: spot.second });
      }
    }
    fitStage();
    canvas.hidden = !puffs.length;
    paint();
    if (puffs.length && !timer) timer = setInterval(paint, FRAME_MS);
    if (!puffs.length && timer) {
      clearInterval(timer);
      timer = null;
    }
    if (again) refresh(300);
  }

  // Call after anything that changes what is in view. Waits for the browser to lay the page out first.
  function refresh(wait = 60) {
    queued ??= setTimeout(update, wait);
  }

  return { refresh };
}
