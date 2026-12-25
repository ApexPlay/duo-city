import { COLS, ROWS } from './game.js';
import { roadSide, rotateDir } from './rotate.js';

// Tile pictures, drawn on a 40 by 40 grid. "var(--city)" is the owner's color.
// Storybook European village/city art: warm sepia ink outlines, half-timbered
// plaster walls, shingled slate/terracotta roofs, brick masonry, fences, and
// seasonal CSS variables for foliage and winter snow caps.

const INK = '#2a2b2e';
const SHADOW = 'rgba(30,35,30,.22)'; // Every cast shadow, toward the lower right.

function park() {
  // Lush storybook village park with stone-rimmed pond, wooden benches, flowers, and inked trees.
  return `
    <rect x="2.2" y="2.2" width="35.6" height="35.6" rx="5.5" fill="var(--park-grass, #b3cf7f)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="3.5" y="3.5" width="33" height="33" rx="4.5" fill="none" stroke="var(--city)" stroke-width="1.3" stroke-opacity=".5" stroke-dasharray="4 3"/>
    <path fill="#e2d4b4" stroke="#b3a17f" stroke-width=".5" d="M3 25Q17 24 22 14T37 12v6Q27 18 22 25T3 31z"/>
    <ellipse cx="27.5" cy="27.5" rx="6.8" ry="4.7" fill="#a89e8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <ellipse cx="27.5" cy="27.5" rx="5.8" ry="3.8" fill="var(--pond-edge, #569ab8)"/>
    <ellipse cx="27.5" cy="27.5" rx="4.5" ry="2.6" fill="var(--pond-fill, #70b2ce)"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8" d="M24.8 26.4c1.3-.5 2.6-.5 3.9 0"/>
    <path class="pond-glint pond-glint-b" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".6" d="M27.2 28.6c.9-.3 1.7-.3 2.6 0"/>
    <ellipse cx="14.5" cy="24.3" rx="5.6" ry="1.8" fill="#1e231e" opacity=".2"/>
    <rect x="11.6" y="16.5" width="2.8" height="7.5" rx=".6" fill="#6b492b" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--leaf-dark, #3b763b)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"
      d="M7.2 15.2a4.6 4.4 0 0 1 2.2-7.8 5.2 5 0 0 1 8.4-.2 4.3 4.2 0 0 1 1.3 8c-2 2.4-9.8 2.4-11.9 0z"/>
    <circle cx="11.5" cy="11.2" r="4.4" fill="var(--leaf-mid, #539547)"/>
    <circle cx="15.2" cy="12" r="3" fill="var(--leaf-mid, #539547)"/>
    <circle cx="10.2" cy="9.4" r="2.2" fill="var(--leaf-light, #7fb85c)"/>
    <path class="snow-cap" fill="#f7fbff" d="M7.5 11.4c1.2-3.4 4.1-5.2 6.8-4.7 2.2.4 3.9 2.2 4.6 4.4-1.7-1.1-3.3-.6-5-.3-2 .4-4.1-.4-6.4.6z"/>
    <rect x="24" y="12.5" width="2.3" height="5.5" rx=".5" fill="#6b492b" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--pine-dark, #2c613d)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M25.2 4.2 30 14h-9.6z"/>
    <path fill="var(--pine-mid, #427d52)" d="M25.2 4.8 28.4 11h-6.4z"/>
    <path class="snow-cap" fill="#f7fbff" d="M25.2 4.5 27.6 9.2c-1 .4-1.7-.2-2.4.1-.7.3-1.4.4-2.3-.1z"/>
    <rect x="8.2" y="29.4" width="9.2" height="2" rx=".6" fill="#8b623b" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="9.3" y="31.4" width="1.3" height="2" fill="#5b3d22"/>
    <rect x="15" y="31.4" width="1.3" height="2" fill="#5b3d22"/>
    <circle cx="7" cy="19.5" r="1.25" fill="#eb7c8e"/>
    <circle cx="18.2" cy="30.8" r="1.15" fill="#f2cf5c"/>
    <circle cx="32.8" cy="19.5" r="1.25" fill="#e88a4a"/>
    <circle cx="7.5" cy="33" r="1.1" fill="#fffaf0"/>
    <circle cx="19.6" cy="10.8" r="1.05" fill="#eb7c8e"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M4.5 34.2h8v2a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z"/>`;
}


// Shadow on the ground to the right and below a building (same as blk()).
const groundShadow = (x0, x1, y, depth = 5.5) => `<path fill="${SHADOW}" d="M${x0} ${y}H${x1}L${x1 + OD} ${y - OL}L${x1 + OD + depth} ${y - OL + 3.4}L${x0 + 6} ${y + 3.4}z"/>`;
const WOOD = '#8a5b36';
const lattice = (x, y, w, h, n = 3) => {
  let d = '';
  for (let i = 1; i < n; i++) d += `M${r1(x + (w * i) / n)} ${y}v${h}M${x} ${r1(y + (h * i) / n)}h${w}`;
  return `<path fill="none" stroke="#9c7348" stroke-width=".55" d="${d}"/>`;
};
const gold = '#e3be58';
const rows = (x, y, w, h, n, c1 = gold, c2 = '#c99b2d') => {
  let s = poly([[x, y], [x + w, y], [x + w + 1.6, y + h], [x - 1.6, y + h]], c1, 1);
  let d = '';
  for (let i = 1; i < n; i++) d += `M${r1(x + (w * i) / n)} ${y}L${r1(x + (w * i) / n + (i / n - 0.5) * 3.2)} ${y + h}`;
  return `${s}<path fill="none" stroke="${c2}" stroke-width=".7" d="${d}"/>`;
};

function windmill() {
  const sail = (turn) => `<g transform="rotate(${turn} 20 13)">
      ${rc(19.2, 0.6, 1.6, 12.6, WOOD, 0.9)}
      ${rc(20.8, 1.4, 6.6, 9.4, "#f6ecd3", 1.2)}${rc(20.8, 1.4, 6.6, 3.1, TEAM, 0.8)}${lattice(20.8, 1.4, 6.6, 9.4, 3)}</g>`;
  const stones = [18.4, 22, 25.6, 29.4].map((y) => `M${r1(13 + (34 - y) * 0.03)} ${y}H${r1(27 - (34 - y) * 0.03)}`).join('');
  return `
    ${groundShadow(10, 27, 34.4)}
    ${rows(2.5, 33.2, 8, 5.2)}${rows(30, 34, 8, 4.6)}
    ${poly([[27.5, 34.4], [31.8, 31.8], [28, 14.4], [24, 15.4]], shaded(LOOKS.windmill.wall))}<path fill="url(#side-shade)" d="M27.5 34.4 31.8 31.8 28 14.4 24 15.4z"/>
    ${poly([[12.4, 34.4], [27.5, 34.4], [24, 15.4], [16, 15.4]], LOOKS.windmill.wall, 1.5)}<path fill="url(#wall-wash)" opacity=".4" d="M12.4 34.4 27.5 34.4 24 15.4 16 15.4z"/>
    <path fill="none" stroke="#6f6652" stroke-opacity=".5" stroke-width=".6" d="${stones}M17.8 15.6l-.6 3M22.2 18.4l.5 3.6M16.6 22l-.4 3.6M20 25.6v4"/>
    ${rc(13.4, 31.4, 13, 3, '#9a9180', 1)}
    ${rc(18, 27.4, 4.2, 7, TEAM, 1.1)}<path fill="${WOOD}" stroke="${INK}" stroke-width="1" d="M18 27.4a2.1 2.1 0 0 1 4.2 0z"/>
    ${rc(18.6, 20.4, 2.8, 3.4, '#ffe6a0', 1)}
    ${rc(14.8, 14.6, 10.4, 2.4, TEAM, 1.1)}
    ${cover([[15.2, 14.8], [24.8, 14.8], [22.4, 7.6], [17.6, 7.6]], LOOKS.windmill.roof, 1.5)}
    ${poly([[24.8, 14.8], [28, 13], [25.6, 7.6], [22.4, 7.6]], LOOKS.windmill.cap, 1.3)}<path fill="#000" opacity=".16" d="M24.8 14.8 28 13 25.6 7.6 22.4 7.6z"/>
    <g class="blades">${[12, 102, 192, 282].map(sail).join('')}</g>
    <circle cx="20" cy="13" r="2.3" fill="#6b492b" stroke="${INK}" stroke-width="1.2"/><circle cx="19.5" cy="12.5" r=".7" fill="#fff" opacity=".4"/>
    <path fill="var(--leaf-mid, #539547)" stroke="${INK}" stroke-width="1" d="M2.6 33.4a2.4 2.4 0 0 1 4.6 0z"/>`;
}

// A stone ledge where the bank meets the stream, and a short wooden pier with posts under the wheel.
const pier = () => `<g>
    ${[23, 30.4, 37.4].map((x) => `<path d="M${x} 34.6v4" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/><path d="M${x} 34.6v4" stroke="#7a5030" stroke-width="1.1" stroke-linecap="round"/>`).join('')}
    ${rc(21.4, 33.1, 17.6, 1.9, WOOD, 1)}<path fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width=".5" d="M26 33.1v1.9M31 33.1v1.9M35 33.1v1.9"/>
    ${rc(15.2, 33.4, 7, 3.6, '#a99f8c', 1.1)}<path fill="none" stroke="#6f6658" stroke-width=".5" d="M15.2 35.2h7M18.6 33.4v1.8M20.4 35.2V37"/>
  </g>`;

// Mill house with its wheel in a stream on the right. CSS mirrors it when the river is on the left.
function waterwheel() {
  const spokes = [0, 45, 90, 135].map((turn) => `<path transform="rotate(${turn} 28 23)" d="M28 14.4v17.2"/>`).join('');
  const paddles = [0, 45, 90, 135, 180, 225, 270, 315]
    .map((turn) => `<rect x="25.7" y="12.6" width="4.6" height="3" rx=".5" stroke="${INK}" stroke-width=".8" stroke-linejoin="round" transform="rotate(${turn} 28 23)"/>`).join('');
  return `<g class="mill">
    ${blk({ x: 2, w: 14, top: 19, bot: 34, look: LOOKS.waterwheel, roof: 'pitch', h: 7, brick: false })}
    <path fill="none" stroke="#6b492b" stroke-width=".9" d="M2 19h14M2 23.4h14M5.5 19v4.4M9 19v4.4M12.5 19v4.4"/>
    ${rc(2, 28.4, 14, 5.6, '#a99f8c', 1.2)}<path fill="none" stroke="#6f6658" stroke-width=".55" d="M2 31.2h14M6 28.4v2.8M11 28.4v2.8M8 31.2V34M13 31.2V34"/>
    ${rc(4.4, 21.2, 3.8, 3.6, '#ffe6a0', 1)}
    ${door(9.2, 26, 4.2, 8, TEAM)}
    <path fill="var(--river-edge, #569ab8)" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" d="M17 33.2h23v5.8H20a3 3 0 0 1-3-3z"/>
    <path fill="var(--river-fill, #70b2ce)" d="M19.6 34.4h20.4v3.6H21.6a2 2 0 0 1-2-2z"/>
    ${pier()}
    ${rc(21.6, 31, 12.8, 2.4, '#8f8675', 1.1)}
    <g class="wheel">
      <g fill="${WOOD}">${paddles}</g>
      <circle cx="28" cy="23" r="9" fill="none" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="28" cy="23" r="9" fill="none" stroke="#7a5030" stroke-width="1.5"/>
      <circle cx="28" cy="23" r="5" fill="none" stroke="#a9784f" stroke-width="1.1"/>
      <g stroke="#a9784f" stroke-width="1.5">${spokes}</g>
    </g>
    <circle cx="28" cy="23" r="2.3" fill="var(--city)" stroke="${INK}" stroke-width="1.2"/>
    <path fill="var(--river-fill, #70b2ce)" opacity=".85" d="M22 33.2q3-1.5 6 0t6 0t5 0v3H22z"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".8" d="M23 35.6c1.6-.8 3-.8 4.6 0M32 36.8c1.4-.7 2.6-.7 4 0"/>
  </g>`;
}

// The farm and the mine leave the front of the tile open, so the ground below stays in view.
function farm() {
  return `
    ${groundShadow(4, 38, 33.6)}
    ${poly([[26, 33], [34.4, 33], [34.4, 14], [26, 14]], LOOKS.farm.silo, 1.5)}<path fill="#000" opacity=".12" d="M30.2 14h4.2v19h-4.2z"/>
    <path fill="none" stroke="#8f8675" stroke-width=".7" d="M26 19.4h8.4M26 25h8.4M26 30h8.4"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" d="M25.2 14.6a5.2 5.8 0 0 1 10.4 0z"/>
    ${blk({ x: 3, w: 18, top: 18.5, bot: 33.5, look: LOOKS.farm, roof: 'pitch', h: 6.5 })}
    <path fill="none" stroke="#50280e" stroke-opacity=".35" stroke-width=".6" d="M6.6 19.7V33M10.2 19.7V33M13.8 19.7V33M17.4 19.7V33"/>
    ${rc(7.4, 22.6, 10, 11, TEAM, 1.3)}<path fill="none" stroke="#f3ead2" stroke-width="1" d="M7.4 22.6l10 11M17.4 22.6l-10 11M7.4 22.6h10v11"/>
    ${rc(10.6, 19.6, 4, 2.6, '#ffe6a0', 1)}
    ${rows(2, 35, 17, 4, 4, '#e8c75a')}${rows(21, 35, 16, 4, 4, '#7fb04a', '#5f8f34')}
    ${rc(27.2, 28.6, 5, 4.4, '#e5be4f', 1)}<path fill="none" stroke="#a88326" stroke-width=".6" d="M28.8 28.8v4M30.4 28.8v4"/>`;
}

function mine() {
  return `
    ${groundShadow(5, 36, 33.4)}
    ${poly([[3, 33.4], [4.4, 24], [9.6, 16.4], [17, 10], [25, 11.4], [32, 17.6], [37, 26], [37.6, 33.4]], LOOKS.mine.rock, 1.6)}
    ${tint([[25, 11.4], [32, 17.6], [37, 26], [37.6, 33.4], [27, 33.4], [28.4, 22]], '#000', 0.16)}
    ${tint([[4.4, 24], [9.6, 16.4], [17, 10], [15, 20], [8, 26]], '#fff', 0.24)}
    <path fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width=".6" d="M7 29l4-2.5M26.6 19l4 2.6M31.4 28.6l4-1.2M13 15l3.4 2.4M30 14.6l-2.4 3"/>
    <path class="snow-cap" fill="#f7fbff" d="M9.6 16.4 17 10l8 1.4 4 3.6c-2 1-3-.3-5 .6-2 .9-3.6 1.2-6 .3-2.2-.5-4 .8-6 .2-1.3-.3-1.6-.7-2.4-.7z"/>
    <path fill="#2c2620" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" d="M12.4 33.4V23.6h13.2v9.8z"/>
    <path fill="#000" d="M13.4 33.2V24.4h11.2v8.8z"/>
    ${rc(10.8, 21.2, 16.4, 2.8, LOOKS.mine.trim, 1.2)}${rc(10.6, 23.6, 2.4, 9.8, LOOKS.mine.trim, 1.2)}${rc(25.2, 23.6, 2.4, 9.8, LOOKS.mine.trim, 1.2)}
    <path fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width=".6" d="M13 25l-2.2 3M25.2 25l2.4 3"/>
    ${rc(15.4, 16.6, 8.4, 3.6, 'var(--city)', 1.2)}
    <circle cx="19.6" cy="26.6" r="1.1" fill="#ffe188"/>
    <path fill="#6f6a60" stroke="${INK}" stroke-width=".7" stroke-linejoin="round" d="M13.6 33.4h10.4l5.6 6h-21.4z"/>
    <path stroke="#3d3a35" stroke-width="1.2" d="M15.4 33.8 11.2 39.2M22.4 33.8 27 39.2"/>
    <path stroke="#8f8576" stroke-width="1" d="M13.6 35.4h10.8M12.2 37.4h13.2"/>
    ${poly([[27, 30.4], [36.6, 30.4], [35.4, 36], [28.2, 36]], 'var(--city)', 1.2)}
    <path fill="#3b3631" stroke="${INK}" stroke-width="1" stroke-linejoin="round" d="M27.6 30.4l1.6-2.2 2.4-.9 2.4 1 2.4 2.1z"/>
    <circle cx="29.6" cy="36.6" r="1.4" fill="#4b4740" stroke="${INK}" stroke-width=".8"/><circle cx="34" cy="36.6" r="1.4" fill="#4b4740" stroke="${INK}" stroke-width=".8"/>`;
}

// Three long blades around 0,0. CSS spins them.
const rotor = `<g class="rotor" fill="#fff" stroke="#5d6470" stroke-width=".6" stroke-linejoin="round">${[0, 120, 240]
  .map((turn) => `<path transform="rotate(${turn})" d="M-1.4 0C-2.2-4-1.2-9 0-12.8 1.2-9 2.2-4 1.4 0z"/>`).join('')}</g>`;

const bolt = (x, y) => `<path transform="translate(${x} ${y})" fill="#f7cf55" stroke="${INK}" stroke-width=".6" stroke-linejoin="round" d="M.8-4-2.6.6h2.2l-.8 3.3L2.4-.8H.1z"/>`;

// One giant turbine behind a small one, on a power station.
function megaturbine() {
  const turbine = (x, y, size, foot) => `
    ${poly([[x - 0.9 * size, foot], [x + 0.9 * size, foot], [x + 0.55 * size, y], [x - 0.55 * size, y]], '#f0f2f4', 1.2)}
    <path fill="#9fa9b3" opacity=".6" d="M${x} ${y}h${0.55 * size}L${x + 0.9 * size} ${foot}H${x}z"/>
    <g transform="translate(${x} ${y}) scale(${size})">${rotor}<circle r="1.9" fill="var(--city)" stroke="${INK}" stroke-width=".9"/></g>`;
  return `
    ${groundShadow(4, 30, 35)}
    ${turbine(11, 16, 0.55, 28)}${turbine(29, 14.5, 1.1, 33)}
    ${blk({ x: 3, w: 17, top: 27, bot: 35, look: LOOKS.megaturbine })}
    ${win(5.6, 29.6, 3.4, 3.4)}${win(11.4, 29.6, 3.4, 3.4, true)}${bolt(17, 30.4)}
    ${rc(21.8, 31, 4, 4, '#8d99a3', 1)}`;
}

// Power station with a big steel wheel. It faces the river the same way as the water wheel.
function hydroplant() {
  const spokes = [0, 30, 60, 90, 120, 150].map((turn) => `<path transform="rotate(${turn} 28 23)" d="M28 13.6v18.8"/>`).join('');
  const paddles = Array.from({ length: 12 }, (_, i) => i * 30)
    .map((turn) => `<rect x="26" y="12" width="4" height="3.2" rx=".5" stroke="${INK}" stroke-width=".7" transform="rotate(${turn} 28 23)"/>`).join('');
  return `<g class="mill">
    ${blk({ x: 2, w: 15, top: 13, bot: 34, look: LOOKS.hydroplant })}
    <path fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".6" d="M2 19h15M2 25h15"/>
    ${win(4.4, 15.4, 3.4, 3.4)}${win(11, 15.4, 3.4, 3.4)}${win(4.4, 21.2, 3.4, 3.4, true)}${win(11, 21.2, 3.4, 3.4)}
    ${rc(4, 28, 11, 6, '#7d8490', 1.2)}${bolt(9.5, 31)}
    <path stroke="#5d6470" stroke-width="1.6" stroke-linecap="round" d="M10 12.4V4M5.4 6.4h9.2M6.4 9.2h7.2"/><path fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width=".5" d="M5.4 6.4q4.6 2.4 9.2 0"/>
    ${rc(16, 26.4, 6.4, 2.6, '#9aa3ac', 1)}
    <path fill="var(--river-edge, #59b2d4)" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" d="M17.5 33.2h22.5v5.8H20.5a3 3 0 0 1-3-3z"/>
    <path fill="var(--river-fill, #70c7e6)" d="M20 34.4h20v3.6H22a2 2 0 0 1-2-2z"/>
    ${pier()}
    <g class="wheel">
      <g fill="#4f7f9c">${paddles}</g>
      <circle cx="28" cy="23" r="9.6" fill="none" stroke="${INK}" stroke-width="3.2"/>
      <circle cx="28" cy="23" r="9.6" fill="none" stroke="#6f7f8c" stroke-width="2"/>
      <circle cx="28" cy="23" r="5.4" fill="none" stroke="#8fa1ae" stroke-width="1.2"/>
      <g stroke="#8fa1ae" stroke-width="1.3">${spokes}</g>
    </g>
    <circle cx="28" cy="23" r="2.6" fill="var(--city)" stroke="${INK}" stroke-width="1.2"/>
    <path fill="var(--river-fill, #70c7e6)" opacity=".85" d="M22 33.2q3-1.5 6 0t6 0t5 0v3H22z"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1.1" stroke-linecap="round" fill="none" opacity=".9" d="M22 35.6c1.6-.8 3-.8 4.6 0M31 36.8c1.4-.7 2.6-.7 4 0"/>
  </g>`;
}

// Like the farm and the mine, these leave the front of the tile open.
function deepmine() {
  return `
    ${groundShadow(4, 36, 33.4)}
    ${poly([[2.6, 33.4], [5, 24], [11, 16.4], [19, 12], [28, 14], [34, 21], [37.6, 33.4]], LOOKS.deepmine.rock, 1.6)}
    ${tint([[28, 14], [34, 21], [37.6, 33.4], [26, 33.4]], '#000', 0.2)}${tint([[5, 24], [11, 16.4], [19, 12], [16, 22]], '#fff', 0.18)}
    <path class="snow-cap" fill="#f7fbff" d="M11 16.4 19 12l9 2 3 3.4c-2 .9-3.4-.2-5.4.4-2.5.9-5 .8-8.4-.3-2.2-.6-3.6.8-5.2.2z"/>
    ${poly([[18, 33.4], [30, 33.4], [30, 25.4], [24, 21.4], [18, 25.4]], '#2c2620', 1.2)}<path fill="#000" d="M19.6 33.2V26.2l4.4-3 4.4 3v7z"/>
    <path fill="none" stroke="#4d5560" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M16.4 33 22 5.6h4L31.6 33"/>
    <path fill="none" stroke="#8a95a0" stroke-width="1.1" d="M19 20h10M17.8 26.4h12.4M19 20l10 6.4M29 20l-10 6.4"/>
    <path fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width=".5" d="M22 5.6 16.4 33M26 5.6 31.6 33"/>
    <circle cx="24" cy="9" r="4.2" fill="#f7cf55" stroke="${INK}" stroke-width="1.3"/><circle cx="24" cy="9" r="1.2" fill="#8a6a1c"/>
    <path fill="none" stroke="#8a6a1c" stroke-width=".7" d="M24 5.2v7.6M20.2 9h7.6"/>
    ${poly([[19.6, 5.6], [28.4, 5.6], [24, 1]], 'var(--city)', 1.4)}
    ${blk({ x: 2.4, w: 13, top: 22.4, bot: 34.4, look: LOOKS.deepmine })}
    ${win(4.6, 25, 3.4, 3.4, true)}${rc(9.6, 27.4, 4.2, 7, TEAM, 1)}
    <path fill="#6f6a60" stroke="${INK}" stroke-width=".7" stroke-linejoin="round" d="M19.6 33.4h8.8l5.6 6H14z"/>
    <path stroke="#3d3a35" stroke-width="1.1" d="M21 33.8 16.4 39.2M27 33.8 31.6 39.2"/>
    <path stroke="#8f8576" stroke-width=".9" d="M19.6 35.4h8.8M17.6 37.4h12.8"/>
    ${poly([[31.2, 31], [38, 31], [37, 36.4], [32.2, 36.4]], 'var(--city)', 1.2)}
    <path fill="#3b3631" stroke="${INK}" stroke-width=".9" stroke-linejoin="round" d="M31.8 31l1.2-1.8 2-.7 1.8.8 1.4 1.7z"/>
    <circle cx="33.2" cy="37" r="1.2" fill="#4b4740" stroke="${INK}" stroke-width=".7"/><circle cx="36.4" cy="37" r="1.2" fill="#4b4740" stroke="${INK}" stroke-width=".7"/>`;
}

function greenhouse() {
  const front = [[3, 18.6], [27, 18.6], [27, 34], [3, 34]];
  const plants = [5.4, 9.4, 13.4, 17.4, 21.4, 25].map((x, i) => `
      <path stroke="#4f8a35" stroke-width="1.1" stroke-linecap="round" d="M${x} 33.6v-5"/>
      <circle cx="${x}" cy="27.6" r="2" fill="${i % 2 ? '#7bbd52' : '#5fa447'}"/><circle cx="${x + 0.8}" cy="29.4" r="1" fill="#f2cc4d"/>`).join('');
  const roofLines = [0.25, 0.5, 0.75].map((t) => `M${r1(3 + 24 * t)} 18.6L${r1(3 + 24 * t + 3 * t)} 11`).join('');
  return `
    ${groundShadow(4, 27, 34.2)}
    ${poly([[27, 34], [33.5, 29.8], [33.5, 13.6], [27, 18]], '#a9d3de', 1.3)}<path fill="url(#side-shade)" d="M27 34 33.5 29.8 33.5 13.6 27 18z"/>
    <path fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".8" d="M27 25.6 33.5 21.6M30.2 15.8V31.9"/>
    ${poly(front, '#dcf1f4', 1.5)}
    ${plants}
    ${tint(front, '#a9dcea', 0.38)}${tint([[3, 18.6], [14, 18.6], [3, 29]], '#fff', 0.4)}
    <path fill="none" stroke="#fff" stroke-width="1.1" d="M9 18.6V34M15 18.6V34M21 18.6V34M3 26.2H27"/>
    ${poly([[3, 18.6], [27, 18.6], [33.5, 13.6], [9.6, 13.6]], '#c4e6ee', 1.5)}
    <path fill="none" stroke="#fff" stroke-width=".9" d="${roofLines}"/>
    ${tint([[3, 18.6], [14, 18.6], [20.5, 13.6], [9.6, 13.6]], '#fff', 0.35)}
    ${poly([[3, 18.6], [27, 18.6], [33.5, 13.6], [9.6, 13.6]], 'none', 1.5)}
    ${rc(2, 18, 25.6, 2, 'var(--city)', 1.2)}
    ${rc(3, 32, 24, 2.2, 'var(--city)', 1.2)}
    ${rc(31.4, 33.2, 4.4, 3.6, '#a4623f', 1)}${bush(33.6, 32.6, 2.4)}${rc(0.8, 35.4, 3.2, 2.6, '#c28b5a', 1)}`;
}


function levelUpIcon() {
  return `
    <circle cx="20" cy="20" r="14" fill="#fff3cd" stroke="#c99a1e" stroke-width="2"/>
    <path fill="#3d8b47" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" d="M20 9.5 29 19h-5v4.5h-8V19h-5z"/>
    <rect x="16" y="25.5" width="8" height="3.6" rx=".9" fill="#3d8b47" stroke="#fff" stroke-width="1"/>`;
}



function clearIcon() {
  return `
    <circle cx="20" cy="20" r="14" fill="#f7dfd6" stroke="#c85c3f" stroke-width="2"/>
    <path fill="none" stroke="#b3472b" stroke-width="4" stroke-linecap="round" d="M14 14l12 12M26 14 14 26"/>
    <circle cx="10.5" cy="30" r="1.8" fill="#d9cab8"/>
    <circle cx="29.5" cy="10" r="1.6" fill="#d9cab8"/>`;
}

// ---- Modern oblique buildings -------------------------------------------------------------------
// Each building is a chunky miniature seen from the front and a little from above: a front wall, a
// darker side wall on the right (OD across, OL up) and a roof plane in the owner's colour on top.
const OD = 6.5;
const OL = 4.2;
const GLASS = 'var(--win, #94c9d9)';
const r1 = (n) => Math.round(n * 100) / 100;
const poly = (pts, fill, w = 1.2) => `<path fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" d="M${pts.map(([px, py]) => `${r1(px)} ${r1(py)}`).join('L')}z"/>`;
const rc = (x, y, w, h, fill, sw = 1.2) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, sw);
// A roof plane. The class lets the soft light in `cached` find it, whatever its colour.
const cover = (pts, fill, w = 1.2) => poly(pts, fill, w).replace('<path', '<path class="roof"');
const tint = (pts, fill, op) => `<path fill="${fill}" opacity="${op}" d="M${pts.map(([px, py]) => `${r1(px)} ${r1(py)}`).join('L')}z"/>`;
const win = (x, y, w, h, lit = false) => `${rc(x - 0.5, y + h, w + 1, 1, '#f3eee3', 0.7)}${rc(x, y, w, h, lit ? '#ffe6a0' : GLASS, 1)}`
  + `<path fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".6" d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}"/>${tint([[x, y], [x + w * 0.5, y], [x, y + h * 0.6]], '#fff', 0.35)}`;
// A window on the right-hand wall, between u0 and u1 across its depth.
const sideWin = (xr, u0, u1, y, h) => {
  const s = OL / OD;
  return poly([[xr + u0, y - u0 * s], [xr + u1, y - u1 * s], [xr + u1, y + h - u1 * s], [xr + u0, y + h - u0 * s]], GLASS, 0.9)
    + tint([[xr + u0, y - u0 * s], [xr + u1, y - u1 * s], [xr + u1, y + h - u1 * s], [xr + u0, y + h - u0 * s]], '#14202c', 0.22);
};
const door = (x, y, w, h, fill = '#6e4a2f') => `${rc(x, y, w, h, fill, 1.1)}<circle cx="${r1(x + w - 1)}" cy="${r1(y + h * 0.55)}" r=".55" fill="#f2c94c"/>`;
// The owner's flag on a pole, with its foot at (x, y).
const pennant = (x, y, h = 7) => `<path stroke="${INK}" stroke-width="1.2" stroke-linecap="round" d="M${x} ${y}V${r1(y - h)}"/><path fill="var(--city)" stroke="${INK}" stroke-width="1" stroke-linejoin="round" d="M${x} ${r1(y - h)}l6.6.5-1.6 1.9 1.6 1.9-6.6.2z"/>`;
const bush = (x, y, r, c = 'var(--leaf-mid, #539547)') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.1"/><circle cx="${r1(x - r * 0.3)}" cy="${r1(y - r * 0.3)}" r="${r1(r * 0.35)}" fill="#fff" opacity=".25"/>`;
const lamp = (x, y) => `<path stroke="${INK}" stroke-width="1.3" stroke-linecap="round" d="M${x} ${y + 7}V${y}"/><circle cx="${x}" cy="${y - 0.5}" r="1.3" fill="#ffe6a0" stroke="${INK}" stroke-width=".8"/>`;
const chimney = (x, y, w, h) => `${rc(x, y, w, h, '#b5604a', 1.1)}${rc(x - 0.6, y - 1.1, w + 1.2, 1.5, '#8e4a39', 1)}<path stroke="#000" stroke-opacity=".18" stroke-width=".6" d="M${x} ${y + h * 0.4}h${w}M${x} ${y + h * 0.75}h${w}"/>`;
const puff = (x, y) => `<g class="chimney-puff"><circle cx="${x}" cy="${y}" r="1.5" fill="#fff" opacity=".78"/><circle cx="${x + 2.2}" cy="${y - 1.8}" r="1.1" fill="#fff" opacity=".55"/></g>`;

// The box itself: shadow, side wall, front wall, then a flat roof plane or a pitched roof.
// `look` holds the colours of the wall and the roof, the same as in 2.5D. The owner's colour is on the eaves or the edge of a flat roof.
function blk({ x, w, top, bot, look, roof = 'flat', h = 7, brick = false }) {
  const { wall } = look;
  const side = shaded(wall);
  const xr = x + w;
  const sideFace = [[xr, top], [xr + OD, top - OL], [xr + OD, bot - OL], [xr, bot]];
  let s = `<path fill="rgba(30,35,30,.24)" d="M${x + 2} ${bot}H${xr}L${xr + OD} ${bot - OL}L${xr + OD + 5.5} ${bot - OL + 3.4}L${x + 8} ${bot + 3.4}z"/>`;
  s += poly(sideFace, side) + `<path fill="url(#side-shade)" d="M${xr} ${top}L${xr + OD} ${top - OL}V${bot - OL}L${xr} ${bot}z"/>`;
  s += tint([[xr, bot - 2.2], [xr + OD, bot - OL - 2.2], [xr + OD, bot - OL], [xr, bot]], '#1e231e', 0.28);
  if (roof === 'pitch') s += poly([[xr, top], [xr + OD, top - OL], [xr + OD / 2, top - OL / 2 - h]], side, 1.2) + tint([[xr, top], [xr + OD, top - OL], [xr + OD / 2, top - OL / 2 - h]], '#1e1a24', 0.2);
  s += rc(x, top, w, bot - top, wall, 1.2) + `<path fill="url(#wall-wash)" opacity=".42" d="M${x} ${top}h${w}V${bot}H${x}z"/>`;
  if (brick) {
    let lines = '';
    for (let yy = top + 2.4; yy < bot - 2; yy += 2.4) lines += `M${x} ${r1(yy)}h${w}`;
    s += `<path fill="none" stroke="#5a2a1c" stroke-opacity=".22" stroke-width=".55" d="${lines}"/>`;
  }
  s += tint([[x, bot - 2.2], [xr, bot - 2.2], [xr, bot], [x, bot]], '#1e231e', 0.26);
  s += poly([[x, top], [xr, top], [xr, bot], [x, bot]], 'none', 1.5);
  if (roof === 'pitch') {
    const e = 1.4;
    const apex = top - OL / 2 - h;
    const quad = [[x - e, top + 1.2], [xr + e, top + 1.2], [xr + OD / 2 + 0.6, apex], [x + OD / 2 - 0.6, apex]];
    s += cover(quad, look.roof, 1.5);
    let rows = '';
    for (let i = 1; i < 4; i++) {
      const t = i / 4;
      const yy = top + 1.2 + (apex - top - 1.2) * t;
      rows += `M${r1(x - e + (OD / 2 + e - 0.6) * t)} ${r1(yy)}H${r1(xr + e + (OD / 2 - e + 0.6) * t)}`;
    }
    s += `<path fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".7" d="${rows}"/>`;
    s += `<path fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".9" stroke-linecap="round" d="M${r1(x + 0.5)} ${r1(top + 0.2)}L${r1(x + OD / 2)} ${r1(apex + 0.6)}"/>`;
    s += rc(x - e, top + 0.2, w + e * 2, 2, TEAM, 1);
  } else {
    s += rc(x - 0.6, top, w + 1.2, 2.4, TEAM, 1.1) + poly([[xr + 0.6, top], [xr + OD + 0.6, top - OL], [xr + OD + 0.6, top - OL + 2.4], [xr + 0.6, top + 2.4]], TEAM_DARK, 1.1);
    const plane = [[x - 0.6, top], [xr + 0.6, top], [xr + OD + 0.6, top - OL], [x + OD - 0.6, top - OL]];
    s += cover(plane, look.roof, 1.4);
    s += tint([[x + 1.4, top - 0.9], [xr - 0.6, top - 0.9], [xr + OD - 1, top - OL + 0.9], [x + OD + 0.6, top - OL + 0.9]], '#000', 0.12);
  }
  return s;
}

const stack = (x, y, w, h) => chimney(x, y, w, h) + puff(r1(x + w / 2), r1(y - 2.4)); // A house's chimney and its smoke.

// The yard of a house in the flat view: the same thing as in 2.5D, in front of the left corner.
const YARDS_FLAT = {
  clothesline: `<path fill="none" stroke="${INK}" stroke-width=".9" stroke-linecap="round" d="M.8 37.6V31M9.8 37.6V31M.8 31.6Q5.3 32.8 9.8 31.6"/><path fill="#fff" stroke="${INK}" stroke-width=".5" d="M2 32h2.6v3H2z"/><path fill="#e58b78" stroke="${INK}" stroke-width=".5" d="M5.8 32.2h2.4v2.5H5.8z"/>`,
  mailbox: `<path stroke="${INK}" stroke-width="1.2" stroke-linecap="round" d="M5 38v-3.4"/><path fill="var(--city)" stroke="${INK}" stroke-width=".7" d="M2.8 34.8v-1.6q0-1.2 1.2-1.2h3.2v2.8z"/>`,
  flowerbed: `<rect x="1.4" y="35.4" width="9" height="2.8" rx="1.2" fill="#96693f" stroke="${INK}" stroke-width=".7"/><path class="blooms" stroke="#f7cf55" stroke-width="1.7" stroke-linecap="round" d="M3 35.6h.01M7.4 35.6h.01"/><path class="blooms" stroke="#e5688a" stroke-width="1.7" stroke-linecap="round" d="M5.2 35.2h.01M9.2 35.4h.01"/>`,
  choppingblock: `<path fill="#a87446" stroke="${INK}" stroke-width=".8" stroke-linejoin="round" d="M3 35.4v2.4q2 1 4 0v-2.4z"/><ellipse cx="5" cy="35.4" rx="2" ry=".8" fill="#f0cf9c" stroke="${INK}" stroke-width=".6"/><path stroke="#6b4a2c" stroke-width=".9" stroke-linecap="round" d="M5.4 35.2l2.8-3.2"/><path fill="#d5dde2" stroke="${INK}" stroke-width=".5" d="M4.4 35.2l1.8-1.6.8.8-1.4 1.4z"/>`,
};

function houseCottage(look = LOOKS.house[0]) {
  return `${blk({ x: 8, w: 17, top: 23, bot: 33.5, look, roof: 'pitch', h: 7 })}
    ${stack(look.swap ? 13.4 : 19, 12, 3.2, 5.6)}
    ${door(11, 26.4, 4.6, 7.1, TEAM)}${win(18.6, 26.2, 4.4, 4.2, true)}${sideWin(25, 1.6, 4.8, 27, 3.4)}
    ${bush(6.4, 32, 2.3)}`;
}

function houseFamily(look = LOOKS.house[0]) {
  return `${blk({ x: 6, w: 21, top: 21, bot: 34, look, roof: 'pitch', h: 8 })}
    ${stack(look.swap ? 12 : 20.5, 9.4, 3.4, 6.4)}
    ${win(8.6, 24.4, 4.6, 4.6)}${door(14.6, 26.2, 4.8, 7.8, TEAM)}${win(21, 24.4, 4.6, 4.6, true)}${sideWin(27, 1.6, 4.8, 25, 4.4)}
    ${bush(35.6, 33.2, 2.2, 'var(--leaf-dark, #3b763b)')}`;
}

function houseTownhouse(look = LOOKS.house[0]) {
  return `${blk({ x: 8, w: 19, top: 15, bot: 34.5, look, roof: 'pitch', h: 6.5 })}
    ${stack(look.swap ? 13 : 22, 4.8, 3.2, 6.4)}
    ${win(10.2, 18.6, 4.2, 4.6, true)}${win(15.4, 18.6, 4.2, 4.6)}${win(20.6, 18.6, 4.2, 4.6)}
    ${win(10.2, 27, 4.2, 4.6)}${door(15.4, 26.6, 4.6, 7.9, TEAM)}${win(20.8, 27, 4.2, 4.6, true)}
    ${sideWin(27, 1.6, 4.8, 19.6, 4.4)}${sideWin(27, 1.6, 4.8, 28, 4)}
    ${rc(14.4, 25.2, 6.6, 1.5, '#f1ece0', 0.9)}${lamp(4.6, 27.4)}`;
}

function houseVilla(look = LOOKS.house[0]) {
  return `${blk({ x: 4, w: 26, top: 17, bot: 35, look, roof: 'pitch', h: 8 })}
    ${rc(13.4, 9.6, 6.4, 5, look.wall, 1.1)}${win(14.9, 10.6, 3.4, 3.2, true)}${poly([[12.4, 9.8], [16.6, 6], [20.8, 9.8]], 'var(--city)', 1.2)}
    ${stack(look.swap ? 8.4 : 25, 5.8, 3.2, 6.4)}
    ${win(6.6, 20.4, 4.4, 4.4)}${win(14.6, 20.4, 4.4, 4.4, true)}${win(22.6, 20.4, 4.4, 4.4)}
    ${win(6.6, 28.4, 4.4, 4.6)}${win(22.6, 28.4, 4.4, 4.6)}${door(14.2, 27.4, 5, 7.6, TEAM)}
    ${rc(12.8, 26.4, 7.8, 1.7, '#f1ece0', 0.9)}${rc(13.2, 28, 1.1, 7, '#fbf8ef', 0.7)}${rc(19.1, 28, 1.1, 7, '#fbf8ef', 0.7)}
    ${sideWin(30, 1.6, 4.8, 21, 4.4)}${sideWin(30, 1.6, 4.8, 29, 4.2)}
    ${bush(3.6, 34, 2.4)}${bush(37.4, 33, 2.2, 'var(--leaf-dark, #3b763b)')}`;
}

function apartment(garden = false) {
  const rows = [9.6, 15.9, 22.2];
  const cols = [9.4, 16.2, 23];
  const out = [blk({ x: 7, w: 22, top: 7, bot: 34.5, look: LOOKS.apartment })];
  rows.forEach((wy, ri) => cols.forEach((wx, ci) => {
    out.push(win(wx, wy, 3.8, 4, (ri + ci) % 3 === 0));
    if ((ri === 1 && ci !== 1) || (ri === 2 && ci === 1)) out.push(rc(wx - 1, wy + 4.2, 5.8, 1.5, TEAM, 0.9), `<path fill="none" stroke="${INK}" stroke-width=".7" d="M${wx - 1} ${wy + 4.2}v-1.3M${wx + 4.8} ${wy + 4.2}v-1.3"/>`);
  }));
  rows.forEach((wy) => out.push(sideWin(29, 1.4, 5, wy, 4)));
  out.push(
    rc(7, 27.8, 22, 6.7, '#b8664d', 1.2), '<path fill="none" stroke="#5a2a1c" stroke-opacity=".25" stroke-width=".55" d="M7 30h22M7 32.2h22"/>',
    win(8.8, 28.8, 4.4, 4, true), door(15.6, 28.4, 5, 6.1, TEAM), win(22.8, 28.8, 4.4, 4),
    rc(14.4, 26.6, 7.4, 1.6, '#c9644d', 1), sideWin(29, 1.4, 5, 29, 4),
    // The roof garden of Rooftop Homes, or a water tank on legs
    ...(garden ? [rooftopFlat()] : [
    `<path stroke="${INK}" stroke-width="1" d="M19.6 3.3V6M25.6 3.3V6M22.4 3V5.8"/>`,
    rc(19, -1.6, 7.2, 5, '#c28b5a', 1.1), `<ellipse cx="22.6" cy="-1.6" rx="3.6" ry="1.2" fill="#d9a674" stroke="${INK}" stroke-width="1"/>`,
    '<path stroke="#6b4426" stroke-opacity=".6" stroke-width=".6" d="M19 .1h7.2M19 1.8h7.2"/>']),
    pennant(12.6, 5.6), bush(5, 33.6, 2.2),
  );
  return out.join('');
}

// The giant shopping bag on the shop's roof, with its foot at (x, y).
const bag = (x, y) => `<g transform="translate(${x} ${y})"><path fill="none" stroke="${INK}" stroke-width="1.3" d="M-1.9-6.4V-7.6a1.9 1.9 0 0 1 3.8 0v1.2"/><path fill="#f59ab5" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="M-3.8-6.4H3.8L4.5 0H-4.5z"/><path fill="#fff6e2" d="M-3.9-4.3H3.9L4-2.3H-4z"/></g>`;

function shop() {
  const stripes = [0, 1, 2, 3, 4, 5].map((i) => poly([[4.4 + i * 4.1, 22.2], [8.5 + i * 4.1, 22.2], [8.9 + i * 4.1, 26], [4.8 + i * 4.1, 26]].map(([a, b]) => [a - 0.4, b]), i % 2 ? '#fbf6ea' : TEAM, 0.9)).join('');
  return `${blk({ x: 4, w: 25, top: 10, bot: 34, look: LOOKS.shop })}
    ${win(7, 12.8, 4.4, 4.4)}${win(14.4, 12.8, 4.4, 4.4, true)}${win(21.8, 12.8, 4.4, 4.4)}${sideWin(29, 1.4, 5, 13, 4.4)}
    <path fill="#fff6e2" d="M9.4 9.4h4.2l5-3.2h-4.2zM17.8 9.4H22l5-3.2h-4.2z"/>${bag(20, 8.4)}
    ${rc(5.4, 26.4, 18, 7.6, GLASS, 1.2)}<path fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".7" d="M11.4 26.4V34M17.4 26.4V34"/>${tint([[5.4, 26.4], [10, 26.4], [5.4, 32]], '#fff', 0.35)}
    ${door(23.6, 26.6, 4.2, 7.4, TEAM)}
    ${stripes}
    ${sideWin(29, 1.4, 5, 28, 4.4)}
    ${rc(31.2, 31.4, 3, 2.6, '#a4623f', 1)}${bush(32.7, 30.8, 1.5)}`;
}

function factory() {
  const x = 3, w = 26, s = 26 / 3, top = 20, bot = 34, xr = x + w;
  const out = [blk({ x, w, top, bot, look: LOOKS.factory })];
  out.push(poly([[x, top], [xr, top], [xr + OD, top - OL], [x + OD, top - OL]], '#8f897c', 1.2));
  for (let i = 0; i < 3; i++) {
    const a = [x + i * s, top];
    const b = [x + (i + 1) * s, top - 6.4];
    const c = [x + (i + 1) * s, top];
    const sh = ([px, py]) => [px + OD, py - OL];
    out.push(poly([b, c, sh(c), sh(b)], GLASS, 1.1), tint([b, c, sh(c), sh(b)], '#14202c', 0.16));
    out.push(cover([a, b, sh(b), sh(a)], LOOKS.factory.roof, 1.3));
    out.push(poly([a, b, c], LOOKS.factory.roof, 1.3));
  }
  out.push(
    `<path fill="none" stroke="#000" stroke-opacity=".16" stroke-width=".6" d="${[8.3, 12.6, 16.9, 21.2, 25.5].map((vx) => `M${vx} ${top + 2.6}V${bot - 2.5}`).join('')}"/>`,
    rc(x - 0.6, top - 0.4, w + 1.2, 2.2, TEAM, 1.1), rc(6, 23.4, 4, 3, GLASS, 1), rc(12, 23.4, 4, 3, GLASS, 1),
    rc(18, 25.2, 8.6, 8.8, TEAM, 1.2), '<path fill="none" stroke="#000" stroke-opacity=".25" stroke-width=".6" d="M18 27.4h8.6M18 29.6h8.6M18 31.8h8.6"/>',
    chimney(4.2, 3.4, 3.8, 17), chimney(9.4, 8, 3.2, 11), puff(6.2, 0.4),
    '<path fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".7" d="M4.4 12h3.4"/>',
    rc(32.6, 31, 3, 3, '#b98750', 1), rc(30.2, 31.6, 2.6, 2.4, '#a4733f', 1),
  );
  return out.join('');
}

function school() {
  const cols = [5.2, 10, 14.8, 19.6, 24.4];
  const out = [blk({ x: 4, w: 25, top: 16, bot: 34, look: LOOKS.school })];
  // clock tower with its own small roof plane
  out.push(
    poly([[23, 7], [26, 5.2], [26, 14.2], [23, 16]], shaded(LOOKS.school.trim), 1.2), rc(13, 7, 10, 9, LOOKS.school.trim, 1.3),
    cover([[12.2, 7], [23.8, 7], [26.8, 5.2], [15.2, 5.2]], LOOKS.school.roof, 1.3),
    `<circle cx="18" cy="11.4" r="3.1" fill="#fffaf0" stroke="${INK}" stroke-width="1.1"/><path fill="none" stroke="${INK}" stroke-width=".9" stroke-linecap="round" d="M18 11.4V9.2M18 11.4l1.6 1"/>`,
    `<path stroke="#5d6470" stroke-width="1" stroke-linecap="round" d="M20.6 5.6V-1"/><path fill="var(--city)" stroke="${INK}" stroke-width="1" stroke-linejoin="round" d="M20.6 -1l5 1.5-5 1.5z"/>`,
  );
  cols.forEach((wx, i) => { out.push(win(wx, 19.6, 3.4, 4.4)); if (i !== 2) out.push(win(wx, 27, 3.4, 4.6, i % 2 === 0)); });
  out.push(sideWin(29, 1.4, 5, 20, 4.4), sideWin(29, 1.4, 5, 27.4, 4.4), door(13.4, 26.4, 6.4, 7.6, TEAM), '<path stroke="#fff" stroke-opacity=".7" stroke-width=".6" d="M16.6 26.4V34"/>');
  out.push(rc(11.6, 33.4, 10, 1.8, '#d7d1c3', 1), bush(36, 33.2, 2.1));
  return out.join('');
}

function colonnade(x0, x1, top, bot, n) {
  let s = '';
  const gap = (x1 - x0 - 2.8) / (n - 1);
  for (let i = 0; i < n; i++) s += rc(x0 + i * gap, top, 2.8, bot - top, '#fbf8ef', 0.9) + `<path stroke="#000" stroke-opacity=".16" stroke-width=".6" d="M${r1(x0 + i * gap + 1.9)} ${top}V${bot}"/>`;
  return s;
}

// Cream walls, a copper-green roof, columns, and a clock tower with the city's flag.
function townHall() {
  const { wall, roof } = LOOKS.townhall;
  const [x, w, xr, top, bot] = [4, 27, 31, 19, 34];
  return [
    `<path fill="rgba(30,35,30,.24)" d="M${x + 2} ${bot}H${xr}L${xr + OD} ${bot - OL}l5 3.4L${x + 8} ${bot + 3.4}z"/>`,
    poly([[xr, top], [xr + OD, top - OL], [xr + OD, bot - OL], [xr, bot]], shaded(wall)),
    sideWin(xr, 1.4, 5, 22, 4), sideWin(xr, 1.4, 5, 28.4, 3.4),
    poly([[x - 1, top], [x + 4, top - 5], [xr + OD - 2, top - 5 - OL / 2], [xr + OD + 1, top - OL], [xr + 1, top]], roof, 1.4),
    pennant(17.5, 3.2, 3), rc(14, 7, 7, 12, '#fdf4df', 1.3), poly([[13, 7.4], [22, 7.4], [17.5, 2.6]], roof, 1.2),
    `<circle cx="17.5" cy="11.4" r="2.4" fill="#fffdf4" stroke="${INK}" stroke-width=".9"/><path fill="none" stroke="${INK}" stroke-width=".7" stroke-linecap="round" d="M17.5 9.9v1.5h1.2"/>`,
    rc(x, top, w, bot - top, wall, 1.4), rc(x - 1.2, top - 0.6, w + 2.4, 2.2, TEAM, 1.1),
    door(14.8, 26, 5.4, 6.4, TEAM), win(8, 23, 3.4, 5), win(23.6, 23, 3.4, 5, true),
    colonnade(5.4, 29.6, top + 1.6, bot - 1.6, 4),
    rc(x - 1, bot - 2.2, w + 2, 1.2, '#dad4c6', 1), rc(x - 2, bot - 1, w + 4, 1.2, '#cfc9ba', 1),
  ].join('');
}

function library() {
  const x = 5, w = 25, xr = 30, top = 18, bot = 34;
  const out = [`<path fill="rgba(30,35,30,.24)" d="M${x + 2} ${bot}H${xr}L${xr + OD} ${bot - OL}L${xr + OD + 5.5} ${bot - OL + 3.4}L${x + 8} ${bot + 3.4}z"/>`];
  out.push(poly([[xr, top], [xr + OD, top - OL], [xr + OD, bot - OL], [xr, bot]], shaded(LOOKS.library.wall)), `<path fill="url(#side-shade)" d="M${xr} ${top}L${xr + OD} ${top - OL}V${bot - OL}L${xr} ${bot}z"/>`);
  out.push(sideWin(xr, 1.4, 5, 21, 6), sideWin(xr, 1.4, 5, 29, 3.4));
  // roof plane on the right slope of the pediment
  out.push(cover([[x + w / 2, 9], [xr + 1, top], [xr + OD + 1, top - OL], [x + w / 2 + OD, 9 - OL]], LOOKS.library.roof, 1.4), tint([[xr - 4, top - 4.5], [xr + 1, top], [xr + OD + 1, top - OL], [xr + OD - 3, top - OL - 4.5]], '#14202c', 0.18));
  out.push(rc(x, top, w, bot - top, LOOKS.library.wall, 1.4), `<path fill="url(#wall-wash)" opacity=".4" d="M${x} ${top}h${w}V${bot}H${x}z"/>`);
  out.push(poly([[x - 1.2, top], [xr + 1.2, top], [x + w / 2, 8.4]], '#fbf0d6', 1.4), `<path fill="#fffdf4" stroke="${INK}" stroke-width=".9" stroke-linejoin="round" d="M17.5 16.4c-1.4-.8-2.8-.8-4.2-.3v-3.6c1.4-.5 2.8-.5 4.2.3 1.4-.8 2.8-.8 4.2-.3v3.6c-1.4-.5-2.8-.5-4.2.3zv-3.6"/>`, pennant(24, 5.2, 6));
  out.push(rc(x - 1.2, top - 0.6, w + 2.4, 2.2, TEAM, 1.1));
  out.push(rc(x + 1.4, top + 1.6, w - 2.8, bot - top - 3.6, shaded(LOOKS.library.wall), 0.9));
  out.push(door(15.2, 26, 5.4, 6.4, TEAM), win(8.6, 22, 3.4, 5), win(24, 22, 3.4, 5, true));
  out.push(colonnade(6.4, 28.8, top + 1.6, bot - 1.6, 4));
  out.push(rc(x - 1, bot - 2.2, w + 2, 1.2, '#dad4c6', 1), rc(x - 2, bot - 1, w + 4, 1.2, '#cfc9ba', 1));
  out.push(bush(3, 33.6, 2.1));
  return out.join('');
}

function clinic() {
  const out = [blk({ x: 5, w: 25, top: 13, bot: 34, look: LOOKS.clinic })];
  out.push(
    rc(14.2, 15.2, 7.2, 7.2, '#fff', 1.2), `<path fill="#2f9e6e" stroke="${INK}" stroke-width=".8" stroke-linejoin="round" d="M16.7 16.2h2.2v2.2h2.2v2.2h-2.2v2.2h-2.2v-2.2h-2.2v-2.2h2.2z" transform="translate(0 -.6)"/>`,
    win(7.4, 16, 4.4, 4.6), win(23.8, 16, 4.4, 4.6, true), sideWin(30, 1.4, 5, 16, 4.6),
    win(7.4, 26, 4.4, 4.6), win(23.8, 26, 4.4, 4.6), sideWin(30, 1.4, 5, 26.6, 4.6),
    rc(13.6, 25.8, 8.4, 8.2, TEAM, 1.2), '<path fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".7" d="M17.8 25.8V34"/>',
    rc(11.8, 23.4, 12, 2, TEAM, 1.1), rc(5, 31.2, 25, 2.8, '#a5dfc6', 0.01),
    pennant(29, 9.4),
    bush(3.4, 33, 2.2),
  );
  return out.join('');
}

function bank() {
  const x = 5, w = 25, xr = 30, top = 15, bot = 34;
  const out = [blk({ x, w, top, bot, look: LOOKS.bank })];
  out.push(
    // gold dome on a drum, over the roof plane
    rc(13.6, 8.8, 8.8, 3.6, LOOKS.bank.wall, 1.2), `<path fill="#e3b94a" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" d="M12.8 9a5.2 5.2 0 0 1 10.4 0z" transform="translate(0 0)"/>`,
    `<path fill="#fff" opacity=".4" d="M14.6 7.6a3.6 3.6 0 0 1 2.6-2.4 5.4 5.4 0 0 0-2 2.4z"/><path stroke="${INK}" stroke-width="1" stroke-linecap="round" d="M18 3.8V1.4"/>`,
    rc(x + 1.6, top + 2.2, w - 3.2, bot - top - 4.2, '#d1c7ac', 0.9), colonnade(6.6, 28.6, top + 2.2, bot - 2, 4),
    `<circle cx="17.5" cy="19.2" r="2.7" fill="#f2c94c" stroke="${INK}" stroke-width="1.1"/><path fill="none" stroke="#8a5f08" stroke-width=".9" stroke-linecap="round" d="M18.6 18.2c-.8-.9-2.2-.5-2.2.4 0 1 2.2.6 2.2 1.6 0 .9-1.5 1.1-2.3.2M17.5 17.4v.8M17.5 20.6v.8"/>`,
    door(14.6, 25.6, 5.8, 8.2, TEAM), '<path stroke="#e6c35a" stroke-width=".8" d="M17.5 25.6V34"/>',
    win(8.2, 25.4, 3.2, 5, true), win(23.6, 25.4, 3.2, 5, true), sideWin(xr, 1.4, 5, 19, 6), sideWin(xr, 1.4, 5, 27, 4),
    rc(x - 1, bot - 2.2, w + 2, 1.2, '#dad4c6', 1), rc(x - 2, bot - 1, w + 4, 1.2, '#cfc9ba', 1),
    pennant(28.6, 12.4), lamp(2.8, 26),
  );
  return out.join('');
}

// ---- Upgrades on the flat map ----
const BUSY = '#ee7f9b'; // The stripes of Busy Shops.
const CLEAN = '#4fae6a'; // The band of Clean Factories.
const LEAF = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" fill="#fffaf0" d="M-2.6 2.6C-3.6-1.6-.6-3.4 3-3 3.2.6 1.2 3.4-1.6 2.2L-2.8 3.6z"/>`;
// A striped awning from x0 to x1, with its top edge at y.
const awn = (x0, x1, y, h, n, colour) => {
  const s = (x1 - x0) / n;
  const band = (i) => `M${r1(x0 + i * s + 0.4)} ${y}h${r1(s)}l-.4 ${h}v1.1q${r1(-s / 2)} 1.3 ${r1(-s)} 0v-1.1z`;
  const all = Array.from({ length: n }, (_, i) => band(i));
  return `<path fill="#fffaf0" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="${all.join('')}"/><path fill="${colour}" d="${all.filter((_, i) => i % 2 === 0).join('')}"/>`;
};

// The flower hedge of Garden Homes: along the front, open at the door from d0 to d1.
const flatHedge = (x0, x1, d0, d1, y) => {
  const d = `M${x0} ${y}H${d0}M${d1} ${y}H${x1}`;
  const line = (stroke, w, extra = '') => `<path fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}d="${d}"/>`;
  return line(INK, 4.6) + line('var(--leaf-dark, #3b763b)', 3) + `<g transform="translate(0 -.8)">${line('var(--leaf-mid, #539547)', 1.5)}${line('#f7fbff', 1.6, 'class="snow-cap" ')}${line('var(--petal-color, #f4a4b4)', 1.8, 'class="blooms" stroke-dasharray=".01 3.2" ')}</g>`;
};
// [left, right, door from, door to, foot] of the four houses.
const HEDGES = [[5.4, 28, 9.4, 17.2, 34.6], [3.6, 30, 13, 21, 35.2], [5.4, 30, 13.8, 21.6, 35.6], [2.4, 33, 12.4, 21, 36]];

function market() {
  const stall = (x) => `${rc(x + 1, 31.2, 9.6, 4.6, '#c99a5f', 1.1)}<path stroke="${INK}" stroke-width="1.2" d="M${x + 0.6} 27V36.4M${x + 11} 27V36.4"/>`;
  const goods = (xs, y, c) => `<path stroke="${c}" stroke-width="2.3" stroke-linecap="round" d="${xs.map((x) => `M${x} ${y}h.01`).join('')}"/>`;
  return `${blk({ x: 4, w: 25, top: 14, bot: 32, look: LOOKS.market, roof: 'pitch', h: 7 })}
    <g transform="translate(19.6 7.4) scale(.95)">${BASKET}</g>${pennant(7.6, 8.4, 6.4)}
    ${win(6.6, 18.4, 4.4, 4.4, true)}${win(22, 18.4, 4.4, 4.4, true)}${sideWin(29, 1.4, 5, 19, 4.4)}
    ${door(14, 21.4, 5, 10.6, TEAM)}
    ${stall(1.6)}${stall(19.6)}
    ${goods([4, 24.6], 30.6, '#e5533d')}${goods([6.6, 27.4], 30.6, '#f5b335')}${goods([9.4, 22], 30.6, '#6fb04a')}
    ${awn(1, 13, 24.6, 2.6, 5, BUSY)}${awn(19, 31, 24.6, 2.6, 5, TEAM)}
    ${rc(33, 32.6, 3.2, 2.8, '#a4623f', 1)}${bush(34.6, 31.8, 2)}`;
}

function grandPark() {
  return `<rect x="2.2" y="2.2" width="35.6" height="35.6" rx="5.5" fill="var(--park-grass, #b3cf7f)" stroke="${INK}" stroke-width="1.15"/>
    <g transform="scale(.4)">${grandGround()}</g>
    ${parkPine(31.4, 13.4, 0.62)}${parkTree(8.6, 14, 0.62)}${parkTree(8.2, 36, 0.56)}${parkTree(32, 36, 0.56)}${fountain(20, 22)}${parkLamps([[14.6, 34.6], [25.4, 34.6]])}`;
}

function rooftopFlat() {
  return `<path fill="var(--leaf-light, #82ba5f)" d="M8.6 6.2H28.6L33.6 3.4H13.6z"/><path class="snow-cap" fill="#f7fbff" d="M8.6 6.2H28.6L33.6 3.4H13.6z"/>`
    + `${rc(17.4, -0.2, 8, 5, '#fdf0d2', 1.1)}${poly([[25.4, -0.2], [28.4, -2], [28.4, 3], [25.4, 4.8]], '#c8b795', 1.1)}${poly([[16.4, 0.2], [26, 0.2], [29.2, -1.8], [27, -4.4], [18.8, -4.4]], '#c9704f', 1.1)}`
    + `${rc(19, 1.2, 2.2, 2.2, '#ffe6a0', 0.7)}${rc(22.4, 1.2, 2, 3.6, TEAM, 0.7)}`
    + `<path stroke="${INK}" stroke-width="3" stroke-linecap="round" d="M8.4 6H28"/><path stroke="var(--leaf-dark, #3b763b)" stroke-width="2.1" stroke-linecap="round" d="M8.4 6H28"/><path class="blooms" stroke="var(--petal-color, #f4a4b4)" stroke-width="1.6" stroke-linecap="round" stroke-dasharray=".01 3.2" d="M9 5.6H28"/><path class="snow-cap" stroke="#f7fbff" stroke-width="1.3" stroke-linecap="round" d="M8.4 5.4H28"/>`;
}

// What an upgrade adds in front of the flat picture of a building.
const FLAT_EXTRAS = {
  gardens: (kind) => { const [x0, x1, d0, d1, y] = HEDGES[kind]; return flatHedge(x0, x1, d0, d1, y); },
  busy: () => `${awn(4.8, 28.4, 10.8, 1.7, 9, BUSY)}<path fill="#fffaf0" stroke="${INK}" stroke-width="1" stroke-linejoin="round" d="M29 25 35.5 20.8 37.6 23.6 31 28z"/><path fill="${BUSY}" d="M29 25l1.7-1.1 2 3-1.7 1.1zM32.3 22.9l1.6-1 2.1 3-1.7 1z"/>`,
  clean: () => `<path fill="${CLEAN}" stroke="${INK}" stroke-width=".9" d="M4.2 6.4H8v7H4.2zM9.4 10.6h3.2v5H9.4z"/>${LEAF(6.1, 9.8, 0.5)}`,
  shifts: () => `${chimney(14.4, 5.6, 3.4, 11)}${puff(16.2, 2.8)}<path stroke="${TEAM}" stroke-width="1.8" d="M4.7 7h2.8M9.9 11.4h2.2M14.9 9.2h2.4"/>${[6, 12].map((x) => rc(x, 23.4, 4, 3, '#ffe6a0', 1)).join('')}`,
};

function nightIcon() {
  return `<circle cx="20" cy="20" r="16" fill="#2b3a6b" stroke="${INK}" stroke-width="1.5"/><path fill="#ffe08a" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="M25.4 5.6a7.2 7.2 0 1 0 6.4 10.6 6 6 0 0 1-6.4-10.6z"/>
    <path fill="#fff" d="M9.6 12.4l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6zM15 7.2l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4z"/>
    <path fill="#f0b73a" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" d="M10.4 27.6a9.6 8.8 0 0 1 19.2 0z"/><path fill="#fff6e2" stroke="${INK}" stroke-width="1" d="M18 19h4v8.6h-4z"/><rect x="8" y="27" width="24" height="3.2" rx="1.6" fill="#f7cf55" stroke="${INK}" stroke-width="1.2"/>`;
}

function guildIcon() {
  return `<path fill="var(--city)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" d="M6 5H34V24Q34 33 20 37.5 6 33 6 24z"/><path fill="none" stroke="#fff6e2" stroke-width="1.1" d="M8.6 7.6H31.4V23.6Q31.4 31 20 34.8 8.6 31 8.6 23.6z"/>
    <path stroke="${INK}" stroke-width="4.6" stroke-linecap="round" d="M13 28.5 24.5 15M27 28.5 16.5 16"/><path stroke="#d9a05f" stroke-width="2.6" stroke-linecap="round" d="M13 28.5 24.5 15M27 28.5 16.5 16"/>
    <path fill="#e6e9ea" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" d="M20.5 12.6 25.2 9.4 30 15.6 26.4 18.4zM10.6 14.5q2.5-5.5 8.5-4l-.8 2.5 2 2.6-3.6 3.2-2.4-2.6z"/>`;
}

// Two front doors side by side, each half in its own paint.
function duplex() {
  const look = LOOKS.duplex;
  return `${blk({ x: 4, w: 25, top: 18, bot: 34, look, roof: 'pitch', h: 7 })}
    ${rc(16.5, 18.6, 12, 15, look.wall2, 0)}${stack(8, 8.4, 3.2, 6)}${stack(22, 8.4, 3.2, 6)}
    ${win(6.4, 20.6, 4.2, 4)}${win(12, 20.6, 4.2, 4, true)}${win(18, 20.6, 4.2, 4)}${win(23.4, 20.6, 4.2, 4, true)}
    ${win(5.8, 27.6, 4, 4.2, true)}${door(11.2, 26.6, 4.4, 7.4, TEAM)}${door(17.6, 26.6, 4.4, 7.4, TEAM)}${win(23.6, 27.6, 4, 4.2)}
    ${sideWin(29, 1.4, 5, 21, 4.2)}`;
}

function cafe() {
  return `${blk({ x: 5, w: 20, top: 18, bot: 34, look: LOOKS.cafe, roof: 'pitch', h: 7 })}
    ${rc(7, 26.6, 9.4, 6, '#ffe6a0', 1.1)}${door(18, 26.4, 4.6, 7.6, TEAM)}${awn(5, 25, 22.4, 2.6, 6, TEAM)}
    <g transform="translate(14 14.6) scale(.8)">${CUP}</g>
    <path stroke="${INK}" stroke-width="1.2" d="M33 26.4V35.4M30.6 31.4h4.8"/>${poly([[28.4, 27], [33, 23], [37.6, 27]], TEAM, 1.1)}`;
}

function bandstand() {
  return `${groundShadow(5, 35, 34.6)}${rc(6, 30, 28, 4.6, LOOKS.bandstand.base, 1.4)}
    <path stroke="${INK}" stroke-width="2.6" d="M9 17V30M16.4 17V30M23.6 17V30M31 17V30"/><path stroke="${LOOKS.bandstand.wall}" stroke-width="1.3" d="M9 17V30M16.4 17V30M23.6 17V30M31 17V30"/>
    <path fill="none" stroke="${LOOKS.bandstand.wall}" stroke-width="1" d="M9 26.6h7.4M23.6 26.6H31"/>
    ${poly([[4.6, 17.6], [20, 6.4], [35.4, 17.6]], LOOKS.bandstand.roof, 1.5)}${poly([[14.6, 17.6], [20, 6.4], [25.4, 17.6]], TEAM, 0.8)}
    <circle cx="20" cy="6" r="1.5" fill="#f7cf55" stroke="${INK}" stroke-width=".9"/>`;
}

function lumbermill() {
  const logs = [[4, 32.6], [8.4, 32.6], [6.2, 28.8]];
  return `${blk({ x: 11, w: 19, top: 19, bot: 34, look: LOOKS.lumbermill, roof: 'pitch', h: 7.5 })}
    ${rc(14.6, 24.6, 9, 9.4, TEAM, 1.2)}<path stroke="#f3ead2" stroke-width="1" d="M14.6 24.6l9 9.4M23.6 24.6l-9 9.4"/>${sideWin(30, 1.4, 5, 24, 4.4)}
    <g transform="translate(20 14.6) scale(.8)">${SAW}</g>
    ${logs.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3" fill="#e6bd84" stroke="${INK}" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r=".9" fill="none" stroke="#a4623f" stroke-width=".6"/>`).join('')}`;
}

const PICTURES = {
  duplex: () => duplex(),
  cafe: () => cafe(),
  bandstand: () => bandstand(),
  lumbermill: () => lumbermill(),
  house: () => houseFamily(),
  apartment,
  shop,
  factory,
  park,
  school,
  library,
  townhall: townHall,
  clinic,
  windmill,
  waterwheel,
  farm,
  mine,
  bank,
  megaturbine,
  hydroplant,
  deepmine,
  greenhouse,
  market,
  grandpark: grandPark,
  levelup: levelUpIcon,
  night: nightIcon,
  guild: guildIcon,
  clear: clearIcon,
};

// ===== Ground art. Roads, water and patches are drawn once on a 100 by 100 tile seen from above.
// `laid` lays the same drawing on the 2.5D diamond, so both views always agree. =====
const laid = (shapes) => `<g transform="matrix(.5 .25 -.5 .25 50 0)">${shapes}</g>`;

const CREEK_SLIM = 11; // How much closer to the middle each bank of a creek is.
const UP_DOWN = [true, false, true, false];

// A river tile that runs up and down. The curve is straight where it leaves the tile, so it always meets the next one.
function straightWater(index, narrow) {
  const slim = narrow ? CREEK_SLIM : 0;
  const bend = (rand(index, 60) - .5) * 9;
  // Each layer runs a little further past the tile than the one below, so no lower color shows through at the join.
  const line = (x0, b, out, x = x0 + slim) => `M${x} ${-out}C${x} 26 ${f(x + b)} 26 ${f(x + b)} 50S${x} 74 ${x} ${100 + out}`;
  const band = (x, b, fill, out) => `<path fill="${fill}" d="${line(x, b, out)}H${100 - x - slim}C${100 - x - slim} 74 ${f(100 - x - slim + b)} 74 ${f(100 - x - slim + b)} 50S${100 - x - slim} 26 ${100 - x - slim} ${-out}z"/>`;
  const at = (n, from, span) => f(from + rand(index, 61, n) * span);
  const flow = (x, y, len) => `M${x} ${y}q3 ${len / 2} 0 ${len}`;
  const ice = (side, a, b) => { const X = (x, k) => f((side > 0 ? x + slim : 100 - x - slim) + bend * k); return `M${X(13, 0)} -1H${X(17, 0)}C${X(17, 0)} 14 ${X(+a, .8)} 18 ${X(+a, .9)} 34S${X(+b, 1)} 52 ${X(+b, .9)} 68S${X(17, 0)} 88 ${X(17, 0)} 101H${X(13, 0)}C${X(13, 0)} 74 ${X(13, 1)} 74 ${X(13, 1)} 50S${X(13, 0)} 26 ${X(13, 0)} -1z`; };
  return `${band(5, bend * .5, 'var(--sand, #ead9a8)', 1)}${band(14, bend, 'var(--river-edge, #7cc4dc)', 2)}${band(22, bend, 'var(--river-fill, #4f9fc6)', 3)}
    <path fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".28" d="${flow(at(1, 30, 12), at(2, 6, 20), 22)}${flow(at(3, 56, 14), at(4, 40, 24), 26)}"/>
    <path class="pond-glint" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" d="${flow(at(5, 40, 16), at(6, 24, 50), 14)}"/>
    <path class="snow-cap" fill="var(--grass-light, #fbfdfe)" d="${ice(1, at(7, 14, 9), at(8, 14, 9))}${ice(-1, at(9, 14, 9), at(10, 14, 9))}"/>`;
}

// The soft shadow of a bridge on the water just in front of it.
const BRIDGE_SHADE = '<path fill="#1e3c4c" opacity=".16" d="M14 0H86V20H14z"/><path fill="#1e3c4c" opacity=".2" d="M14 0H86V11H14z"/>';
const CREEK_SHADE = '<path fill="#1e3c4c" opacity=".16" d="M25 0H75V20H25z"/><path fill="#1e3c4c" opacity=".2" d="M25 0H75V11H25z"/>';

// A river tile that turns from the top to the right: quarter rings around the top right corner.
function bentWater(index, narrow) {
  const slim = narrow ? CREEK_SLIM : 0;
  const band = (x0, fill, out, x = x0 + slim) => `<path fill="${fill}" d="M${x} ${-out}V0A${100 - x} ${100 - x} 0 0 0 100 ${100 - x}H${100 + out}V${x}H100A${x} ${x} 0 0 1 ${100 - x} 0V${-out}z"/>`;
  const snowy = (x) => `M${x} -1V0A${100 - x} ${100 - x} 0 0 0 100 ${100 - x}H101`;
  return `${band(5, 'var(--sand, #ead9a8)', 1)}${band(14, 'var(--river-edge, #7cc4dc)', 2)}${band(22, 'var(--river-fill, #4f9fc6)', 3)}
    <path fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".28" d="M44 12Q48 34 62 45"/>
    <path class="pond-glint" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" d="M70 60q8 5 16 5"/>
    <path class="snow-cap" fill="none" stroke="var(--grass-light, #fbfdfe)" stroke-width="7" d="${snowy(16 + slim)}${snowy(84 - slim)}"/>`;
}

// links: which sides (up, right, down, left) the water goes on to, as seen in the picture.
// shade: the side (0 up, 3 left) where a bridge throws its shadow on the water, or -1.
function waterShapes(index, links = UP_DOWN, narrow = false, shade = -1) {
  const [up, right, down, left] = links;
  const shadow = shade < 0 ? '' : narrow ? CREEK_SHADE : BRIDGE_SHADE;
  if ((up || down) && (right || left)) {
    const quarter = up ? (right ? 0 : 3) : right ? 1 : 2;
    const shapes = bentWater(index, narrow);
    const ring = quarter ? `<g transform="rotate(${quarter * 90} 50 50)">${shapes}</g>` : shapes;
    return ring + (shadow && shade === 3 ? `<g transform="matrix(0 1 1 0 0 0)">${shadow}</g>` : shadow);
  }
  const shapes = straightWater(index, narrow) + shadow;
  return right || left ? `<g transform="matrix(0 1 1 0 0 0)">${shapes}</g>` : shapes;
}

// Reeds on the bank of a few river tiles, upright at [x, y].
const reeds = (x, y) => `<path fill="none" stroke="var(--tuft-color, #6f9a4a)" stroke-width="1.8" stroke-linecap="round" d="M${x - 4} ${y}q-1-6-3-9M${x} ${y}v-12M${x + 4} ${y}q0-6 3-10"/><path stroke="#8a5a34" stroke-width="3" stroke-linecap="round" d="M${x} ${y - 11}v-3.5M${x + 6.6} ${y - 9.6}l.6-2.6"/>`;

export function waterPicture(index = 0, links = UP_DOWN, narrow = false, shade = -1) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="water-svg">${waterShapes(index, links, narrow, shade)}${!narrow && rand(index, 62) < .16 ? reeds(11, 60) : ''}</svg>`;
}

// ----- Roads -----
const PAVE = 33; // Half the width of the whole road, pavement included, and
const LANES = 22; // half the width of the part the cars use, in hundredths of a tile. Walkers keep between the two.

// The outline of a road that reaches the sides in `links` (up, right, down, left): one closed shape
// with round outer corners and small fillets where two arms meet.
function roadShape(links, half, outer, fillet, out = 1) {
  const lo = 50 - half;
  const hi = 50 + half;
  const ends = [[[lo, -out], [hi, -out]], [[100 + out, lo], [100 + out, hi]], [[hi, 100 + out], [lo, 100 + out]], [[-out, hi], [-out, lo]]];
  const corners = [[hi, lo], [hi, hi], [lo, hi], [lo, lo]];
  const points = [];
  for (let side = 0; side < 4; side++) {
    const [a, b] = [links[side], links[(side + 1) % 4]];
    if (a) ends[side].forEach((p) => points.push([p, 0]));
    if (Boolean(a) === Boolean(b)) points.push([corners[side], a ? fillet : outer]);
  }
  const toward = ([x, y], [tx, ty], r) => {
    const far = Math.hypot(tx - x, ty - y);
    return `${f(x + ((tx - x) / far) * r)} ${f(y + ((ty - y) / far) * r)}`;
  };
  return `${points.map(([p, r], i) => {
    const start = i ? 'L' : 'M';
    if (!r) return `${start}${p[0]} ${p[1]}`;
    const before = points[(i + points.length - 1) % points.length][0];
    const after = points[(i + 1) % points.length][0];
    return `${start}${toward(p, before, r)}Q${p[0]} ${p[1]} ${toward(p, after, r)}`;
  }).join('')}z`;
}

// Crosswalk stripes across each arm of a junction (up, right, down, left), where walkers cross.
const ZEBRA = ['M31 22H69', 'M78 31V69', 'M31 78H69', 'M22 31V69'];
const EDGE = ['M50 0V', 'M100 50H', 'M50 100V', 'M0 50H'];

// links: which sides (up, right, down, left) touch another road.
function roadShapes(links) {
  const sides = [0, 1, 2, 3].filter((side) => links[side]);
  const junction = sides.length >= 3;
  const middle = junction
    ? sides.map((side) => EDGE[side] + (side % 3 ? 82 : 18)).join('')
    : sides.map((side) => `${EDGE[side]}50`).join('');
  return `<path fill="var(--road-rim, rgb(70 70 50 / .26))" d="${roadShape(links, PAVE + 1.8, 17, 5)}"/>
    <path fill="var(--pave, #e9e2d3)" d="${roadShape(links, PAVE, 16, 6, 1.5)}"/>
    <path fill="var(--kerb, #bdb6a8)" d="${roadShape(links, LANES + 2.2, 12, 9, 2)}"/>
    <path fill="var(--road, #8d9096)" d="${roadShape(links, LANES, 11, 10, 3)}"/>
    ${junction ? `<path fill="none" stroke="#f6f1e4" stroke-width="8" stroke-dasharray="4.2 4.2" opacity=".8" d="${sides.map((side) => ZEBRA[side]).join('')}"/>` : ''}
    ${middle ? `<path fill="none" stroke="#f6eed6" stroke-width="2.6" stroke-dasharray="12 13" stroke-dashoffset="-6.5" opacity=".75" d="${middle}"/>` : ''}`;
}

// Winter footprints: two rows of steps along each pavement of a straight road. One path, shown only in winter.
const PRINTS = (() => {
  const row = (y, from) => `M${from} ${y}h.01`;
  let d = '';
  for (const y of [22, 78]) for (let x = 4; x < 100; x += 8) d += row(y + ((x - 4) % 16 ? 1.7 : -1.7), x + (y > 50 ? 3 : 0));
  return d;
})();
const footprints = (links) => {
  const along = links[1] && links[3] && !links[0] && !links[2];
  if (!along && !(links[0] && links[2] && !links[1] && !links[3])) return '';
  return `<path class="snow-cap" fill="none" stroke="#54687a" stroke-opacity=".5" stroke-width="2.3" stroke-linecap="round"${along ? '' : ' transform="matrix(0 1 1 0 0 0)"'} d="${PRINTS}"/>`;
};

const road = (links) => `<g transform="scale(.4)">${roadShapes(links)}</g>`;

// A bridge from bank to bank: its stone side stands in the water, and low walls with four posts line the road.
const WALL = '#efe4cb';
const POSTS = [5, 95];
function bridgeShapes(links) {
  const across = links[1] || links[3];
  const walls = across ? 'M0 13H100M0 87H100' : 'M13 0V100M87 0V100';
  const posts = POSTS.flatMap((a) => [13, 87].map((b) => (across ? [a, b] : [b, a])));
  const kerb = across ? 'M6 5.5H94M6 94.5H94' : 'M5.5 6V94M94.5 6V94';
  return `<path fill="none" stroke="#1e3c4c" stroke-width="9" opacity=".26" d="${across ? 'M8 101H94' : 'M101 8V94'}"/>
    <path fill="none" stroke="#a89a7c" stroke-width="6" d="${kerb}"/><path fill="none" stroke="#cfc3a6" stroke-width="3.4" d="${kerb}"/>
    ${roadShapes(links)}
    <path fill="none" stroke="${INK}" stroke-width="9" d="${walls}"/><path fill="none" stroke="${WALL}" stroke-width="5.4" d="${walls}"/>
    ${posts.map(([x, y]) => `<rect x="${x - 5.5}" y="${y - 5.5}" width="11" height="11" rx="2.5" fill="${WALL}" stroke="${INK}" stroke-width="2.4"/>`).join('')}
    <g class="snow-cap"><path fill="none" stroke="#f7fbff" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="30 5 22 4" d="${across ? 'M13 12H87M13 86H87' : 'M12 13V87M86 13V87'}"/>${posts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#f7fbff"/>`).join('')}</g>`;
}

export function bridgeDeck(links = [false, true, false, true]) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="bridge-deck">${bridgeShapes(links)}</svg>`;
}

// Roofs (class "roof", in any colour) get a soft wash on top (warm light above, cool shade below). The
// gradients are defined once in index.html. Each building is drawn once and then reused.
const ROOF = /<path class="roof"[^>]*?\sd="([^"]+)"[^>]*\/>/g;
const washed = new Map();

function cached(key, make) {
  let art = washed.get(key);
  if (art === undefined) {
    art = make().replace(ROOF, (roof, d) => `${roof}<path fill="url(#roof-wash)" d="${d}"/>`);
    washed.set(key, art);
  }
  return art;
}

// Buildings in the city are stretched up from their base, so roofs and chimneys rise above the
// top of their cell (the road, park and bridge stay flat).
const TALL = new Set(['house', 'apartment', 'shop', 'factory', 'school', 'library', 'clinic', 'townhall', 'bank', 'windmill', 'market', 'duplex', 'cafe', 'lumbermill']);
const tall = (shapes) => `<g transform="translate(0 -10.8) scale(1 1.3)">${shapes}</g>`;

export function housePicture(people = 4, coat = 0, extra = '') {
  const kind = people <= 2 ? 0 : people <= 4 ? 1 : people <= 6 ? 2 : 3;
  return cached(`house${kind}-${coat}-${extra}`, () => [houseCottage, houseFamily, houseTownhouse, houseVilla][kind](houseLook(coat)) + YARDS_FLAT[houseLook(coat).yard] + (FLAT_EXTRAS[extra]?.(kind) ?? ''));
}

const buildingArt = (type, extra = '') => cached(`${type}-${extra}`, () => (extra === 'rooftop' ? apartment(true) : PICTURES[type]() + (FLAT_EXTRAS[extra]?.() ?? '')));

// A building on a flat map tile: taller than its cell, drawn over the rows behind it.
export function tilePicture(type, links, people = 4, face = 'front', river = undefined, coat = 0, extra = '') {
  if (!TALL.has(type)) return picture(type, links, people, face);
  const shapes = type === 'house' ? housePicture(people, coat, extra) : buildingArt(type, extra);
  return `<svg class="bldg" viewBox="0 0 40 40" aria-hidden="true">${turned(type, tall(shapes), face)}</svg>`;
}

// Which way a building turns, from the roads that really touch it, as [up, right, down, left].
// The sprite shows a front wall (toward the tile below it, "down") and a darker side wall (toward
// the tile on its right). 'front' is the drawing as made; 'side' mirrors it so the front and door
// look toward the road on the right. A road below wins over one on the right. A road only above
// or to the left is behind the building and cannot be shown, so it keeps the front.
export function facing(near) {
  return !near[2] && near[1] ? 'side' : 'front';
}

// Windmills and water wheels keep their pose, other buildings are mirrored to face a 'side' road.
const turns = (type) => TALL.has(type) && type !== 'windmill';
const turned = (type, shapes, face) => (face === 'side' && turns(type) ? `<g transform="translate(40 0) scale(-1 1)">${shapes}</g>` : shapes);

export function picture(type, links = [false, true, false, true], people = 4, face = 'front', extra = '') {
  let shapes;
  if (type === 'road') shapes = road(links);
  else if (type === 'house') shapes = turned(type, housePicture(people, 0, extra), face);
  else shapes = turned(type, buildingArt(type, extra), face);
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${shapes}</svg>`;
}

// Patches in the ground, as [x, y] spots on a 100 by 100 tile seen from above.
// Crops are rows of golden wheat, coal is round and dark, iron is pointed and rusty with a shine.
// Everything in a patch shares a few paths, so a patch is only a handful of nodes.
const PATCH_SPOTS = [[24, 28], [50, 22], [76, 30], [36, 52], [64, 50], [24, 76], [50, 80], [77, 72]];
const NATURE = 1.8; // Outline of small natural things. Trees use the same width around their silhouette.

const lumps = (spots, shape) => spots.map(([x, y], n) => shape(x, y, .85 + rand(n, 70) * .4)).join('');
const PATCHES = {
  crops: {
    soil: 'var(--crop-soil, #dcb95c)',
    rows: 'var(--crop-rows, #c39a3f)',
    draw: (spots) => `<path fill="none" stroke="#8a9a3a" stroke-width="1.8" stroke-linecap="round" d="${lumps(spots, (x, y) => `M${x} ${y + 4}v-9M${x - 4} ${y + 1}l4 3 4-3`)}"/>
      <path stroke="${INK}" stroke-width="7" stroke-linecap="round" d="${lumps(spots, (x, y) => `M${x} ${y - 5}v-5`)}"/>
      <path stroke="#f7cf4a" stroke-width="4.4" stroke-linecap="round" d="${lumps(spots, (x, y) => `M${x} ${y - 5}v-5`)}"/>`,
  },
  coal: {
    soil: '#a39c90',
    draw: (spots) => `<path fill="#34373f" stroke="${INK}" stroke-width="${NATURE}" stroke-linejoin="round" d="${lumps(spots, (x, y, s) => `M${f(x - 8 * s)} ${y + 3}q-1-7 4-8 2-4 6-2 6 0 6 6 2 4-2 5z`)}"/>
      <path fill="#737986" d="${lumps(spots, (x, y, s) => `M${f(x - 5 * s)} ${y - 1}q1-4 5-4l1 2q-3 0-4 3z`)}"/>`,
  },
  iron: {
    soil: '#d3a783',
    draw: (spots) => `<path fill="#a64f2a" stroke="${INK}" stroke-width="${NATURE}" stroke-linejoin="round" d="${lumps(spots, (x, y, s) => `M${f(x - 8 * s)} ${y + 4}l3-8 4-${f(4 * s)} 4 4 3-1 3 9z`)}"/>
      <path fill="#dd8a58" d="${lumps(spots, (x, y, s) => `M${f(x - 6.4 * s)} ${y + 3}l2.4-6.4 3-${f(3 * s)} 1 5-2 5z`)}"/>
      <path fill="#fff" d="${lumps(spots.filter((_, n) => n % 3 === 1), (x, y) => `M${x + 2} ${y - 6}l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z`)}"/>`,
  },
};

// The soil and what lies flat on it. Crops get furrows and a low fence.
const soilShapes = ({ soil, rows }) => `<rect x="7" y="7" width="86" height="86" rx="17" fill="${soil}" stroke="rgb(70 60 30 / .28)" stroke-width="2"/>${rows
  ? `<path fill="none" stroke="${rows}" stroke-width="3.4" stroke-linecap="round" d="M18 34H82M18 59H82M18 84H82"/><rect x="9" y="9" width="82" height="82" rx="15" fill="none" stroke="#8f6a3c" stroke-width="2.6"/><rect x="9" y="9" width="82" height="82" rx="15" fill="none" stroke="#6b4c2a" stroke-width="7" stroke-dasharray="4 19.6"/>`
  : ''}`;

export function land(kind) {
  const patch = PATCHES[kind];
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="meadow-deco">${soilShapes(patch)}${patch.draw(PATCH_SPOTS)}</svg>`;
}

// The same patch laid on the diamond. The things in it stay upright.
export function landIso(kind) {
  const patch = PATCHES[kind];
  const spots = PATCH_SPOTS.map(([x, y]) => [f(50 + (x - y) / 2), f((x + y) / 4)]).sort((a, b) => a[1] - b[1]);
  return `<svg viewBox="0 0 100 50" aria-hidden="true" class="meadow-deco">${laid(soilShapes(patch))}${patch.draw(spots)}</svg>`;
}

// Rocky peaks with a lit face, a shaded face and a snow cap that grows in winter, plus a few pines at the foot.
// There are six arrangements, picked by the tile number, so neighbors differ. The same drawing stands on the flat and the 2.5D map.
const BASE = 35;
// [center x, width, height] of each peak, tallest last so it is drawn in front.
const RANGES = [
  [[11, 17, 14], [27, 24, 27]],
  [[28, 17, 13], [13, 24, 25]],
  [[9, 14, 12], [31, 15, 15], [20, 23, 29]],
  [[20, 34, 22]],
  [[30, 20, 19], [14, 20, 23], [22, 14, 30]],
  [[12, 16, 15], [26, 26, 24]],
];

function peak([cx, w, h]) {
  const l = cx - w / 2;
  const r = cx + w / 2;
  const top = BASE - h;
  const lean = w * .06;
  // the ridge between the lit and shaded face wanders down the middle
  const ridge = [[cx + lean, top + h * .3], [cx - lean * .5, top + h * .52], [cx + lean * 1.4, top + h * .74], [cx + lean * .4, BASE]].map((p) => p.map(f).join(' '));
  const tip = `L${f(cx - 1.4)} ${f(top + 1.4)}Q${cx} ${f(top - .8)} ${f(cx + 1.4)} ${f(top + 1.4)}`;
  // Snow down to fraction t of the height, with a zigzag lower edge.
  const snow = (t) => {
    const s = (w / 2) * t;
    const y = top + h * t;
    return `M${f(cx - s)} ${f(y)}${tip}L${f(cx + s)} ${f(y)}l${f(-s * .34)} ${f(h * .06)}l${f(-s * .36)} ${f(-h * .06)}l${f(-s * .34)} ${f(h * .09)}l${f(-s * .36)} ${f(-h * .08)}l${f(-s * .34)} ${f(h * .06)}z`;
  };
  return `<path fill="#cdb497" stroke="${INK}" stroke-width="1" stroke-linejoin="round" d="M${l} ${BASE}${tip}L${r} ${BASE}z"/>
    <path fill="#927660" d="M${cx} ${f(top + .6)}L${f(cx + 1.2)} ${f(top + 1.6)}L${f(r - .5)} ${BASE - .4}L${[...ridge].reverse().join('L')}z"/>
    <path fill="none" stroke="#a88b70" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round" d="M${f(cx - w * .27)} ${BASE - 1.6}l${f(w * .08)} ${f(-h * .2)}l${f(w * .07)} ${f(h * .08)}M${ridge[1]}l${f(-w * .1)} ${f(h * .1)}"/>
    <path class="snow-cap" fill="#f3f8fb" d="${snow(.62)}"/>
    <path fill="#fcfeff" d="${snow(.3)}"/>`;
}

const PINE = (x, s) => `M${x} ${BASE + 1 - 9 * s}l${3.2 * s} ${9 * s}h${-6.4 * s}z`;

const mountainArt = [];
function mountain(index = 0) {
  const v = Math.floor(rand(index, 77, 5) * RANGES.length);
  if (!mountainArt[v]) {
    const peaks = [...RANGES[v]].sort((a, b) => a[2] - b[2]).map(peak).join('');
    const left = v % 2 ? 36 : 4;
    mountainArt[v] = `
    <path fill="${SHADOW}" d="M4 34.8 38.5 34.2 L47 39 L40 41.5 L22 40 L9 38z"/>
    ${peaks}
    <path fill="var(--grass-deep, #7fb155)" d="M1.5 36.6q3-3.4 6.4-1.6 3.4-2.6 7 0 3.6-2.4 7.2 0 3.6-2.6 7.2.2 3.6-2.2 7.2 1.4-17 4.6-35 0z"/>
    <path fill="var(--pine-dark, #2f7d49)" stroke="${INK}" stroke-width=".8" stroke-linejoin="round" d="${PINE(left, 1)}${PINE(left + (v % 2 ? -4 : 4.2), .75)}"/>
    <path fill="#b9b5ab" stroke="${INK}" stroke-width=".7" stroke-linejoin="round" d="M${v % 3 ? 30 : 9} ${BASE + 3}l1.2-2.6 2.8-.7 1.8 1.6.3 1.7z"/>`;
  }
  return mountainArt[v];
}

export const mountainPicture = (index = 0) => `<svg viewBox="0 0 40 40" aria-hidden="true">${mountain(index)}</svg>`;
// 'low' is a smaller mountain for a tile with a road or building in front of its peaks, so it stays inside its own tile.
export const mountainIso = (index = 0, low = false) => `<svg class="iso-sprite mountain-sprite${low ? ' mountain-low' : ''}" viewBox="0 0 40 40" aria-hidden="true">${mountain(index)}</svg>`;

// Drawn over a park, so its owner's color stays clear when the park withers.
export const parkEdge = () => `<svg viewBox="0 0 40 40" aria-hidden="true" class="park-edge">
    <rect x="3.5" y="3.5" width="33" height="33" rx="4.5" fill="none" stroke="var(--city)" stroke-width="1.6" stroke-dasharray="4 3"/>
    <path fill="var(--city)" d="M4.5 34.2h8v2a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z"/></svg>`;

export const parkEdgeIso = () => `<svg viewBox="0 0 100 50" aria-hidden="true" class="park-edge">
    <polygon points="50,4.5 91,25 50,45.5 9,25" fill="none" stroke="var(--city)" stroke-width="2" stroke-dasharray="5 4"/></svg>`;

// ===== Scenery. Trees gather in woods with open meadow between them, all seeded from the tile number.
// Everything is drawn upright from the spot [x, y] where it stands on a 100 by 100 tile.
// r is { a, b, c, d }: seeded random numbers in [0, 1) that make each plant a little different. =====
// An angled cast shadow reaching to the bottom right, like the sun is at the top left.
const cast = (x, y, w, len) => `<polygon fill="${SHADOW}" points="${f(x - w)} ${y + 1} ${f(x + w * .5)} ${f(y - 2)} ${x + len} ${f(y + len * .22 + 2)} ${f(x + len - w * .6)} ${f(y + len * .22 + 6)} ${x} ${y + 3}"/>`;
const f = (n) => Math.round(n * 10) / 10;
const seeded = (index, n, salt) => ({ a: rand(index, n, salt), b: rand(index, n, salt + 1), c: rand(index, n, salt + 2), d: rand(index, n, salt + 3) });
// Leaves come in three families that change with the season: the main green, a sunny one, and one that blossoms in spring.
const LEAVES = ['', 2, 3].map((n) => (n ? `--lv-d:var(--leaf${n}-dark);--lv-m:var(--leaf${n}-mid);--lv-l:var(--leaf${n}-light)` : ''));
const family = (roll) => (roll < .6 ? '' : ` style="${LEAVES[roll < .82 ? 1 : 2]}"`);
const LD = 'var(--lv-d, var(--leaf-dark, #3f8a42))';
const LM = 'var(--lv-m, var(--leaf-mid, #58a64c))';
const LL = 'var(--lv-l, var(--leaf-light, #8cc962))';
// One path of overlapping circles. Its outline is painted first, so only the silhouette is inked.
const puffs = (list) => list.map(([x, y, r]) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0z`).join('');
const inked = `stroke="${INK}" stroke-width="${NATURE * 1.5}" stroke-linejoin="round" paint-order="stroke"`;
const trunk = (x, y, h) => `<path fill="#8a6040" ${inked} d="M${x - 1.8} ${y}l.5 ${-h}h2.600l.5 ${h}z"/>`;

function leafTree(x, y, r) {
  // A few trees are tall and slim, the others are round clouds.
  const crown = r.d > .76
    ? [[x, y - 27, 7], [x - .6, y - 19, 8.4]]
    : [[x + (r.a - .5) * 2, y - 23, 9.5 + r.b], [x - 7.5, y - 17, 6.2 + r.c], [x + 7.5, y - 17.5, 6.4 + r.a]];
  const [cx, cy, cr] = crown[0];
  return `${cast(x, y, 5, 19)}${trunk(x, y, 11)}<g${family(r.c)}><path fill="${LD}" ${inked} d="${puffs(crown)}"/>
      <path fill="${LM}" d="${puffs(crown.map(([px, py, pr]) => [px - 1.4, py - 1.6, pr * .76]))}"/>
      <circle cx="${f(cx - 3)}" cy="${f(cy - 3.4)}" r="${f(cr * .36)}" fill="${LL}"/>
      <path class="snow-cap" fill="#fbfdfe" d="M${f(cx - cr)} ${f(cy + 1)}a${f(cr)} ${f(cr)} 0 0 1 ${f(2 * cr)} 0q-${f(cr * .4)}-3.5-${f(cr * .8)}-1.2-${f(cr * .5)} 2.4-${f(cr * 1.2)} 1.200z"/></g>`;
}

function pineTree(x, y, r) {
  const slim = 9 + r.b * 2;
  const tiers = [0, 1, 2].map((k) => [y - 4 - k * 8.5, slim - k * 2.2]);
  const side = (k, from, to) => { const [base, half] = tiers[k]; return `M${x} ${f(base - 14)}L${f(x + half * to)} ${f(base)}H${f(x + half * from)}z`; };
  return `${cast(x, y, 4, 17)}${trunk(x, y, 6)}<path fill="var(--pine-dark, #2f7350)" ${inked} d="${tiers.map((_, k) => side(k, -1, 1)).join('')}"/>
      <path fill="var(--pine-mid, #438f61)" d="${tiers.map((_, k) => side(k, -.92, .1)).join('')}"/>
      <path class="snow-cap" fill="#fbfdfe" d="${tiers.map(([base, half]) => `M${x} ${f(base - 14)}l${f(half * .56)} 7.800q-${f(half * .28)} 1.6-${f(half * .56)} 0t-${f(half * .56)} 0z`).join('')}"/>`;
}

// Small things for the gaps.
const PROP = {
  bush: (x, y, r) => {
    const s = .8 + r.a * .3;
    const round = [[x - 5.5 * s, y - 4 * s, 5 * s], [x + 5.5 * s, y - 4 * s, 5.2 * s], [x, y - 7 * s, 6 * s]];
    return `<ellipse cx="${f(x + 3)}" cy="${f(y + .6)}" rx="${f(10 * s)}" ry="2.6" fill="${SHADOW}"/><g${family(r.c)}><path fill="${LD}" ${inked} d="${puffs(round)}"/>
      <path fill="${LM}" d="${puffs([[x - 5.8 * s, y - 5 * s, 3.4 * s], [x - .8, y - 8.2 * s, 4.2 * s]])}"/>
      <path class="snow-cap" fill="#fbfdfe" d="M${f(x - 6 * s)} ${f(y - 7 * s)}a${f(6 * s)} ${f(6 * s)} 0 0 1 ${f(12 * s)} 0q-3-2.4-6-.4-3 1.6-6 .4z"/></g>`;
  },
  rock: (x, y, r) => {
    const s = .65 + r.a * .4;
    const p = (dx, dy) => `${f(x + dx * s)} ${f(y + dy * s)}`;
    return `<ellipse cx="${f(x + 3)}" cy="${f(y + .6)}" rx="${f(10 * s)}" ry="2.4" fill="${SHADOW}"/>
      <path fill="#a9a8a2" ${inked} d="M${p(-9, 0)}L${p(-7, -7)}L${p(-1, -10)}L${p(6, -8)}L${p(10, -1)}L${p(5, 1)}z"/>
      <path fill="#d2d1c8" d="M${p(-7, -6.6)}L${p(-1, -9.8)}L${p(2, -5)}L${p(-4, -2)}z"/>`;
  },
  mushroom: (x, y, r) => `<g class="bloom"><path fill="#f6eeda" ${inked} d="M${x - 1.6} ${y}l.4-5h2.400l.4 5z"/>
      <path fill="${r.a < .5 ? '#d8573f' : '#e39a3f'}" ${inked} d="M${x - 5} ${y - 4.6}q.4-5.4 5-5.400t5 5.400q-5 1.4-10 0z"/><circle cx="${x - 1.2}" cy="${y - 7.2}" r="1.1" fill="#fff"/></g>`,
  rabbit: (x, y) => `<g><path fill="#f4efe2" ${inked} d="${puffs([[x - 1, y - 3.2, 3.6], [x - 4.6, y - 3, 1.7], [x + 3.2, y - 6.4, 2.6]])}M${x + 2} ${y - 8}l-.6-5h1.600l1 4.6 1.4-4.4 1.4.6-1.4 5z"/><circle cx="${x + 4}" cy="${y - 6.8}" r=".7" fill="${INK}"/></g>`,
  sheep: (x, y) => `<g class="bloom"><ellipse cx="${x + 2}" cy="${y + .6}" rx="8" ry="2" fill="${SHADOW}"/><path stroke="${INK}" stroke-width="2" stroke-linecap="round" d="M${x - 3} ${y}v-3M${x + 3} ${y}v-3"/>
      <path fill="#fbf8ef" ${inked} d="${puffs([[x - 3.5, y - 5.5, 3.8], [x + 1.5, y - 6.5, 4.2], [x + 2.5, y - 4.5, 3.5]])}"/><ellipse cx="${x + 6.8}" cy="${y - 6}" rx="2.4" ry="2.8" fill="#4a4540"/></g>`,
  tuft: (x, y) => `<path fill="none" stroke="var(--tuft-color, #6f9a4a)" stroke-width="1.7" stroke-linecap="round" d="M${x - 3.5} ${y}l-1.5-4.500M${x} ${y}l-.3-6.500M${x + 3} ${y}l2-5"/>`,
};

// A drift of flowers in one or two colours. The stalks share one path and each colour one more.
// In winter the blooms go and only dry stalks poke out of the snow.
const PETALS = [['#ff8fb0', '#ffc3d3'], ['#ffd34d', '#fff3b8'], ['#ffffff', '#ffe58a'], ['#a98cf0', '#d9cbff'], ['#ff8a5c', '#ffd0a6']];
function drift(spots, index) {
  const [bright, pale] = PETALS[Math.floor(rand(index, 44) * PETALS.length)];
  const heads = (keep) => spots.filter((_, n) => n % 3 !== 2 === keep).map(([x, y]) => `M${x} ${f(y - 7)}h.01`).join('');
  return `<path fill="none" stroke="var(--tuft-color, #6f9a4a)" stroke-width="1.6" stroke-linecap="round" d="${spots.map(([x, y]) => `M${x} ${y}v-6M${x} ${f(y - .5)}l-3-2.5`).join('')}"/>
    <g class="bloom" fill="none" stroke-linecap="round"><path stroke="${bright}" stroke-width="5.6" d="${heads(true)}"/><path stroke="${pale}" stroke-width="5" d="${heads(false)}"/>
    <path stroke="#e0a02f" stroke-width="1.9" d="${heads(true)}"/></g>`;
}
const DRIFT_SPOTS = [[24, 34], [40, 24], [58, 34], [74, 44], [36, 50], [54, 58], [76, 66], [26, 70], [46, 78], [64, 84]];

// A smooth seeded field over the map: neighbouring tiles get similar values.
function field(col, row, seed, size) {
  const x = col / size, y = row / size, ix = Math.floor(x), iy = Math.floor(y);
  const sx = (x - ix) ** 2 * (3 - 2 * (x - ix)), sy = (y - iy) ** 2 * (3 - 2 * (y - iy));
  const top = rand(ix, iy, seed) * (1 - sx) + rand(ix + 1, iy, seed) * sx;
  const bottom = rand(ix, iy + 1, seed) * (1 - sx) + rand(ix + 1, iy + 1, seed) * sx;
  return top * (1 - sy) + bottom * sy;
}
// How deep in the woods a tile is: 0 or less is open meadow, 1 the thick of it.
const woodsAt = (index) => (field(index % COLS, Math.floor(index / COLS), 93, 6) - .66) * 4;
const pinesAt = (index) => field(index % COLS, Math.floor(index / COLS), 94, 11) > .5;

// Draws a list of [prop, x, y] things, the farthest first. Every other tile is mirrored, and each thing
// gets its own seeded nudge, shape and size (0.75 to 1.2 times).
const TREES = { trees: leafTree, pines: pineTree };
function propShapes(list, index, place) {
  return list.map(([kind, x, y], n) => {
    const [px, py] = place(index % 2 ? 100 - x : x, y);
    return [kind, f(px + (rand(index, n, 11) - .5) * 6), f(py + (rand(index, n, 10) - .5) * 4), n];
  }).sort((a, b) => a[2] - b[2]).map(([kind, x, y, n]) => {
    if (!TREES[kind]) return PROP[kind](x, y, seeded(index, n, 12));
    const scale = f(.8 + rand(index, n, 7) * .4);
    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})">${TREES[kind](x, y, seeded(index, n, 3))}</g>`;
  }).join('');
}

const GROVES = [[[34, 34], [70, 62], [30, 80]], [[62, 28], [30, 56], [72, 80]], [[48, 26], [76, 52], [26, 68], [58, 86]]];
const grove = (index) => GROVES[Math.floor(rand(index, 8, 8) * GROVES.length)];

// `quiet` is for a tile beside a road or a building: one small thing at most, so the town stands out.
function plantShapes(kind, index, place, quiet) {
  if (kind === 'flowers') {
    const spots = (quiet ? DRIFT_SPOTS.slice(3, 8) : DRIFT_SPOTS).map(([x, y], n) => {
      const [px, py] = place(index % 2 ? 100 - x : x, y);
      return [f(px + (rand(index, n, 1) - .5) * 8), f(py + (rand(index, n, 2) - .5) * 5)];
    }).sort((a, b) => a[1] - b[1]);
    const guest = quiet ? 1 : rand(index, 9, 9);
    return drift(spots, index) + (guest < .07 ? propShapes([['rabbit', 50, 66]], index, place) : guest < .13 ? propShapes([['sheep', 40, 52], ['sheep', 72, 70]], index, place) : '');
  }
  if (quiet) return `<g transform="translate(50 ${place(50, 62)[1]}) scale(.75) translate(-50 ${-place(50, 62)[1]})">${propShapes([[kind, 50, 60]], index, place)}</g>`;
  const spots = woodsAt(index) > 0 ? grove(index) : grove(index).slice(0, 2);
  return propShapes(spots.map((spot) => [kind, ...spot]), index, place);
}

// Bare land: trees fill the gaps inside the woods, bushes line their edge, and the open meadow stays nearly empty.
function emptyProps(index) {
  const woods = woodsAt(index);
  const roll = rand(index, 40, 2);
  const kind = pinesAt(index) ? 'pines' : 'trees';
  // Trees stand in uneven clumps with clearings between them, and thin out toward the edge of the woods.
  const clump = (field(index % COLS, Math.floor(index / COLS), 95, 3.1) - .5) * 2 + Math.min(woods, .5) * .5;
  if (woods > 0 && clump > .2) {
    const [x, y] = [28 + rand(index, 41, 1) * 44, 34 + rand(index, 41, 2) * 32];
    const around = [[x, y], [x + 17, y + 13], [x - 19, y + 17]];
    return around.slice(0, clump > .62 ? 3 : clump > .4 ? 2 : 1).map((spot) => [kind, ...spot.map(f)]);
  }
  if (woods > 0 && roll > .9) return [['bush', 48, 54]];
  if (woods > -.3 && roll < .1) return [[roll < .05 ? 'mushroom' : 'bush', 40, 52], ['tuft', 70, 70]];
  if (roll > .988) return [['rock', 46, 50], ['rock', 66, 66], ['tuft', 34, 72]];
  if (roll > .965) return [['tuft', 40, 44], ['tuft', 62, 62]];
  return [];
}

const SWAY = new Set(['trees', 'pines']);

// The art depends only on what it is given, so each picture is built once.
const built = new Map();
function once(key, make) {
  let found = built.get(key);
  if (found === undefined) {
    found = make();
    built.set(key, found);
  }
  return found;
}

const flatPlace = (x, y) => [x, y];
const isoPlace = (x, y) => [50 + (x - y) / 2, (x + y) / 4];
// Props on bare land never wither, so they skip the wither filter that plants carry.
const plantsSvg = (box, kind, body) => `<svg viewBox="${box}" aria-hidden="true" class="${kind === 'meadow' ? 'props' : `plants${SWAY.has(kind) ? ' sway' : ''}`}">${body}</svg>`;

export function plants(kind, index, quiet = false) {
  return once(`p|${kind}|${index}|${quiet}`, () => plantsSvg('0 0 100 100', kind, plantShapes(kind, index, flatPlace, quiet)));
}

// The same plants standing on the diamond, which is the lower half of this picture.
export function plantsIso(kind, index, quiet = false) {
  return once(`pi|${kind}|${index}|${quiet}`, () => plantsSvg('0 -50 100 100', kind, plantShapes(kind, index, isoPlace, quiet)));
}

// Fallen leaves lie flat on the ground under the trees in autumn (--fall-opacity is a season variable).
function fallenLeaves(index, place) {
  if (woodsAt(index) < 0 || rand(index, 50, 1) > .3) return '';
  const [x, y] = place(26 + rand(index, 51, 1) * 48, 40 + rand(index, 51, 2) * 46).map(f);
  return `<g class="fallen" fill="none" stroke-width="2.6" stroke-linecap="round"><path stroke="#cf6a2c" d="M${x - 6} ${y}h1M${x + 5} ${y + 1}h1"/><path stroke="#f0ac3c" d="M${x} ${y - 2}h1M${x + 1} ${y + 3}h1"/></g>`;
}

// The same scenery on bare land every time. Beside a road or a building it is left out.
function meadowSvg(box, index, place) {
  const list = emptyProps(index);
  const body = list.length ? fallenLeaves(index, place) + propShapes(list, index, place) : '';
  return body ? plantsSvg(box, 'meadow', body) : '';
}

export function meadow(index, quiet = false) {
  return quiet ? '' : once(`m|${index}`, () => meadowSvg('0 0 100 100', index, flatPlace));
}

export function meadowIso(index, quiet = false) {
  return quiet ? '' : once(`mi|${index}`, () => meadowSvg('0 -50 100 100', index, isoPlace));
}

// Illustrated miniature scene for the menu screen using our own building art.
export function menuDiorama() {
  return `<svg class="hero-scene" viewBox="0 0 420 124" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c9e8f5"/>
        <stop offset="100%" stop-color="#e9f4e2"/>
      </linearGradient>
    </defs>
    <rect width="420" height="124" rx="18" fill="url(#sky)"/>
    <g class="cloud-drift" fill="#fff" opacity=".82">
      <ellipse cx="78" cy="28" rx="22" ry="8"/>
      <ellipse cx="92" cy="24" rx="14" ry="8"/>
      <ellipse cx="328" cy="30" rx="24" ry="8"/>
      <ellipse cx="314" cy="26" rx="13" ry="7"/>
    </g>
    <circle cx="210" cy="30" r="14" fill="#ffe58a" opacity=".9"/>
    <path fill="#86a95e" d="M0 86 Q105 64 210 80 T420 74 V124 H0z"/>
    <path fill="#96b96e" d="M0 90 Q120 76 240 88 T420 82 V124 H0z"/>
    <rect x="0" y="96" width="420" height="22" fill="#d8ccb0"/>
    <rect x="0" y="99" width="420" height="16" fill="#8f8674"/>
    <path stroke="#ebe1c6" stroke-width="2" stroke-dasharray="8 8" d="M0 107h420"/>
    <g transform="translate(24,52) scale(1.15)" data-player="0">${houseTownhouse()}</g>
    <g transform="translate(80,56) scale(1.05)" data-player="0">${park()}</g>
    <g transform="translate(132,54) scale(1.1)" data-player="0">${shop()}</g>
    <g transform="translate(242,50) scale(1.18)" data-player="1">${houseVilla(LOOKS.house[1])}</g>
    <g transform="translate(298,55) scale(1.08)" data-player="1">${shop()}</g>
    <g transform="translate(348,54) scale(1.1)" data-player="1">${factory()}</g>
  </svg>`;
}

// 2:1 isometric tabletop diorama geometry (single source of truth for art.js and main.js).
// The whole 2.5D picture is COLS + ROWS half-diamonds wide, with room above for tall buildings and below for the slab.
const ISO_PAD = { x: 80, top: 120, bottom: 90 };
export const ISO = {
  tw: 100,
  th: 50,
  originX: ROWS * 50 + ISO_PAD.x,
  originY: ISO_PAD.top,
  slabDepth: 36,
  viewW: (COLS + ROWS) * 50 + ISO_PAD.x * 2,
  viewH: ISO_PAD.top + (COLS + ROWS) * 25 + 36 + ISO_PAD.bottom,
};

// Returns the SVG coordinates of the top vertex of tile (col, row), or fractional positions.
export function isoPoint(col, row) {
  return {
    x: ISO.originX + (col - row) * (ISO.tw / 2),
    y: ISO.originY + (col + row) * (ISO.th / 2),
  };
}

// Small seeded random numbers in [0, 1), the same every time for the same inputs, so art never uses Math.random.
export function rand(a, b = 0, c = 0) {
  let h = Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 7, 0x85ebca6b) ^ Math.imul(c + 13, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

// Broad patches of lighter and deeper grass, a few across the whole top of the slab, so the meadow is never one flat colour.
function grassPatches(n, e, w) {
  return Array.from({ length: 36 }, (_, i) => {
    const [u, v] = [rand(i, 1), rand(i, 2)];
    const rx = 420 + rand(i, 3) * 620;
    return `<ellipse cx="${f(n.x + (e.x - n.x) * u + (w.x - n.x) * v)}" cy="${f(n.y + (e.y - n.y) * u + (w.y - n.y) * v)}" rx="${f(rx)}" ry="${f(rx * (.32 + rand(i, 4) * .16))}" fill="url(#grass-${i % 2 ? 'light' : 'deep'})"/>`;
  }).join('');
}

// Thick beveled earthy/stone diorama island base drawn beneath the isometric tiles.
export function isoSlab(cols, rows) {
  const n = isoPoint(0, 0);
  const e = isoPoint(cols, 0);
  const s = isoPoint(cols, rows);
  const w = isoPoint(0, rows);
  const d = ISO.slabDepth;
  const lip = 9;
  const mid = 22;

  // Faint upright joints in the rock, one path for each side.
  const joints = (a, b, count) => Array.from({ length: count - 1 }, (_, i) => {
    const t = (i + 1) / count;
    return `M${f(a.x + (b.x - a.x) * t)} ${f(a.y + (b.y - a.y) * t + lip)}v${d - 2 - lip}`;
  }).join('');

  return `<svg class="iso-slab-svg" viewBox="0 0 ${ISO.viewW} ${ISO.viewH}" aria-hidden="true">
    <defs>
      <radialGradient id="grass-light"><stop offset="0" style="stop-color:var(--grass-light)" stop-opacity=".95"/><stop offset="1" style="stop-color:var(--grass-light)" stop-opacity="0"/></radialGradient>
      <radialGradient id="grass-deep"><stop offset="0" style="stop-color:var(--grass-deep)" stop-opacity=".95"/><stop offset="1" style="stop-color:var(--grass-deep)" stop-opacity="0"/></radialGradient>
      <radialGradient id="lamp-light"><stop offset="0" stop-color="#ffd98a" stop-opacity=".85"/><stop offset=".45" stop-color="#ffc766" stop-opacity=".34"/><stop offset="1" stop-color="#ffc766" stop-opacity="0"/></radialGradient>
      <clipPath id="slab-top"><polygon points="${n.x},${n.y} ${e.x},${e.y} ${s.x},${s.y} ${w.x},${w.y}"/></clipPath>
      <filter id="diorama-shadow" x="-10%" y="-10%" width="120%" height="130%">
        <feGaussianBlur stdDeviation="8"/>
      </filter>
    </defs>
    <!-- Soft tabletop cast shadow -->
    <polygon points="${n.x},${n.y + d + 12} ${e.x + 8},${e.y + d + 14} ${s.x},${s.y + d + 20} ${w.x - 8},${w.y + d + 14}" fill="#2c3526" opacity=".22" filter="url(#diorama-shadow)"/>
    <!-- Bottom rim bevel shadow -->
    <polygon points="${w.x},${w.y + d} ${s.x},${s.y + d} ${e.x},${e.y + d} ${e.x},${e.y + d + 3} ${s.x},${s.y + d + 4} ${w.x},${w.y + d + 3}" fill="#3d3a34" opacity=".45"/>

    <!-- Left cliff face (West -> South, sunlit) -->
    <polygon points="${w.x},${w.y} ${s.x},${s.y} ${s.x},${s.y + lip} ${w.x},${w.y + lip}" fill="var(--grass-edge)"/>
    <polygon points="${w.x},${w.y + lip} ${s.x},${s.y + lip} ${s.x},${s.y + mid} ${w.x},${w.y + mid}" fill="#9e7350"/>
    <polygon points="${w.x},${w.y + mid} ${s.x},${s.y + mid} ${s.x},${s.y + d} ${w.x},${w.y + d}" fill="#767168"/>

    <!-- Right cliff face (South -> East, shaded) -->
    <polygon points="${s.x},${s.y} ${e.x},${e.y} ${e.x},${e.y + lip} ${s.x},${s.y + lip}" fill="var(--grass-edge)"/>
    <polygon points="${s.x},${s.y + lip} ${e.x},${e.y + lip} ${e.x},${e.y + mid} ${s.x},${s.y + mid}" fill="#825c3e"/>
    <polygon points="${s.x},${s.y + mid} ${e.x},${e.y + mid} ${e.x},${e.y + d} ${s.x},${s.y + d}" fill="#5b5750"/>
    <polygon points="${s.x},${s.y} ${e.x},${e.y} ${e.x},${e.y + d} ${s.x},${s.y + d}" fill="#000" opacity=".12"/>

    <!-- Handcrafted strata lines & corner bevel -->
    <line x1="${w.x}" y1="${w.y + lip}" x2="${s.x}" y2="${s.y + lip}" stroke="#5f3f26" stroke-opacity=".28" stroke-width="1.2"/>
    <line x1="${s.x}" y1="${s.y + lip}" x2="${e.x}" y2="${e.y + lip}" stroke="#3e2a1b" stroke-opacity=".3" stroke-width="1.2"/>
    <line x1="${w.x}" y1="${w.y + mid}" x2="${s.x}" y2="${s.y + mid}" stroke="#4e4942" stroke-opacity=".35" stroke-width="1.1"/>
    <line x1="${s.x}" y1="${s.y + mid}" x2="${e.x}" y2="${e.y + mid}" stroke="#33302b" stroke-opacity=".4" stroke-width="1.1"/>
    <path fill="none" stroke="#4e3b2d" stroke-opacity=".16" d="${joints(w, s, rows)}"/>
    <path fill="none" stroke="#352a20" stroke-opacity=".18" d="${joints(s, e, cols)}"/>
    <line x1="${s.x}" y1="${s.y}" x2="${s.x}" y2="${s.y + d}" stroke="#fff" stroke-opacity=".18" stroke-width="1.2"/>

    <!-- Base grass surface fill (prevents hairline gaps between diamonds) -->
    <polygon points="${n.x},${n.y} ${e.x},${e.y} ${s.x},${s.y} ${w.x},${w.y}" fill="var(--grass)"/>
    <!-- Broad soft patches, one continuous canvas with no tile seams -->
    <g clip-path="url(#slab-top)">${grassPatches(n, e, w)}</g>
    <!-- Crisp sunlit edge bevel around top rim -->
    <polyline points="${w.x},${w.y} ${n.x},${n.y} ${e.x},${e.y}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6"/>
    <polyline points="${w.x},${w.y} ${s.x},${s.y} ${e.x},${e.y}" fill="none" stroke="#2c3327" stroke-opacity=".14" stroke-width="1.2"/>
    <!-- Winter frost rim along the slab overhang -->
    <g class="snow-cap">
      <polygon points="${w.x},${w.y} ${s.x},${s.y} ${s.x},${s.y + 4.5} ${w.x},${w.y + 4.5}" fill="#f2f8fc"/>
      <polygon points="${s.x},${s.y} ${e.x},${e.y} ${e.x},${e.y + 4.5} ${s.x},${s.y + 4.5}" fill="#dceaf2"/>
    </g>
  </svg>`;
}

// A road tile, laid on the diamond.
function roadIso(links) {
  return `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">${laid(roadShapes(links) + footprints(links))}</svg>`;
}

// A street lamp on the far pavement of a straight road. At night its light falls on the ground (.lamp-glow).
export function lampIso(links) {
  const along = links[1] && links[3] && !links[0] && !links[2];
  if (!along && !(links[0] && links[2] && !links[1] && !links[3])) return '';
  const [x, y] = along ? isoPlace(50, 21) : isoPlace(21, 50);
  return `<svg class="iso-ground-svg lamp" viewBox="0 0 100 50" aria-hidden="true"><ellipse class="lamp-glow" cx="${x}" cy="${y}" rx="34" ry="17" fill="url(#lamp-light)"/>
    <path stroke="${INK}" stroke-width="2.4" stroke-linecap="round" d="M${x} ${y}v-17"/><circle cx="${x}" cy="${y - 19}" r="3.2" fill="var(--lamp, #fff3cf)" stroke="${INK}" stroke-width="1.6"/></svg>`;
}

// A bridge in the 2.5D view: a stone side with two arches under the road, and low walls with posts on top.
// The deck runs left-right (NW-SE) across the river, so the walls follow that diagonal.
// With the links up and down instead (the map turned a quarter), the deck runs the other way, NE-SW.
export function bridgeIso(links = [false, true, false, true]) {
  const turned = (links[0] || links[2]) && !links[1] && !links[3];
  const svg = (shapes) => `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">${turned ? `<g transform="matrix(-1 0 0 1 100 0)">${shapes}</g>` : shapes}</svg>`;
  const at = (x, y) => isoPlace(x, y).map(f);
  // A strip of wall along the deck at `y`, from `low` to `high` above the ground.
  const strip = (y, low, high, from = 0, to = 100) => {
    const [[ax, ay], [bx, by]] = [at(from, y), at(to, y)];
    return `M${ax} ${ay - low}L${bx} ${by - low}V${by - high}L${ax} ${ay - high}z`;
  };
  const arch = (x) => {
    const [[ax, ay], [bx, by]] = [at(x - 14, 86), at(x + 14, 86)];
    return `M${ax} ${ay + 9}V${ay + 6}Q${ax} ${ay + 1.5} ${(ax + bx) / 2} ${(ay + by) / 2 + 1.5}T${bx} ${by + 6}V${by + 9}z`;
  };
  const parapet = (y) => `<path fill="#d9cba9" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" d="${strip(y, 0, 7.5)}"/>
      <path fill="none" stroke="#fbf3dd" stroke-width="2.8" stroke-linecap="round" d="M${at(0, y)[0]} ${at(0, y)[1] - 7.5}L${at(100, y)[0]} ${at(100, y)[1] - 7.5}"/>
      ${[4, 96].map((x) => { const [px, py] = at(x, y); return `<path fill="${WALL}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" d="M${px - 3.5} ${py + 1}v-14h7v14z"/><circle cx="${px}" cy="${py - 15.5}" r="3.2" fill="var(--lamp, #fff3cf)" stroke="${INK}" stroke-width="1.4"/><path class="snow-cap" fill="#f7fbff" d="M${px - 3.4} ${py - 16}a3.4 3.4 0 0 1 6.8 0q-1.7 1.3-3.4.3t-3.4-.3z"/>`; }).join('')}
      <path class="snow-cap" fill="none" stroke="#f7fbff" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="17 3 12 2.5" d="M${at(11, y)[0]} ${at(11, y)[1] - 8.3}L${at(89, y)[0]} ${at(89, y)[1] - 8.3}"/>`;
  return {
    under: svg(`<path fill="#b9ab8d" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" d="${strip(86, -5, 0)}"/><path fill="none" stroke="#e3d8bc" stroke-width="1.6" d="M${at(4, 86)[0]} ${at(4, 86)[1] + 4.2}L${at(96, 86)[0]} ${at(96, 86)[1] + 4.2}"/>${parapet(14)}`),
    over: svg(parapet(86)),
  };
}

// The river runs from the upper right to the lower left, so its banks are on the other two sides.
// `links` are the sides the water goes on to on screen. Running left to right it is the same picture, mirrored.
export function waterIso(index = 0, links = UP_DOWN, narrow = false, shade = -1) {
  const turned = !links[0] && !links[2];
  const [x, y] = isoPlace(9, 60);
  const shapes = laid(waterShapes(index, turned ? UP_DOWN : links, narrow, shade)) + (!narrow && rand(index, 62) < .16 ? reeds(x, y) : '');
  return `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">${turned ? `<g transform="matrix(-1 0 0 1 100 0)">${shapes}</g>` : shapes}</svg>`;
}

function parkGroundIso() {
  return `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">
    <defs><filter id="park-soft" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>
    <g filter="url(#park-soft)"><path fill="var(--park-grass, #bfe39c)" d="M50 3Q74 8 94 25Q74 43 50 47Q26 43 6 25Q26 8 50 3z"/></g>
    <path fill="var(--park-grass, #bfe39c)" d="M50 8Q70 13 87 25Q70 38 50 42Q30 38 13 25Q30 13 50 8z"/>
    <polygon points="50,6.5 88,25 50,43.5 12,25" fill="none" stroke="var(--city)" stroke-width="1.5" stroke-opacity=".4" stroke-dasharray="5 4"/>
    <path fill="#ede2c4" d="M26 37Q48 31 56 20T77 14l8 4Q64 21 56 31T34 41z"/>
    <ellipse cx="64" cy="30" rx="14" ry="7.2" fill="var(--pond-edge, #6dc1df)"/>
    <ellipse cx="64" cy="30" rx="11.2" ry="5.4" fill="var(--pond-fill, #8ad5ed)"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".82" d="M58 28.4c2.8-.9 5.5-.9 8.2 0"/>
    <path class="pond-glint pond-glint-b" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".6" d="M62 31.6c2-.5 3.6-.5 5.4 0"/>
    <circle cx="30" cy="24" r="2" fill="#ff9bb0"/>
    <circle cx="48" cy="38" r="1.9" fill="#ffe066"/>
    <circle cx="77" cy="24" r="1.8" fill="#ffa870"/>
    <circle cx="40" cy="14" r="1.7" fill="#fff"/>
  </svg>`;
}

function parkTreesIso() {
  return `<svg class="iso-sprite" viewBox="0 0 40 40" aria-hidden="true">
    <ellipse cx="15" cy="30.8" rx="5.5" ry="2" fill="#1e231e" opacity=".2"/>
    <rect x="12" y="21.5" width="3" height="8.5" rx=".9" fill="#7a5436" stroke="${INK}" stroke-width="1.1"/>
    <circle cx="13.5" cy="16.5" r="7.5" fill="var(--leaf-dark, #3a8745)" stroke="${INK}" stroke-width="1.5"/>
    <circle cx="12" cy="14.5" r="5.3" fill="var(--leaf-mid, #52a858)"/>
    <circle cx="10.7" cy="13" r="2.3" fill="var(--leaf-light, #7bc670)"/>
    <path class="snow-cap" fill="#f7fbff" d="M7.6 15.2c1.3-3.7 4.4-5.7 7.4-5.2 2.4.4 4.2 2.4 5 4.8-1.9-1.2-3.6-.7-5.5-.3-2.2.4-4.5-.4-6.9.7z"/>
    <ellipse cx="28" cy="27.8" rx="4.2" ry="1.6" fill="#1e231e" opacity=".2"/>
    <rect x="25.2" y="19.5" width="2.6" height="7" rx=".7" fill="#7a5436" stroke="${INK}" stroke-width="1.1"/>
    <path fill="var(--pine-dark, #2f7d49)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" d="M26.5 9.5 32 21.5h-11z"/>
    <path fill="var(--pine-mid, #459d5c)" d="M26.5 9.5 30.2 17.5h-7.4z"/>
    <path class="snow-cap" fill="#f7fbff" d="M26.5 9.5 29.4 15.2c-1.2.5-2-.2-2.9.1-.9.4-1.7.5-2.8-.1z"/>
  </svg>`;
}


// ---- True isometric buildings -------------------------------------------------------------------
// In the 2.5D view a building is a box with two visible walls: a lit one facing the lower left
// and a darker one facing the lower right, under a two-plane roof. x runs toward the lower right
// of the screen, y toward the lower left, z up. The door wall faces the road ('front' is the
// lower-left wall, 'side' the lower-right wall), with a stone path from the door to the tile edge.
const ISO_CY = 33.3; // Screen height of the tile centre in the sprite.
const ISO_EDGE = 12.8; // Tile edge in map units (half the tile diamond's height).
const P3 = (x, y, z = 0) => [20 + x - y, ISO_CY + (x + y) / 2 - z];

// Which way a building faces on screen: 'front' (the road is at the lower-left, door on that wall), 'side' (lower right),
// or 'up' / 'left' (the road is behind the house, upper right / upper left, so the door wall is hidden and the path,
// fence and a lamp show it instead). `near` is [up, right, down, left] in the GAME's directions and `turn` is the camera's
// quarter turns, so the building keeps facing the same road whichever way the map is turned (see roadSide).
const ISO_FACES = ['up', 'side', 'front', 'left'];
export function isoFacing(near, turn = 0) {
  return ISO_FACES[rotateDir(roadSide(near), turn)];
}

// Which side of the screen the river is on, in the same words, for the mills. `wet` is [up, right, down, left] in the game's directions.
export function isoRiver(wet, turn = 0) {
  const dir = wet.indexOf(true);
  return ISO_FACES[rotateDir(dir < 0 ? 1 : dir, turn)];
}

// The wall facing the lower right gets this much of the lit wall's light (a quarter darker).
const SHADE = [0.79, 0.75, 0.71]; // Red, green and blue: the shade stays warm.
const dim = (hex, k) => `#${[1, 3, 5].map((i, n) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * (k[n] ?? k))).toString(16).padStart(2, '0')).join('')}`;
export const shaded = (c) => (c === TEAM ? TEAM_DARK : dim(c, SHADE));
const line3 = (pts, stroke, w, extra = '') => `<path fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra} d="M${pts.map(([x, y, z]) => P3(x, y, z).map(r1).join(' ')).join('L')}"/>`;

// The shadow a box from (x0, y0) to (x1, y1) casts on the grass, `len` long, with a paler rim so its edge is soft
// (a blur filter on every building would slow the map down). It ends at the tile edge: the next tile is drawn over it.
function castIso(x0, y0, x1, y1, len, rim = true) {
  const shape = (m) => {
    const L = Math.min(len, ISO_EDGE + 0.4 - x1) + m;
    const d = Math.min(len * 0.35, ISO_EDGE + 0.4 - y1) + m;
    return `M${[[x0, y0], [x1, y0], [x1 + L, y0 + d], [x1 + L, y1 + d], [x0 + L, y1 + d], [x0, y1]].map(([x, y]) => P3(x, y).map(r1).join(' ')).join('L')}z`;
  };
  return `<path class="cast-shadow" fill="${SHADOW}" d="${shape(0)}"/>`
    + (rim ? `<path fill="rgba(30,35,30,.1)" fill-rule="evenodd" d="${shape(0.8)}${shape(0)}"/>` : '');
}

// The thin dark line on the grass where the two visible walls stand.
const footIso = (x0, y0, x1, y1) => line3([[x0 - 0.2, y1 + 0.5, 0], [x1 + 0.5, y1 + 0.5, 0], [x1 + 0.5, y0 - 0.2, 0]], 'rgba(30,35,30,.42)', 1.5, 'class="wall-foot"');

// A round sign on a wall, as points: `at(u, z)` is a point on that wall.
const disc = (at, z, r) => Array.from({ length: 16 }, (_, i) => at(r * Math.cos(i * Math.PI / 8), z + r * Math.sin(i * Math.PI / 8)));

// The two farm buildings stand off the middle of the tile, with room beside them for crops. They are laid out for a road
// at the lower left; `at` swaps the two ground axes for a road at the lower right, and `lit` picks the wall colour to match.
const layout = (face) => {
  const doorLeft = face === 'front' || face === 'up';
  return {
    doorLeft,
    hidden: face === 'up' || face === 'left',
    at: doorLeft ? (x, y, z = 0) => [x, y, z] : (x, y, z = 0) => [y, x, z],
    front: (c) => (doorLeft ? c : shaded(c)), // A wall that faces the road.
    flank: (c) => (doorLeft ? shaded(c) : c), // The other visible wall.
  };
};
// A box footprint in `at` coordinates, as the x0, y0, x1, y1 that castIso and footIso take.
const footprint = (at, x0, y0, x1, y1) => [...at(x0, y0).slice(0, 2), ...at(x1, y1).slice(0, 2)];

// The same layout with its two ground axes the other way round, for a part that is turned a quarter.
const turnedLayout = ({ doorLeft, at, front, flank }) => ({ doorLeft: !doorLeft, at: (x, y, z) => at(y, x, z), front: flank, flank: front });

// Colours of every building, for the 2.5D view, the flat view and the shop cards, and the widths of the inner lines.
const TEAM = 'var(--city)';
const TEAM_DARK = 'var(--city-dark)'; // The same on a wall in the shade.
const LIT = 'var(--lit, #ffe6a0)'; // A window with the light on, day and night.
// What stands in the yard of a house, next to the paint and the chimney (see houseLook).
const YARDS = ['clothesline', 'mailbox', 'flowerbed', 'choppingblock'];
// A house's coat is one number, 0 to 31: the paint (0 to 3), the yard (times 4) and the side of the chimney (16).
const houseLook = (coat) => ({ ...LOOKS.house[coat & 3], yard: YARDS[(coat >> 2) & 3], swap: coat > 15 });
// The coat of the house on a tile. The tile alone decides it, and houses side by side never have the same paint.
export function houseCoat(col, row) {
  const pick = (n, below) => Math.floor(rand(col, row, n) * below);
  return ((col + row) & 1) | (pick(81, 2) << 1) | (pick(82, 4) << 2) | (pick(83, 2) << 4);
}
const LINE = { edge: 1.2, door: 1, part: 0.9, trim: 0.8, seam: 0.6, fine: 0.5 };
const LOOKS = {
  // The four coats of paint a house can have: cream and terracotta, sage and brown, warm white and slate, blush and rose.
  house: [
    { wall: '#fdeecb', roof: '#dd7a4e' },
    { wall: '#bfd4a2', roof: '#a9744f' },
    { wall: '#fbf5e6', roof: '#7f91a3' },
    { wall: '#f8d3bd', roof: '#b96f78' },
  ],
  duplex: { wall: '#b9d2da', wall2: '#f7e6c0', roof: '#8d6a72' },
  cafe: { wall: '#f4c7b4', roof: '#7d5a4a' },
  bandstand: { wall: '#fffaf0', roof: '#6f9f93', base: '#d9c9ab' },
  lumbermill: { wall: '#c69a63', roof: '#5f7f63' },
  apartment: { wall: '#f6c9a4', roof: '#cdb58f' },
  shop: { wall: '#fbdf98', roof: '#2f9ba0' },
  market: { wall: '#fbdf98', roof: '#2f9ba0' },
  school: { wall: '#d98f68', roof: '#7e4c46', trim: '#fbeed2' },
  clinic: { wall: '#fdfbf4', roof: '#f2f4ee' },
  library: { wall: '#ecd19b', roof: '#8c74ad' },
  townhall: { wall: '#f4dfbd', roof: '#5f9488', trim: '#fdf4df' },
  bank: { wall: '#ecebe4', roof: '#74767f' },
  factory: { wall: '#cbb8a2', roof: '#f0b73a' },
  farm: { wall: '#bd7f50', roof: '#ddd2bb', silo: '#efe8d8' },
  mine: { wall: '#b07d50', roof: '#6d6470', trim: '#cf9a62', rock: '#c0b3a0', wheel: '#f0c552' },
  deepmine: { wall: '#e6d9c0', roof: '#8a8f9c', rock: '#a8a09a', steel: '#a4afba', brace: '#5d6470', portal: '#9a9ea6', portalTop: '#b9bec4', wheel: '#f7cf55' },
  windmill: { wall: '#f3e7cd', roof: '#b98250', cap: '#9a6a42', hub: '#6b492b' },
  megaturbine: { wall: '#f4f3ec', roof: '#b9d3dc', tower: '#fbfaf5', pod: '#e6e9ea' },
  waterwheel: { wall: '#f6ead0', roof: '#cfa465', trim: '#94663f', wood: '#a06a3f', rim: '#8a5c38', spoke: '#b98a5c', boards: '#8a5b36' },
  hydroplant: { wall: '#dfe5e8', roof: '#93a5b2', wood: '#5d93b3', rim: '#7d8d9a', spoke: '#9fb0bc', boards: '#6f8ea3', mast: '#aab4bd' },
};

// ---- Storybook buildings: the town's houses, shops and public buildings ----
// Every type has its own wall and roof colour. The owner's colour is on the trim along the roof, the door, the flag and
// the awning, so a building says what it is and whose it is at the same time.
// Merged paths keep the number of shapes low: one path for all the window glass on a wall, one for a row of bushes.
const TOWN = {
  house0: { p: 6.2, H: 7.4, R: 5.4, floors: 1, cols: 2, home: true },
  house1: { p: 7.4, H: 8.6, R: 6, floors: 1, cols: 3, home: true },
  house2: { p: 6.8, H: 13, R: 5.6, floors: 2, cols: 3, home: true, balcony: true },
  house3: { p: 8.4, H: 11.4, R: 6, floors: 2, cols: 3, home: true, dormer: true },
  apartment: { p: 7.8, H: 20, floors: 4, cols: 3, balconies: true, garden: true, flag: true },
  duplex: { p: 8.4, H: 11.4, R: 5.4, floors: 2, cols: 4, home: true, twin: true },
  cafe: { p: 7.6, H: 9.8, R: 5, floors: 1, cols: 3, awning: true, cafe: true },
  shop: { p: 8.4, H: 11, floors: 2, cols: 3, awning: true },
  bank: { p: 8.3, H: 9.6, floors: 1, cols: 3, columns: true, coin: true, flag: true },
  school: { p: 8.8, H: 9.8, R: 5, floors: 2, cols: 4, tower: true, brick: true },
  townhall: { p: 9, H: 11, R: 4.6, floors: 2, cols: 3, columns: true, tower: true, rise: 3 },
  library: { p: 8.4, H: 9.4, R: 5.4, floors: 1, cols: 3, columns: true, pediment: true, flag: true },
  clinic: { p: 8.3, H: 11, floors: 2, cols: 3, cross: true, flag: true },
  factory: { p: 9.2, H: 8.4, floors: 1, cols: 3, saw: true },
};

const loop3 = (pts) => `M${pts.map((q) => P3(...q).map(r1).join(' ')).join('L')}z`;
const lineOf = (c) => (c[0] === '#' ? dim(c, 0.62) : TEAM_DARK);
// One surface with a thin line in a darker shade of its own colour.
const skin = (d, fill, w = LINE.fine, extra = '') => `<path ${extra}fill="${fill}" stroke="${lineOf(fill)}" stroke-width="${w}" stroke-linejoin="round" d="${d}"/>`;
const flat3 = (d, fill, extra = '') => `<path ${extra}fill="${fill}" d="${d}"/>`;
// The dark outline round a whole shape. It is drawn first, so only the part outside the shape shows.
const hull = (d, w = 1.5) => `<path fill="${INK}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" d="${d}"/>`;
// Round dots in one path: bushes, flowers, lamps. `pts` are points on the ground grid.
const dots3 = (pts, fill, w, extra = '') => `<path ${extra}stroke="${fill}" stroke-width="${w}" stroke-linecap="round" d="${pts.map((q) => `M${P3(...q).map(r1).join(' ')}h.01`).join('')}"/>`;
const lines3 = (list, stroke, w, extra = '') => `<path ${extra}fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${list.map((pts) => `M${pts.map((q) => P3(...q).map(r1).join(' ')).join('L')}`).join('')}"/>`;
const rectOn = ({ at }, y, u0, u1, z0, z1) => loop3([at(u0, y, z0), at(u1, y, z0), at(u1, y, z1), at(u0, y, z1)]);

// The two walls of a box you can see: their outline for hull(), and the surfaces.
function wallsIso({ at, front, flank }, [x0, y0, x1, y1], z0, z1, wall) {
  const a = loop3([at(x1, y0, z0), at(x1, y1, z0), at(x1, y1, z1), at(x1, y0, z1)]);
  const b = loop3([at(x0, y1, z0), at(x1, y1, z0), at(x1, y1, z1), at(x0, y1, z1)]);
  return { d: a + b, art: skin(a, flank(wall)) + skin(b, front(wall)) };
}

// A pitched roof whose gable is on the front wall, with a trim board in the owner's colour along the gable and the eaves.
function pitchIso({ doorLeft, at, front }, [x0, y0, x1, y1], H, R, wall, roof, { o = 1, trim = TEAM, snow = true, seams = true } = {}) {
  const mid = (x0 + x1) / 2;
  const drop = (R * o) / (x1 - mid);
  const on = (k, y) => at(mid + (x1 + o - mid) * k, y, H + R - (R + drop) * Math.abs(k)); // k is 0 at the ridge, 1 at the eaves.
  const [a, b] = [y0 - o, y1 + o];
  const far = loop3([on(-1, a), on(-1, b), on(0, b), on(0, a)]);
  const near = loop3([on(1, a), on(1, b), on(0, b), on(0, a)]);
  const gable = loop3([at(x0, y1, H), at(x1, y1, H), at(mid, y1, H + R)]);
  const drift = [on(0, a), on(0, b)];
  for (let i = 0; i <= 6; i++) drift.push(on(i % 2 ? 0.74 : 0.56, b + ((a - b) * i) / 6));
  return {
    d: far + near + gable,
    art: skin(far, dim(roof, doorLeft ? 0.95 : 0.74)) + skin(gable, front(wall))
      + skin(near, doorLeft ? dim(roof, 0.82) : roof, LINE.fine, 'class="roof" ')
      + (seams ? lines3([0.34, 0.67].map((k) => [on(k, a), on(k, b)]), 'rgba(40,25,20,.2)', LINE.seam) : '')
      + (snow ? flat3(loop3(drift), '#f7fbff', 'class="snow-cap" ') : '')
      + lines3([[on(-1, b), on(0, b), on(1, b), on(1, a)]], trim, 1.5),
  };
}

// A flat roof behind a parapet in the owner's colour.
function deckIso({ at, front, flank }, [x0, y0, x1, y1], H, roof, stripes) {
  const [a, b, c, e] = [x0 - 0.6, y0 - 0.6, x1 + 0.6, y1 + 0.6];
  const top = (m, z) => loop3([at(a + m, b + m, z), at(c - m, b + m, z), at(c - m, e - m, z), at(a + m, e - m, z)]);
  const z = H + 0.7;
  const side = loop3([at(c, b, z - 2.1), at(c, e, z - 2.1), at(c, e, z), at(c, b, z)]);
  const face = loop3([at(a, e, z - 2.1), at(c, e, z - 2.1), at(c, e, z), at(a, e, z)]);
  const w = (c - a - 2.2) / 7;
  const lines = stripes ? flat3([1, 3, 5].map((i) => loop3([at(a + 1.1 + i * w, b + 1.1, z), at(a + 1.1 + (i + 1) * w, b + 1.1, z), at(a + 1.1 + (i + 1) * w, e - 1.1, z), at(a + 1.1 + i * w, e - 1.1, z)])).join(''), '#fff6e2') : '';
  return { d: top(0, z) + side + face, art: skin(side, flank(TEAM)) + skin(face, front(TEAM)) + skin(top(0, z), '#f6efe0') + skin(top(1.1, z), roof, LINE.fine, 'class="roof" ') + lines + flat3(top(2, z), '#f7fbff', 'class="snow-cap" ') };
}

// Windows on the front wall of a layout at `y`: [u, z, width, height, lit] each, `u` and `z` for the middle of the sill.
function windowsIso(lay, y, list, { shutters } = {}) {
  const box = ([u, z, w, h], m, sill = m) => rectOn(lay, y, u - w / 2 - m, u + w / 2 + m, z - sill, z + h + m);
  const glass = (lit) => list.filter((q) => Boolean(q[4]) === lit).map((q) => box(q, 0)).join('');
  const [dark, warm] = [glass(false), glass(true)];
  return (shutters ? skin(list.map(([u, z, w, h]) => rectOn(lay, y, u - w / 2 - 1.3, u + w / 2 + 1.3, z, z + h)).join(''), lay.front(TEAM), 0.4) : '')
    + skin(list.map((q) => box(q, 0.4, 0.7)).join(''), lay.front('#fff8e8'), 0.4)
    + (dark ? flat3(dark, GLASS) + (lay.doorLeft ? '' : flat3(dark, 'rgba(20,32,44,.2)')) : '') + (warm ? flat3(warm, LIT) : '')
    + lines3(list.flatMap(([u, z, w, h]) => [[lay.at(u, y, z), lay.at(u, y, z + h)], [lay.at(u - w / 2, y, z + h * 0.5), lay.at(u + w / 2, y, z + h * 0.5)]]), lay.front('#fff8e8'), LINE.fine);
}

// A round-topped door in the owner's colour with a pale frame and a step.
function doorIso(lay, y, u, half, h) {
  const arch = (r, top) => loop3([lay.at(u - r, y, 0), lay.at(u + r, y, 0), ...[0, 1, 2, 3, 4].map((i) => lay.at(u + r * Math.cos((i * Math.PI) / 4), y, top - r + r * Math.sin((i * Math.PI) / 4)))]);
  return skin(arch(half + 0.7, h + 0.7), lay.front('#fff8e8'), 0.5) + skin(arch(half, h), lay.front(TEAM), 0.5) + dots3([lay.at(u + half * 0.5, y, h * 0.42)], '#f7cf55', 0.9);
}

// A flag in the owner's colour. It always flies to the right, whichever way the building faces.
function flagIso([x, y, z], h = 8, size = 1) {
  const [px, py] = P3(x, y, z).map(r1);
  const t = r1(py - h);
  return `<path stroke="${INK}" stroke-width="1.3" stroke-linecap="round" d="M${px} ${py}V${t}"/>`
    + `<path transform="translate(${px} ${t}) scale(${size})" fill="${TEAM}" stroke="${INK}" stroke-width=".8" stroke-linejoin="round" d="M0 0C2.4-1.3 4.4 1.2 7.4-.2L6 2.3 7.6 4.8C4.6 6 2.4 3.6 0 4.9z"/>`;
}

const chimneyIso = (lay, x, y, z0, z1, half = 1.2, wall = '#c98d72') => {
  const box = [x - half, y - half, x + half, y + half];
  const w = wallsIso(lay, box, z0, z1, wall);
  const { at } = lay;
  const top = loop3([at(box[0], box[1], z1), at(box[2], box[1], z1), at(box[2], box[3], z1), at(box[0], box[3], z1)]);
  const [px, py] = P3(...at(x, y, z1));
  return hull(w.d + top, 1.4) + w.art + skin(top, '#6e4a3c') + puff(r1(px + 0.6), r1(py - 2));
};

// The garden round a building: the path to the road, then a fence or hedge with a gap for it, bushes and flowers.
// The flowers go in winter and the bushes get snow.
function plotIso(lay, p, doorU, home, hedge, yard) {
  const { hidden, at } = lay;
  const e = 11.7;
  const s = hidden ? -1 : 1;
  const strip = (u0, u1, a, b) => loop3([at(u0, a), at(u1, a), at(u1, b), at(u0, b)]);
  const kerb = ISO_EDGE + (50 - PAVE) * 0.256; // The path crosses the strip of grass and ends at the pavement.
  let a = skin(strip(doorU - 1.5, doorU + 1.5, s * p, s * kerb), '#ecdfc0', 0.5)
    + lines3([0.25, 0.5, 0.75].map((k) => { const d = s * (p + (kerb - p) * k); return [at(doorU - 1.5, d), at(doorU + 1.5, d)]; }), '#b9a983', LINE.fine);
  const gap = 2.6;
  const rails = hidden ? [[[-e, e], [e, e], [e, -e], [doorU + gap, -e]], [[doorU - gap, -e], [-e, -e]]] : [[[-e, e], [doorU - gap, e]], [[doorU + gap, e], [e, e], [e, -e]]];
  const run = (z) => rails.map((pts) => pts.map(([u, v]) => at(u, v, z)));
  if (hedge) a += flowerHedge(run);
  else if (home) {
    const posts = [];
    for (let u = -e; u <= e + 0.1; u += 2.34) { if (hidden || Math.abs(u - doorU) > gap - 0.3) posts.push([at(u, e), at(u, e, 2.3)]); if (u < e - 1) posts.push([at(e, u), at(e, u, 2.3)]); }
    a += lines3([...run(1.4), ...posts], 'rgba(60,66,52,.55)', 1.5) + lines3([...run(1.4), ...posts], '#fffaf0', 0.8);
  } else a += lines3(run(0.5), 'var(--leaf-dark, #3b763b)', 2.7) + lines3(run(1.1), 'var(--leaf-mid, #539547)', 1.7);
  const m = (p + e) / 2;
  const bushes = [at(-p + 0.6, m, 1), at(p - 0.4, m, 1), at(m, -p + 1.6, 1), at(m, 0.6, 1)].filter((q, i) => i > 1 || hidden || Math.abs([-p + 0.6, p - 0.4][i] - doorU) > 2.6);
  // What stands in the yard takes the place of the bushes and flowers there.
  const taken = yard && yard !== 'mailbox';
  if (taken) bushes.splice(-2);
  const beds = [-0.62, -0.34, 0.34, 0.62].flatMap((k) => (hidden || Math.abs(k * p - doorU) > 1.9 ? [at(k * p, m + 0.2, 0.4)] : [])).concat((taken ? [] : [-0.4, 0.42, 0.74]).map((k) => at(m + 0.2, k * p, 0.4)));
  a += dots3(bushes, 'var(--leaf-dark, #3b763b)', 3.6) + dots3(bushes.map(([x, y, z]) => [x - 0.2, y, z + 0.5]), 'var(--leaf-light, #82ba5f)', 2.1)
    + dots3(bushes.map(([x, y, z]) => [x, y, z + 1]), '#f7fbff', 2.2, 'class="snow-cap" ')
    + dots3(beds, '#fff6e0', 1.7, 'class="blooms" ') + dots3(beds, 'var(--petal-color, #f4a4b4)', 1.2, 'class="blooms" ');
  if (hidden) {
    // A lamp and a mailbox at the end of the path, so the way to the back door shows from the front.
    const [x, y] = P3(...at(doorU + 2.7, -ISO_EDGE + 1)).map(r1);
    const [mx, my] = P3(...at(doorU - 2.7, -ISO_EDGE + 1)).map(r1);
    a += `<path stroke="${INK}" stroke-width="1.2" stroke-linecap="round" d="M${x} ${y}v-6M${mx} ${my}v-3"/><circle cx="${x}" cy="${r1(y - 6.4)}" r="1.5" fill="${LIT}" stroke="${INK}" stroke-width=".6"/>`
      + `<rect x="${r1(mx - 1.4)}" y="${r1(my - 5)}" width="2.8" height="2.2" rx=".7" fill="${TEAM}" stroke="${INK}" stroke-width=".6"/>`;
  }
  return a;
}

// What stands in the yard of a house: beside the wall away from the road, where it can be seen at every turn of the map.
// It is drawn after the walls because it is in front of them.
function yardIso(lay, p, doorU, yard) {
  const { at, front, hidden } = lay;
  const side = turnedLayout(lay);
  const m = (p + 11.4) / 2;
  if (yard === 'clothesline') {
    const [a, b, z] = [-p + 0.6, p - 1.4, 5];
    const step = (b - a) / 7;
    const cloth = (i, len) => rectOn(side, m, a + i * step, a + (i + 1.5) * step, z - 0.4 - len, z - 0.4);
    const rope = [[at(m, a, 0), at(m, a, z)], [at(m, b, 0), at(m, b, z)], [at(m, a, z - 0.2), at(m, (a + b) / 2, z - 0.7), at(m, b, z - 0.2)]];
    return lines3(rope, INK, 0.8) + skin(cloth(0.7, 2.6) + cloth(4.8, 2.6), side.front('#fffdf6'), 0.5) + skin(cloth(2.75, 2.1), side.front('#e58b78'), 0.5);
  }
  if (yard === 'mailbox') {
    if (hidden) return ''; // A house with its road behind it has one at the end of the path already.
    const box = [doorU + 2, 10.6, doorU + 3.6, 13];
    const w = wallsIso(lay, box, 2.4, 4.4, TEAM);
    const top = loop3([at(box[0], box[1], 4.4), at(box[2], box[1], 4.4), at(box[2], box[3], 4.4), at(box[0], box[3], 4.4)]);
    return lines3([[at(doorU + 2.8, 11.8, 0), at(doorU + 2.8, 11.8, 2.4)]], INK, 1.2) + hull(w.d + top, 1) + w.art + flat3(top, '#fff6e2');
  }
  if (yard === 'flowerbed') {
    const [a, b] = [-p + 1, p - 1.6];
    const spots = [-0.5, 0.6].flatMap((dx) => [0, 1, 2, 3, 4].map((i) => at(m + dx, a + 0.8 + ((b - a - 1.6) * i) / 4, 1.2)));
    return skin(loop3([at(m - 1.3, a), at(m + 1.3, a), at(m + 1.3, b), at(m - 1.3, b)]), '#96693f', 0.7)
      + dots3(spots.map(([x, y]) => [x, y, 0.5]), 'var(--leaf-mid, #539547)', 1.9)
      + ['#f7cf55', '#e5688a'].map((c, n) => dots3(spots.filter((_, i) => i % 2 === n), c, 1.5, 'class="blooms" ')).join('');
  }
  // A chopping block with an axe in it, and a stack of logs against the wall.
  const [x, y] = P3(...at(m, p * 0.45, 1.5)).map(r1);
  const logs = [[-0.75, 0.8], [-0.52, 0.8], [-0.29, 0.8], [-0.63, 2], [-0.4, 2]].map(([k, z]) => at(p + 1.2, k * p, z));
  return dots3(logs, INK, 2.5) + dots3(logs, '#d9a86c', 1.7)
    + `<path fill="${front('#a87446')}" stroke="${INK}" stroke-width=".8" d="M${r1(x - 1.6)} ${y}v1.6q1.6 1 3.2 0v-1.6z"/><ellipse cx="${x}" cy="${y}" rx="1.6" ry=".8" fill="#f0cf9c" stroke="${INK}" stroke-width=".6"/>`
    + `<path stroke="#6b4a2c" stroke-width=".9" stroke-linecap="round" d="M${x} ${r1(y - 0.3)}l2.6-3"/><path fill="#d5dde2" stroke="${INK}" stroke-width=".5" stroke-linejoin="round" d="M${r1(x - 0.9)} ${r1(y - 0.1)}l1.5-1.9 1 .8-1.2 1.7z"/>`;
}

// The school's bell tower, astride the ridge. `low` is the height of the roof under its corners.
function towerIso(lay, ridge, low, { trim, roof }, rise = 0) {
  const t = 3;
  const top = ridge + 6 + rise;
  const { at, front } = lay;
  const side = turnedLayout(lay);
  const left = loop3([at(-t, t, low), at(t, t, low), at(t, t, top), at(-t, t, top)]);
  const right = loop3([at(t, -t, low), at(t, 0, ridge), at(t, t, low), at(t, t, top), at(t, -t, top)]);
  const e = t + 0.9;
  const tip = at(0, 0, top + 6);
  const a = loop3([at(-e, e, top), at(e, e, top), tip]);
  const b = loop3([at(e, e, top), at(e, -e, top), tip]);
  const z = top - 3;
  const lit = lay.doorLeft;
  return flagIso(tip, 5.4, 0.8) + hull(left + right + a + b) + skin(right, side.front(trim)) + skin(left, front(trim))
    + `<path fill="${front('#fffdf4')}" stroke="${INK}" stroke-width=".8" d="${loop3(disc((u, h) => at(u, t, h), z, 2.3))}"/>` + lines3([[at(0, t, z + 1.5), at(0, t, z), at(1.1, t, z)]], INK, 0.7)
    + skin(rectOn(side, t, -1.4, 1.4, z - 1.8, z + 2), '#6b4a36') + dots3([side.at(0, t, z - 0.2)], '#f7cf55', 1.8)
    + skin(a, lit ? roof : dim(roof, 0.8)) + skin(b, lit ? dim(roof, 0.8) : roof) + lines3([[at(-e, e, top), at(e, e, top), at(e, -e, top)]], TEAM, 1.2);
}

function isoBuilding(spec, look, face) {
  const { p, H, R, floors, cols } = spec;
  const { wall, roof } = look;
  const lay = layout(face);
  const side = turnedLayout(lay);
  const { hidden, at, front } = lay;
  const box = [-p, -p, p, p];
  const fh = H / floors;
  const mid = (i, n) => -p + ((i + 0.5) * 2 * p) / n;
  const dc = Math.floor(cols / 2);
  const doors = spec.twin ? [dc - 1, dc] : [spec.awning ? cols - 1 : dc]; // Columns of windows that are doors instead.
  const doorU = spec.twin ? 0 : mid(doors[0], cols);

  // Walls and roof share one outline.
  const walls = wallsIso(lay, box, 0, H, wall);
  const top = spec.saw ? sawIso(lay, box, H, wall, roof) : R ? pitchIso(spec.pediment ? lay : side, box, H, R, wall, roof) : deckIso(lay, box, H, roof, spec.awning);
  let a = castIso(-p, -p, p, p, H * 0.7 + (R ?? 0)) + plotIso(lay, p, doorU, spec.home, spec.gardens, look.yard) + footIso(-p, -p, p, p);
  if (spec.saw) a += stackIso(lay, -p * 0.5, -p * 0.62, H, 19, spec.clean) + (spec.shifts ? stackIso(lay, p * 0.4, -p * 0.62, H, 16) : '');
  a += hull(walls.d + top.d) + walls.art + flat3(rectOn(lay, p, -p, p, 0, 1.3) + rectOn(side, p, -p, p, 0, 1.3), 'rgba(50,40,40,.2)');
  if (spec.twin) a += flat3(rectOn(lay, p, 0, p, 1.3, H), front(look.wall2)); // The other half of the house.
  if (spec.brick) {
    // A few bricks here and there instead of a full pattern.
    const bricks = (l) => [[-0.86, 0.5], [-0.3, 0.42], [0.4, 0.52], [0.8, 0.2], [-0.56, 0.9], [0.14, 0.93], [0.88, 0.8]].map(([u, z]) => rectOn(l, p, u * p - 0.8, u * p + 0.6, z * H, z * H + 0.7)).join('');
    a += flat3(bricks(lay) + bricks(side), 'rgba(110,45,25,.3)');
  }

  // Windows. The door takes the place of one on the ground floor, and a shop has a wide window there.
  const ww = Math.min(3.1, ((2 * p) / cols) * 0.5);
  const wh = Math.min(4.2, fh * (floors > 1 ? 0.5 : 0.42));
  const list = [];
  const others = [];
  const n2 = cols > 2 ? cols - 1 : cols;
  for (let f = 0; f < floors; f++) {
    const z = f * fh + fh * (f ? 0.22 : 0.26);
    for (let i = 0; i < cols; i++) {
      if (f === 0 && (spec.awning || (doors.includes(i) && !hidden))) continue;
      list.push([mid(i, cols), z, ww, wh, spec.shifts || (f + i) % 3 === 1]);
    }
    for (let i = 0; i < n2; i++) others.push([mid(i, n2), z, ww, wh, spec.shifts || (f + i) % 2 === 1]);
  }
  if (spec.awning) list.push(hidden ? [0, 1.7, 2 * p - 3, 3.9, true] : [-p + 5.9, 1.7, 9, 3.9, true]);
  a += windowsIso(side, p, others, { shutters: spec.home && cols > 2 }) + windowsIso(lay, p, list, { shutters: spec.home });
  if (!hidden) a += doors.map((i) => doorIso(lay, p, mid(i, cols), spec.twin ? 1.3 : spec.home ? 1.5 : 1.8, Math.min(6, fh * 0.8))).join('');

  if (spec.balconies) {
    // Balconies in the owner's colour.
    const slabs = [[0, 1], [2, 1], [0, 2], [2, 2], [0, 3], [2, 3]].map(([i, f]) => [mid(i, cols) - 2.3, p, mid(i, cols) + 2.3, p + 1.7, f * fh - 0.2]);
    const parts = slabs.map(([x0, y0, x1, y1, z]) => [loop3([at(x0, y0, z + 2.2), at(x1, y0, z + 2.2), at(x1, y1, z + 2.2), at(x0, y1, z + 2.2)]), rectOn(lay, y1, x0, x1, z, z + 2.2), rectOn(side, x1, y0, y1, z, z + 2.2)]);
    a += hull(parts.flat().join(''), 0.9) + flat3(parts.map((q) => q[0]).join(''), '#8c7a68') + flat3(parts.map((q) => q[1]).join(''), front(TEAM)) + flat3(parts.map((q) => q[2]).join(''), side.front(TEAM));
  }
  if (spec.busy) a += busyIso(lay, p);
  if (spec.awning) {
    // A deep striped awning, scalloped by its stripes, over the whole shop front.
    const [n, z0, w0] = [8, 6.4, -p + 0.3];
    const step = (2 * p - 0.6) / n;
    const slope = (i, j) => loop3([at(w0 + i * step, p, z0 + 2.6), at(w0 + j * step, p, z0 + 2.6), at(w0 + j * step, p + 3, z0), at(w0 + i * step, p + 3, z0)]);
    const drop = (i) => rectOn(lay, p + 3, w0 + i * step, w0 + (i + 1) * step, z0 - (i % 2 ? 1.2 : 1.7), z0);
    const pick = (odd, make) => Array.from({ length: n }, (_, i) => (i % 2 === odd ? make(i) : '')).join('');
    a += hull(slope(0, n) + pick(0, drop) + pick(1, drop), 1.3) + flat3(slope(0, n), front('#fffaf0')) + flat3(pick(1, drop), dim(front('#fffaf0'), 0.88))
      + flat3(pick(0, (i) => slope(i, i + 1)), front(TEAM)) + flat3(pick(0, drop), TEAM_DARK);
    // Crates of fruit by the wall.
    const crates = [-6.2, -3.2].map((u) => wallsIso(lay, [u, p + 0.8, u + 2.4, p + 2.4], 0, 1.5, '#c99a5f'));
    if (!hidden) a += hull(crates.map((c) => c.d).join(''), 1) + crates.map((c) => c.art).join('') + dots3([at(-5.6, p + 1.6, 1.9), at(-4.4, p + 1.6, 1.9)], '#f08a3c', 1.5) + dots3([at(-2.6, p + 1.6, 1.9), at(-1.4, p + 1.6, 1.9)], '#8cc04f', 1.5);
  }
  if (spec.columns) {
    const us = (spec.coin ? [-0.88, -0.36, 0.36, 0.88] : [-0.86, -0.32, 0.32, 0.86]).map((k) => k * p);
    const posts = us.map((u) => [at(u, p + 0.7, 0.8), at(u, p + 0.7, H - 0.6)]);
    a += skin(rectOn(lay, p + 1.4, -p - 0.4, p + 0.4, 0, 0.9), front('#f3ead6')) + lines3(posts, lineOf(wall), 2.5) + lines3(posts, front('#fffaf0'), 1.6);
  }
  a += top.art;
  if (spec.pediment) {
    // A big open book on the ridge. Like the coin and the cross it stands in the middle, where a building in front cannot hide it.
    a += uprightIso(lay, 0, 0, H + R - 0.4, `<path fill="#fffdf4" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" d="M0-1.4C-2-3-4.4-3-6.4-2.2V-8.6C-4.4-9.4-2-9.4 0-7.8 2-9.4 4.4-9.4 6.4-8.6V-2.2C4.4-3 2-3 0-1.4z"/><path fill="none" stroke="${INK}" stroke-width=".7" d="M0-7.8V-1.4M-4.8-6.8l3 .4M-4.8-4.8l3 .4M4.8-6.8l-3 .4M4.8-4.8l-3 .4"/>`);
  }
  if (look.yard) a += yardIso(lay, p, doorU, look.yard);
  if (spec.home) {
    // Chimney on the far side of the ridge, and a round window in the gable.
    a += chimneyOn(side, p, H, R, look.swap);
    a += `<path fill="${LIT}" stroke="${side.front('#fff8e8')}" stroke-width=".7" d="${loop3(disc((u, z) => side.at(u, p, z), H + R * 0.3, 1.2))}"/>`;
  }
  if (spec.twin) a += chimneyOn(side, p, H, R, !look.swap); // One for each family.
  if (spec.cafe) a += terraceIso(lay, p) + signIso(lay, 0, 0, H + R - 0.6, CUP);
  if (spec.dormer) {
    const d = [-2.4, 2, 2.4, p * 0.66];
    const z = H + R * 0.18;
    const w = wallsIso(lay, d, z, z + 3.6, wall);
    const r = pitchIso(lay, d, z + 3.6, 2.6, wall, roof, { o: 0.6, snow: false });
    a += hull(w.d + r.d, 1.2) + w.art + windowsIso(lay, d[3], [[0, z + 0.9, 2.2, 2.4, true]]) + r.art;
  }
  if (spec.tower) a += towerIso(lay, H + R, H + R * (1 - 3 / (p + 1)), look, spec.rise);
  if (spec.flag && !spec.rooftop) a += flagIso(spec.pediment ? at(0, -p, H + R) : at(-p + 1.6, -p + 1.6, H + 0.7), 8);
  if (spec.coin) a += signIso(lay, 0, 0, H + 5.4, `<path stroke="${INK}" stroke-width="2.4" d="M0 3V5"/><circle r="4.9" fill="#f7cf55" stroke="${INK}" stroke-width="1"/><circle r="3.5" fill="none" stroke="#b8861f" stroke-width=".8"/><path fill="none" stroke="#8a5f08" stroke-width="1.1" stroke-linecap="round" d="M1.3-1.2C.4-2-1.3-1.6-1.3-.5-1.3.7 1.3.1 1.3 1.3 1.3 2.4-.5 2.6-1.4 1.8M0-2.6V2.7"/>`);
  if (spec.cross) {
    // A mint cross painted on the roof, which shows over anything in front, and a board on the wall.
    const [m, k] = [1.5, 5.4];
    a += skin(loop3([[-m, -k], [m, -k], [m, -m], [k, -m], [k, m], [m, m], [m, k], [-m, k], [-m, m], [-k, m], [-k, -m], [-m, -m]].map(([x, y]) => at(x, y, H + 0.8))), '#58c79c');
  }
  if (spec.cross) a += signIso(lay, 0, p + 0.4, H + 1.6, `<rect x="-3.9" y="-3.9" width="7.8" height="7.8" rx="1.8" fill="#fff" stroke="${INK}" stroke-width="1"/><path stroke="#2f9e6e" stroke-width="2.4" stroke-linecap="round" d="M0-2.1V2.1M-2.1 0H2.1"/>`);
  if (spec.rooftop) a += rooftopIso(lay, p, H);
  else if (spec.garden) {
    const pots = [at(-4.4, 3.4, H + 1.6), at(0, 4.4, H + 1.6), at(4.4, 1.6, H + 1.6)];
    a += dots3(pots, 'var(--leaf-dark, #3b763b)', 3.4) + dots3(pots.map(([x, y, z]) => [x, y, z + 0.5]), 'var(--leaf-light, #82ba5f)', 2) + tankIso(at(1, -3.6, H + 0.7));
  }
  if (spec.awning && !spec.cafe) {
    a += chimneyIso(lay, p * 0.6, -p * 0.55, H + 0.7, H + 5.2);
    // A giant shopping bag on the roof.
    a += signIso(lay, 0, 0, H + 0.9, `<path fill="none" stroke="${INK}" stroke-width="2.3" d="M-1.9-7V-8.6a1.9 1.9 0 0 1 3.8 0V-7"/><path fill="none" stroke="#fff6e2" stroke-width=".9" d="M-1.9-6.6V-8.6a1.9 1.9 0 0 1 3.8 0V-6.6"/><path fill="#f59ab5" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="M-3.8-7H3.8L4.5 0H-4.5z"/><path fill="#fff6e2" d="M-4-4.7H4L4.2-2.6H-4.2z"/>`);
  }
  return a;
}
const signIso = (lay, x, y, z, body) => uprightIso(lay, x, y, z, body);
const chimneyOn = (side, p, H, R, swap) => chimneyIso(side, -p * 0.34, swap ? p * 0.5 : -p * 0.5, H + R * 0.45, H + R + 2.6);

// Signs for the ridge: a steaming cup, and a saw blade.
const CUP = `<path fill="none" stroke="${INK}" stroke-width="2.6" d="M4-6.6h1.6a2 2 0 0 1 0 4H3.6"/><path fill="none" stroke="#fffdf4" stroke-width="1.1" d="M4-6.6h1.6a2 2 0 0 1 0 4H3.6"/><path fill="#fffdf4" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="M-4.6-8H4.4C4.4-3 3-.4-.1-.4S-4.6-3-4.6-8z"/><path stroke="#8a5a3c" stroke-width="1.4" d="M-3.6-7H3.4"/>`;
const SAW = `<path fill="#dfe5e8" stroke="${INK}" stroke-width="1" stroke-linejoin="round" d="${Array.from({ length: 24 }, (_, i) => { const t = (i * Math.PI) / 12; const r = i % 2 ? 4.2 : 5.4; return `${i ? 'L' : 'M'}${r1(r * Math.cos(t))} ${r1(r * Math.sin(t) - 4.4)}`; }).join('')}z"/><circle cy="-4.4" r="1.5" fill="${TEAM}" stroke="${INK}" stroke-width=".9"/>`;

// A cafe table under a parasol, beside the wall that shows from every side.
function terraceIso({ at }, p) {
  const [x, y] = [p + 2.6, -1.6];
  const ring = (r, z) => Array.from({ length: 8 }, (_, i) => at(x + r * Math.cos((i * Math.PI) / 4), y + r * Math.sin((i * Math.PI) / 4), z));
  const cone = ring(2.8, 6.2).map((q, i, all) => loop3([q, all[(i + 1) % 8], at(x, y, 8.6)]));
  const stools = [at(x, y - 3.2, 1), at(x, y + 3.2, 1)];
  return flat3(loop3(ring(2.6, 0)), SHADOW) + dots3(stools, INK, 2.8) + dots3(stools, '#c99a5f', 1.7)
    + lines3([[at(x, y), at(x, y, 6.4)]], INK, 1.3) + hull(loop3(ring(1.7, 2.4)), 1) + flat3(loop3(ring(1.7, 2.4)), '#fffaf0')
    + hull(cone.join(''), 1.1) + flat3(cone.join(''), '#fffaf0') + flat3(cone.filter((_, i) => i % 2).join(''), TEAM);
}

// A round bandstand: a low stage with steps to the road, eight posts and a pointed roof.
function isoBandstand(face) {
  const look = LOOKS.bandstand;
  const lay = layout(face);
  const { hidden, at } = lay;
  const ring = (r, z) => Array.from({ length: 8 }, (_, i) => { const t = ((i + 0.5) * Math.PI) / 4; return [r * Math.cos(t), r * Math.sin(t), z]; });
  const sides = (r, z0, z1) => ring(r, z0).map((q, i, all) => { const b = all[(i + 1) % 8]; return { near: q[0] + b[0] + q[1] + b[1] > 0.1, right: q[0] + b[0] > q[1] + b[1] + 0.1, d: loop3([q, b, [b[0], b[1], z1], [q[0], q[1], z1]]) }; }).filter((s) => s.near);
  const [r, z, top, tip] = [7.8, 2.2, 12.6, 19.4];
  const stage = sides(r, 0, z);
  const floor = loop3(ring(r, z));
  const posts = ring(r - 0.9, z).map((q) => [q, [q[0], q[1], top]]);
  const front = (q) => q[0][0] + q[0][1] > 0;
  const post = (list) => lines3(list, INK, 2) + lines3(list, look.wall, 1);
  const rail = (list) => lines3(list.map(([a, b]) => [[a[0], a[1], z + 2.6], [b[0], b[1], z + 2.6]]), look.wall, 0.9);
  const pairs = posts.map((q, i) => [q[0], posts[(i + 1) % 8][0]]);
  const eave = ring(r + 1.4, top);
  const roof = eave.map((q, i) => { const b = eave[(i + 1) % 8]; return { x: q[0] + b[0], y: q[1] + b[1], i, d: loop3([q, b, [0, 0, tip]]) }; });
  // Only the sides of the roof that slope towards the eye are drawn. The rest are behind them.
  const seen = roof.filter((s) => s.x + s.y > -18);
  const right = seen.filter((s) => s.x > s.y + 0.1);
  const pole = P3(0, 0, tip).map(r1);
  let a = castIso(-r, -r, r, r, 9) + trackIso(lay, 0, 1.8, -r + 1, r - 1) + footIso(-r + 2, -r + 2, r - 1.6, r - 1.6);
  a += hull(stage.map((s) => s.d).join('') + floor) + flat3(stage.filter((s) => !s.right).map((s) => s.d).join(''), look.base) + flat3(stage.filter((s) => s.right).map((s) => s.d).join(''), shaded(look.base)) + skin(floor, '#e9cf9f', 0.5);
  if (!hidden) a += skin(rectOn(lay, r, -2, 2, 0, 1.1) + loop3([at(-2, r - 0.6, 1.1), at(2, r - 0.6, 1.1), at(2, r, 1.1), at(-2, r, 1.1)]), '#f3ead6', 0.5);
  a += post(posts.filter((q) => !front(q))) + rail(pairs.filter(([p, q]) => p[0] + p[1] + q[0] + q[1] < 0));
  // Two music stands wait on the stage.
  a += lines3([[[-1, 3, z], [-1, 3, z + 3.6]], [[3, -1, z], [3, -1, z + 3.6]]], INK, 0.9) + dots3([[-1, 3, z + 3.8], [3, -1, z + 3.8]], INK, 2.2);
  const steps = hidden ? -1 : lay.doorLeft ? 1 : 7; // The side with the steps has no rail.
  const near = pairs.filter(([p, q], i) => i !== steps && p[0] + p[1] + q[0] + q[1] > 0);
  a += lines3(near.map(([p, q]) => [[p[0], p[1], z + 2.6], [q[0], q[1], z + 2.6]]), INK, 1.9) + rail(near) + post(posts.filter(front));
  a += hull(roof.map((s) => s.d).join('')) + flat3(roof.map((s) => s.d).join(''), look.roof) + flat3(seen.filter((s) => s.i % 2).map((s) => s.d).join(''), TEAM) + flat3(right.map((s) => s.d).join(''), 'rgba(40,30,40,.2)')
    + flat3(loop3(ring(3, top + (tip - top) * 0.68)), '#f7fbff', 'class="snow-cap" ');
  return a + `<circle cx="${pole[0]}" cy="${r1(pole[1] - 0.6)}" r="1.5" fill="#f7cf55" stroke="${INK}" stroke-width=".9"/>`;
}

// A plank shed with a saw blade on the ridge, and logs waiting beside it.
function isoLumberMill(face) {
  const look = LOOKS.lumbermill;
  const lay = layout(face);
  const side = turnedLayout(lay);
  const { hidden, at, front, flank } = lay;
  const [x0, x1, y0, y1] = [-3.6, 9, -8.4, 6];
  const [H, R] = [8.4, 5.6];
  const mid = (x0 + x1) / 2;
  const box = [x0, y0, x1, y1];
  const walls = wallsIso(lay, box, 0, H, look.wall);
  const roof = pitchIso(side, [y0, x0, y1, x1], H, R, look.wall, look.roof);
  let a = castIso(...footprint(at, ...box), 9) + trackIso(lay, mid, 2.3, y0, y1, '#dcc79a') + footIso(...footprint(at, ...box)) + hull(walls.d + roof.d) + walls.art;
  const plank = (l, y, u0, u1) => [2.8, 5.6].map((h) => [l.at(u0, y, h), l.at(u1, y, h)]);
  a += lines3(plank(lay, y1, x0, x1), dim(front(look.wall), 0.8), 0.5) + lines3(plank(side, x1, y0, y1), dim(flank(look.wall), 0.8), 0.5);
  a += windowsIso(side, x1, [[-4.6, 3, 3, 3.4, true], [2.4, 3, 3, 3.4, false]]);
  if (hidden) a += windowsIso(lay, y1, [[mid - 3, 3, 3, 3.4, false], [mid + 3, 3, 3, 3.4, true]]);
  else a += skin(rectOn(lay, y1, mid - 3, mid + 3, 0, 6.8), front(TEAM), 0.6) + lines3([[at(mid - 3, y1), at(mid + 3, y1, 6.8)], [at(mid + 3, y1), at(mid - 3, y1, 6.8)]], front('#f3ead2'), 0.9);
  a += roof.art + signIso(lay, mid, (y0 + y1) / 2, H + R, SAW);
  // Logs: three below and two on top, all in the same few paths.
  const logs = [[-11, 1.4], [-8.3, 1.4], [-5.6, 1.4], [-9.7, 3.8], [-7, 3.8]].map(([x, z]) => [at(x, -1, z), at(x, 9.4, z)]);
  for (const row of [logs.slice(0, 3), logs.slice(3)]) {
    const ends = row.map((l) => l[1]);
    a += lines3(row, INK, 4) + lines3(row, '#9a6a42', 2.8) + dots3(ends, '#e6bd84', 2.5) + dots3(ends, '#a4623f', 0.9);
  }
  return a;
}

// A saw-tooth roof: three slopes with a long skylight in each, stepping along the door wall.
function sawIso({ doorLeft, at, front }, [x0, y0, x1, y1], H, wall, roof) {
  const w = (x1 - x0) / 3;
  const h = 5.4;
  const [a, b] = [y0 - 0.5, y1 + 0.5];
  let d = '';
  let art = '';
  for (let i = 0; i < 3; i++) {
    const [u, v] = [x0 + i * w, x0 + (i + 1) * w];
    const on = (k, y) => at(u + w * k, y, H + h * (1 - k)); // Down the slope, k from 0 to 1.
    const tooth = loop3([at(u, y1, H), at(v, y1, H), at(u, y1, H + h)]);
    const slope = loop3([on(0, a), on(0, b), on(1, b), on(1, a)]);
    d += tooth + slope;
    art += skin(slope, doorLeft ? dim(roof, 0.88) : roof, LINE.fine, 'class="roof" ') + skin(loop3([on(0.28, a + 2), on(0.28, b - 2), on(0.74, b - 2), on(0.74, a + 2)]), '#fff8e8', 0.4)
      + flat3(loop3([on(0.35, a + 2.5), on(0.35, b - 2.5), on(0.67, b - 2.5), on(0.67, a + 2.5)]), i === 1 ? LIT : GLASS)
      + flat3(loop3([on(0, a), on(0, b), on(0.3, b), on(0.42, (a * 2 + b) / 3), on(0.28, a)]), '#f7fbff', 'class="snow-cap" ') + skin(tooth, front(wall));
  }
  // The trim runs along the saw edge over the door wall.
  const saw = [at(x0, b, H)];
  for (let i = 0; i < 3; i++) saw.push(at(x0 + i * w, b, H + h), at(x0 + (i + 1) * w, b, H));
  return { d, art: art + lines3([saw, [at(x1, b, H), at(x1, a, H)]], TEAM, 1.5) };
}

// A tall round chimney with two bands in the owner's colour.
function stackIso({ at }, x, y, z, h, clean) {
  const [bx, by] = P3(...at(x, y, z)).map(r1);
  const t = r1(by - h);
  const slice = (k0, k1) => { const [r0, r2] = [2.5 - 0.7 * k0, 2.5 - 0.7 * k1]; const [y0, y1] = [by - h * k0, by - h * k1]; return `M${r1(bx - r0)} ${r1(y0)}Q${bx} ${r1(y0 + 1.4)} ${r1(bx + r0)} ${r1(y0)}L${r1(bx + r2)} ${r1(y1)}Q${bx} ${r1(y1 + 1.4)} ${r1(bx - r2)} ${r1(y1)}z`; };
  return hull(slice(0, 1) + `M${r1(bx - 1.8)} ${t}h3.6v-.6h-3.6z`) + flat3(slice(0, 1), '#f3e6cf') + (clean ? flat3(slice(0.52, 0.86), CLEAN) + LEAF(bx, r1(by - h * 0.7), 0.5) + flat3(slice(0.93, 1), TEAM) : flat3(slice(0.5, 0.68) + slice(0.84, 1), TEAM))
    + `<path fill="rgba(40,25,35,.22)" d="M${r1(bx + 0.5)} ${r1(by + 0.8)}L${r1(bx + 2.5)} ${by}L${r1(bx + 1.8)} ${t}H${r1(bx + 0.4)}z"/><ellipse cx="${bx}" cy="${t}" rx="1.8" ry=".8" fill="#4a3a34"/>` + (clean ? '' : puff(r1(bx + 0.4), r1(t - 2.4)));
}

// A wooden water tank on a roof.
function tankIso(at3) {
  const [x, y] = P3(...at3).map(r1);
  return `<path fill="#c28b5a" stroke="${INK}" stroke-width=".9" stroke-linejoin="round" d="M${r1(x - 2.6)} ${r1(y - 5.6)}V${r1(y - 1)}Q${x} ${r1(y + 1)} ${r1(x + 2.6)} ${r1(y - 1)}V${r1(y - 5.6)}L${x} ${r1(y - 8.4)}z"/><path fill="#8f6038" d="M${r1(x - 2.6)} ${r1(y - 5.6)}L${x} ${r1(y - 8.4)}L${r1(x + 2.6)} ${r1(y - 5.6)}Q${x} ${r1(y - 4)} ${r1(x - 2.6)} ${r1(y - 5.6)}z"/>`;
}

// Barn with a gambrel roof, its X-braced doors toward the road, and a silo with a dome in the owner's colour behind it.
function isoFarm(face) {
  const look = LOOKS.farm;
  const lay = layout(face);
  const side = turnedLayout(lay);
  const { doorLeft, hidden, at, front } = lay;
  const [x0, x1, y0, y1] = [-3.8, 9.8, -8, 6.6];
  const H = 8.4;
  const mid = (x0 + x1) / 2;
  const half = (x1 - x0) / 2;
  let a = castIso(...footprint(at, x0, y0, x1, y1), 9);

  // Silo: a cylinder, so it looks the same from every side. The light comes from the left.
  const [sx, sy] = P3(...at(-8, -5.4)).map(r1);
  const [rx, ry] = [4.3, 2.1];
  const top = r1(sy - 19);
  const tube = (l, r) => `M${r1(l)} ${top}V${sy}A${rx} ${ry} 0 0 0 ${r1(r)} ${sy}V${top}z`;
  const dome = `M${r1(sx - rx - 0.4)} ${top}C${r1(sx - rx)} ${r1(top - 6.6)} ${r1(sx + rx)} ${r1(top - 6.6)} ${r1(sx + rx + 0.4)} ${top}A${rx + 0.4} ${ry} 0 0 1 ${r1(sx - rx - 0.4)} ${top}z`;
  a += `<path fill="${SHADOW}" d="M${r1(sx - rx)} ${sy}L${r1(sx + 2)} ${r1(sy + 5.4)}L${r1(sx + 8)} ${r1(sy + 4)}L${r1(sx + rx)} ${r1(sy - 1)}z"/>`
    + hull(tube(sx - rx, sx + rx) + dome) + flat3(tube(sx - rx, sx + rx), look.silo) + `<path fill="rgba(60,35,30,.24)" d="M${r1(sx + 0.8)} ${top}V${r1(sy + 2)}A${rx} ${ry} 0 0 0 ${r1(sx + rx)} ${sy}V${top}z"/>`
    + `<path fill="none" stroke="#a3967f" stroke-width=".6" d="${[5, 10, 15].map((d) => `M${r1(sx - rx)} ${r1(top + d)}a${rx} ${ry} 0 0 0 ${rx * 2} 0`).join('')}"/>`
    + skin(dome, TEAM) + `<path class="snow-cap" fill="#f7fbff" d="M${r1(sx - 3.4)} ${r1(top - 3)}C${r1(sx - 2)} ${r1(top - 5.6)} ${r1(sx + 2)} ${r1(top - 5.6)} ${r1(sx + 3.4)} ${r1(top - 3)}q-3 1.6-6.8 0z"/>`;

  // Crop rows beside the barn, and the track from the doors to the road (behind the barn when the road is there).
  const rows = [-10.8, -8.4, -6].map((x) => [at(x, 1), at(x, 11.4)]);
  a += lines3(rows, '#8a6a38', 2.2) + cropIso(rows, '#edc65a') + trackIso(lay, mid, 2.3, y0, y1, '#e2cf9f');

  const o = 1; // Overhang.
  const profile = [[half + o * 0.7, H - 0.6], [half * 0.62, H + 4.4], [0, H + 6.6]]; // Eave, knee and ridge: [from the ridge, height].
  const on = (sign, k, y) => at(mid + sign * profile[k][0], y, profile[k][1]);
  const plane = (sign, i) => loop3([on(sign, i, y0 - o), on(sign, i, y1 + o), on(sign, i + 1, y1 + o), on(sign, i + 1, y0 - o)]);
  const long = loop3([at(x1, y0), at(x1, y1), at(x1, y1, H), at(x1, y0, H)]);
  const end = loop3([at(x0, y1), at(x1, y1), at(x1, y1, H), at(mid + half * 0.62, y1, H + 4.2), at(mid, y1, H + 6.2), at(mid - half * 0.62, y1, H + 4.2), at(x0, y1, H)]);
  const roofs = [plane(-1, 0), plane(-1, 1), plane(1, 1), plane(1, 0)];
  const tone = doorLeft ? [0.8, 0.98, 0.92, 0.8] : [0.7, 0.88, 1, 0.94];
  a += footIso(...footprint(at, x0, y0, x1, y1)) + hull(long + end + roofs.join(''));
  a += skin(roofs[0], dim(look.roof, tone[0])) + skin(roofs[1], dim(look.roof, tone[1])) + skin(long, side.front(look.wall)) + skin(end, front(look.wall));
  const planks = [];
  for (let x = x0 + 1.7; x < x1 - 0.5; x += 1.7) planks.push([at(x, y1, 0.4), at(x, y1, H)]);
  for (let y = y0 + 1.8; y < y1 - 0.5; y += 1.8) planks.push([at(x1, y, 0.4), at(x1, y, H - 0.6)]);
  a += lines3(planks, 'rgba(80,40,14,.3)', LINE.fine);
  // Two doors in the owner's colour, each with a pale frame and an X.
  const cream = front('#fff6e2');
  const leaf = [[mid - 3.5, mid], [mid, mid + 3.5]].map(([d0, d1]) => [at(d0, y1, 0.3), at(d1, y1, 0.3), at(d1, y1, 6.8), at(d0, y1, 6.8)]);
  a += hull(leaf.map(loop3).join(''), 1.8) + flat3(leaf.map(loop3).join(''), front(TEAM)) + lines3(leaf.flatMap((c) => [[...c, c[0]], [c[0], c[2]], [c[1], c[3]]]), cream, 0.9);
  a += windowsIso(lay, y1, [[mid, H + 0.4, 2.6, 2.6, true]]) + windowsIso(side, x1, [[-3.6, 2.8, 2.8, 3, false], [2, 2.8, 2.8, 3, true]]);
  a += skin(roofs[2], dim(look.roof, tone[2])) + skin(roofs[3], dim(look.roof, tone[3]), LINE.fine, 'class="roof" ') + flat3(roofs[2], '#f7fbff', 'class="snow-cap" ');
  return a + lines3([[[-1, 0], [-1, 1], [1, 2], [1, 1], [1, 0]].map(([s, k]) => on(s, k, y1 + o)).concat([on(1, 0, y0 - o)])], TEAM, 1.5);
}
// Ears on the crop rows. They are gone in winter.
const cropIso = (rows, fill) => lines3(rows.map((pts) => pts.map(([x, y, z = 0]) => [x, y, z + 0.8])), fill, 1.7, 'class="blooms" stroke-dasharray="1 1.9" ');

// The farm's upgrade: a glass house on the same lines, with the plants showing through.
function isoGreenhouse(face) {
  const lay = layout(face);
  const side = turnedLayout(lay);
  const { hidden, at, front } = lay;
  const [x0, x1, y0, y1] = [-7.6, 7.6, -9.2, 7.8];
  const box = [x0, y0, x1, y1];
  const [H, R] = [8, 5.4];
  const glass = '#dff4f3';
  const walls = wallsIso(lay, box, 0, H, glass);
  const roof = pitchIso(lay, box, H, R, glass, '#c8eaf0', { o: 0.6 });
  let a = castIso(...footprint(at, ...box), 8) + trackIso(lay, 0, 1.6, y0, y1) + footIso(...footprint(at, ...box)) + hull(walls.d + roof.d) + walls.art;
  const plants = [-5.8, -3.4, 3.4, 5.8].map((x) => at(x, y1, 3)).concat([-7, -4, -1, 2, 5].map((y) => at(x1, y, 3)));
  a += dots3(plants, '#5fa447', 4) + dots3(plants.map(([x, y, z]) => [x, y, z + 1.4]), '#8ccb5e', 2.6) + dots3(plants.map(([x, y, z], i) => [x, y, z + (i % 2 ? 0.4 : 1.8)]), '#f2705a', 1.3);
  a += flat3(rectOn(lay, y1, x0, x1, 0, 1.8), front(TEAM)) + flat3(rectOn(side, x1, y0, y1, 0, 1.8), side.front(TEAM));
  const bar = 'rgba(255,255,255,.9)';
  a += lines3([...[-4.6, 4.6].map((x) => [at(x, y1, 1.8), at(x, y1, H + 1.6)]), [at(x0, y1, H - 0.4), at(x1, y1, H - 0.4), at(x1, y0, H - 0.4)], ...[-5.4, -2.4, 0.6, 3.6].map((y) => [at(x1, y, 1.8), at(x1, y, H)])], bar, 0.8);
  if (!hidden) a += doorIso(lay, y1, 0, 1.8, 6.4);
  a += roof.art + lines3([-5.4, -2.4, 0.6, 3.6].map((y) => [at(x1 + 0.6, y, H - 0.2), at(0, y, H + R)]), bar, 0.8) + lines3([[at(0, y0 - 0.6, H + R), at(0, y1 + 0.6, H + R)]], TEAM, 1.5);
  return a + flagIso(at(0, y0, H + R), 6);
}

// The strip of ground from the door to the road, at `x`. A road behind the building gets it at the back.
const trackIso = ({ hidden, at }, x, half, y0, y1, fill = '#ecdfc0') => {
  const [a, b] = hidden ? [y0, -ISO_EDGE] : [y1, ISO_EDGE];
  return skin(loop3([at(x - half, a), at(x + half, a), at(x + half, b), at(x - half, b)]), fill);
};

// Puts flat art drawn around 0,0 upright on the front of a layout, at the point (x, y, z). Anything spinning in it stays round.
const uprightIso = ({ doorLeft, at }, x, y, z, body) => `<g transform="matrix(1 ${doorLeft ? 0.5 : -0.5} 0 1 ${P3(...at(x, y, z)).map(r1).join(' ')})">${body}</g>`;

// Rock as flat facets. `rings` are loops of points from the ground up, each with the same number of points, and `tip` is the summit.
// Facets that face away are left out; the rest get lighter the more they face up or to the left. Facets of about the same
// tone share a path. Snow lies on the top ones.
function rockIso({ at }, rings, tip, fill) {
  const tones = new Map();
  let outline = '';
  let snow = '';
  const add = (pts, high) => {
    const p = pts.map((q) => at(...q));
    const [u, v] = [1, 2].map((i) => p[i].map((n, k) => n - p[0][k]));
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const size = Math.hypot(...n) * (n[2] < 0 ? -1 : 1);
    n = n.map((c) => c / size);
    if (n[0] + n[1] + n[2] <= 0.02) return;
    const d = loop3(p);
    const tone = Math.round((0.86 + 0.17 * (n[1] - n[0]) + 0.1 * n[2]) * 7) / 7;
    outline += d;
    tones.set(tone, (tones.get(tone) ?? '') + d);
    if (high) snow += d;
  };
  const next = (ring, i) => ring[(i + 1) % ring.length];
  rings.slice(1).forEach((ring, k) => ring.forEach((q, i) => add([rings[k][i], next(rings[k], i), next(ring, i), q])));
  const last = rings.at(-1);
  last.forEach((q, i) => add([q, next(last, i), tip], true));
  // Ink round the whole rock only, so it reads as stone and not as a dome of panels.
  return hull(outline, 1.7) + [...tones].map(([tone, d]) => { const c = dim(fill, tone); return `<path fill="${c}" stroke="${c}" stroke-width=".3" d="${d}"/>`; }).join('') + flat3(snow, '#f7fbff', 'class="snow-cap" ');
}

// Rails on sleepers from (x, a) to (x, b), and a mine cart full of coal in the owner's colour.
function railsIso({ at }, x, a, b) {
  const ties = [];
  for (let y = a + 0.8; y < b; y += 1.7) ties.push([at(x - 2, y), at(x + 2, y)]);
  return lines3(ties, '#7a5536', 1.1) + lines3([-1.2, 1.2].map((d) => [at(x + d, a), at(x + d, b)]), '#4a4743', 0.8);
}
function cartIso(lay, x, y) {
  const { at } = lay;
  const h = 2.1;
  const [x0, y0, x1, y1] = [x - h, y - h, x + h, y + h];
  const box = wallsIso(lay, [x0, y0, x1, y1], 1, 4.6, TEAM);
  const coal = loop3([at(x0, y1, 4.6), at(x1, y1, 4.6), at(x1, y0, 4.6), at(x + 0.4, y0 + 0.6, 6.4), at(x - 0.8, y + 0.4, 6.6)]);
  // Few shapes, as a town can be full of mines: wheels, the two sides in one path, and the coal.
  return dots3([at(x0 + 1, y1, 0.8), at(x1 - 1, y1, 0.8)], '#3d3a35', 2.2) + `<path fill="${TEAM}" stroke="${INK}" stroke-width=".9" stroke-linejoin="round" d="${box.d}"/>`
    + `<path fill="#454049" stroke="${INK}" stroke-width=".9" stroke-linejoin="round" d="${coal}"/>`;
}

// The winding wheel at the top of a headframe.
const sheaveIso = (lay, x, y, z, r, fill) => uprightIso(lay, x, y, z, `<circle r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1"/><path stroke="#8a6a1c" stroke-width=".6" d="M0 ${-r + 0.6}V${r - 0.6}M${-r + 0.6} 0H${r - 0.6}"/>`);

const mineRock = (y) => [
  [[-11.4, -5.4, 0], [-9.8, 3.6, 0], [-3.6, 5.8, 0], [4.8, 5, 0], [11, 2.6, 0], [10.8, -7, 0], [5, -10.6, 0], [-6.8, -10, 0]],
  [[-9.6, -4.8, 6], [-7.4, 0.8, 8.8], [-3.8, 3, 6.6], [3, 1.8, 9.8], [9.2, 0, 6], [7.8, -5.8, 9.8], [4.8, -8.6, 7.2], [-4.6, -8, 9.6]],
  [[-6.4, -4.4, 11.2], [-4.2, -2, 14.4], [-2, 0, 12.4], [1.8, -1.2, 15], [6, -2, 10.8], [4.4, -5, 14.4], [2.6, -6.8, 12], [-2.6, -6.2, 14.8]],
].map((ring) => ring.map(([px, py, z]) => [px, py + y, z]));

// A rocky hill with a timbered way in under a small roof, rails to the road, a cart, and a wooden winding frame on top.
function isoMine(face) {
  const look = LOOKS.mine;
  const lay = layout(face);
  const { hidden, at, front } = lay;
  const y = hidden ? 2 : -1; // With the road behind, the way in is on the far side of the hill.
  const base = [-10.8, -9 + y, 10.8, 5 + y];
  const shed = hidden ? [-4.4, -10.8, 4.4, -4] : [-4.4, -1, 4.4, 7.6];
  const H = 7;
  let a = castIso(...footprint(at, ...base), 8, false);
  a += hidden ? railsIso(lay, 0, -ISO_EDGE, -9) : railsIso(lay, 0, 6, ISO_EDGE);
  const hill = footIso(...footprint(at, base[0] + 1, base[1] + 1, base[2] - 0.4, base[3] - 0.2)) + rockIso(lay, mineRock(y), [0, -3.4 + y, 16], look.rock);
  const legs = [-3.4, 3.4].map((x) => [at(x, -3.4 + y, 13), at(x * 0.25, -3.4 + y, 24.6)]).concat([[at(-2.3, -3.4 + y, 17), at(2.3, -3.4 + y, 17)]]);
  const frame = lines3(legs, INK, 2.6) + lines3(legs, look.trim, 1.5) + sheaveIso(lay, 0, -3 + y, 23.4, 3, look.wheel) + flagIso(at(0, -3.4 + y, 25.4), 6);
  const way = wallsIso(lay, shed, 0, H, look.wall);
  const roof = pitchIso(lay, shed, H, 3.8, look.wall, look.roof, { seams: false });
  roof.art = roof.art.replace('class="roof" ', ''); // No wash on so small a roof.
  const hut = hull(way.d + roof.d) + way.art;
  if (hidden) return a + hut + roof.art + hill + frame + cartIso(lay, -8, 9.4);
  a += hill + frame + hut;
  a += flat3(rectOn(lay, 7.6, -3, 3, 0, 5.8), '#2a201c') + skin(rectOn(lay, 7.6, -4.4, -3, 0, 6) + rectOn(lay, 7.6, 3, 4.4, 0, 6) + rectOn(lay, 7.6, -4.4, 4.4, 5.6, 7), front(look.trim)) + roof.art;
  return a + dots3([at(0, 7.6, 4.2)], '#ffe188', 2) + cartIso(lay, 8.6, 9);
}

// The mine's upgrade: a tall steel headframe over the way in, with an engine house beside it.
function isoDeepMine(face) {
  const look = LOOKS.deepmine;
  const lay = layout(face);
  const side = turnedLayout(lay);
  const { hidden, at, front } = lay;
  const house = [-11.2, -0.6, -2.6, 8.6];
  const H = 9;
  const x = 3.8;
  const y = hidden ? -5 : 0.2; // The middle of the headframe.
  const low = mineRock(hidden ? 1 : -1.6).map((ring, k) => ring.map(([px, py, z]) => [px + 0.4 * k, py, z * 0.72]));
  let a = castIso(...footprint(at, -10.8, -10, 10.8, hidden ? 5 : 3), 7, false);
  a += hidden ? railsIso(lay, x, -ISO_EDGE, -8) : railsIso(lay, x, 4, ISO_EDGE);
  const hill = footIso(...footprint(at, -9.4, -9, 10.4, hidden ? 5.6 : 3)) + rockIso(lay, low, [0.8, hidden ? -2.4 : -5, 11.6], look.rock);

  // Four legs leaning in, braced on the two sides you can see.
  const top = 26;
  const leg = (sx, sy, z) => { const k = 1 - z / top; return at(x + sx * (1.7 + 3.7 * k), y + sy * (1.6 + 3.2 * k), z); };
  const bars = (list, w) => lines3(list, INK, w + 0.9) + lines3(list, look.steel, w);
    let near = lines3([8, 16].flatMap((z) => [[leg(-1, 1, z), leg(1, 1, z), leg(1, -1, z)], [leg(-1, 1, z), leg(1, 1, z + 8)], [leg(1, 1, z), leg(1, -1, z + 8)]]), look.brace, 1);
  near += bars([[leg(1, -1, 0), leg(1, -1, top)], [leg(-1, 1, 0), leg(-1, 1, top)], [leg(1, 1, 0), leg(1, 1, top)]], 1.2);
  const e = 3.4;
  const tip = at(x, y, top + 5.4);
  const cap = [[-1, 1], [1, 1], [1, -1]].map(([p, q]) => at(x + p * e, y + q * e, top));
  const [capA, capB] = [loop3([cap[0], cap[1], tip]), loop3([cap[1], cap[2], tip])];
  near += sheaveIso(lay, x, y + 2, top - 4.4, 3.8, look.wheel) + hull(capA + capB) + skin(capB, side.front(TEAM)) + skin(capA, front(TEAM));
  if (hidden) a += near + hill;
  else {
    const way = [x - 3.3, -2, x + 3.3, 5];
    const arch = wallsIso(lay, way, 0, 6.6, look.portal);
    const lid = loop3([at(way[0], way[1], 6.6), at(way[2], way[1], 6.6), at(way[2], way[3], 6.6), at(way[0], way[3], 6.6)]);
    a += hill + hull(arch.d + lid) + arch.art + skin(lid, look.portalTop) + flat3(rectOn(lay, 5, x - 2.3, x + 2.3, 0, 5.2), '#2a201c') + near;
  }

  const walls = wallsIso(lay, house, 0, H, look.wall);
  const roof = deckIso(lay, house, H, look.roof);
  roof.art = roof.art.replace('class="roof" ', '');
  a += hull(walls.d + roof.d) + walls.art;
  a += windowsIso(lay, 8.6, hidden ? [[-9, 2.8, 2.6, 3.2, true], [-5, 2.8, 2.6, 3.2, false]] : [[-9.2, 2.8, 2.4, 3.2, true]]);
  if (!hidden) a += doorIso(lay, 8.6, -5.4, 1.5, 5.6);
  return a + roof.art + cartIso(lay, hidden ? 5.6 : 9.6, hidden ? 9.6 : 9.4);
}

const spin = (x, y, turn) => { const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)]; return `${r1(x * c - y * s)} ${r1(x * s + y * c)}`; };
const spinPath = (turns, pts) => turns.map((t) => `M${pts.map(([x, y]) => spin(x, y, t)).join('L')}z`).join('');
const bar = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

// Four sails around 0,0, with a stripe of the owner's colour at the tip of each cloth. CSS spins them.
const sailsArt = (len) => {
  const turns = [12, 102, 192, 282];
  const [y, h, w] = [-len + 0.5, len * 0.72, len * 0.38];
  return hull(spinPath(turns, bar(-0.6, -len, 1.3, len)) + spinPath(turns, bar(0.7, y, w, h)), 1.3) + flat3(spinPath(turns, bar(-0.6, -len, 1.3, len)), WOOD) + flat3(spinPath(turns, bar(0.7, y, w, h)), '#fff6e0')
    + flat3(spinPath(turns, bar(0.7, y, w, h * 0.34)), TEAM)
    + `<path fill="none" stroke="#b08a5e" stroke-width=".5" d="${turns.map((t) => [0.34, 0.67].map((k) => `M${spin(0.7, y + h * k, t)}L${spin(0.7 + w, y + h * k, t)}`).join('') + `M${spin(0.7 + w / 2, y, t)}L${spin(0.7 + w / 2, y + h, t)}`).join('')}"/>`;
};

// Stone tower mill. The door faces the road; the sails are on that wall too, or on the near side when the road is behind.
function isoWindmill(face) {
  const look = LOOKS.windmill;
  const lay = layout(face);
  const { hidden, at, front, flank } = lay;
  const cy = -1.4;
  const H = 19;
  const foot = 6.8;
  const half = (z) => foot - (2.4 * z) / H;
  let a = castIso(...footprint(at, -foot, cy - foot, foot, cy + foot), 13) + trackIso(lay, 0, 1.6, cy - foot, cy + foot);
  const rows = [-11.2, -8.8, 9, 11.4].map((x) => [at(x, -5), at(x, 10)]);
  a += lines3(rows, '#8a6a38', 2.2) + cropIso(rows, '#edc65a') + footIso(...footprint(at, -foot, cy - foot, foot, cy + foot));
  const near = (u, z) => at(u, cy + half(z), z);
  const other = (u, z) => at(half(z), cy + u, z);
  const quad = (p, z0, z1) => loop3([p(-half(z0), z0), p(half(z0), z0), p(half(z1), z1), p(-half(z1), z1)]);
  const cap = [-4.6, cy - 4.6, 4.6, cy + 4.6];
  const collar = wallsIso(lay, [-5.2, cy - 5.2, 5.2, cy + 5.2], H - 1, H + 0.8, TEAM);
  const hood = wallsIso(lay, cap, H + 0.8, H + 2.6, look.cap);
  const roof = pitchIso(lay, cap, H + 2.6, 6, look.cap, look.roof);
  a += hull(quad(other, 0, H) + quad(near, 0, H) + collar.d + hood.d + roof.d) + skin(quad(other, 0, H), flank(look.wall)) + skin(quad(near, 0, H), front(look.wall));
  a += flat3(quad(other, 0, 2.2) + quad(near, 0, 2.2), 'rgba(80,60,50,.22)');
  // A few stones in the plaster.
  a += lines3([[near(-4, 5), near(-2.6, 5)], [near(2.6, 7), near(4, 7)], [near(-3.4, 12), near(-2.2, 12)], [near(2, 13.6), near(3.4, 13.6)], [other(-4, 4), other(-2.6, 4)], [other(2, 5), other(3.4, 5)], [other(-3, 13), other(-1.8, 13)], [other(1.6, 11), other(3, 11)]], 'rgba(120,95,70,.45)', 1.1);
  const pane = (p, u, z0, z1) => loop3([p(-u, z0), p(u, z0), p(u, z1), p(-u, z1)]);
  a += skin(pane(near, 1.7, 9.4, 13), front('#fff8e8'), 0.4) + flat3(pane(near, 1.2, 10, 12.6), LIT) + skin(pane(other, 1.7, 7.4, 11), flank('#fff8e8'), 0.4) + flat3(pane(other, 1.2, 8, 10.6), GLASS);
  if (!hidden) a += skin(pane(near, 2.4, 0, 6.8), front('#fff8e8')) + skin(pane(near, 1.7, 0, 6.1), front(TEAM));
  a += collar.art + hood.art + roof.art;
  const hub = [0, cy + 7, H + 3.6];
  a += line3([at(0, cy + 4.6, H + 3.6), at(...hub)], INK, 3);
  return a + uprightIso(lay, ...hub, `<g class="rotor rotor-sails">${sailsArt(15)}</g><circle r="2" fill="${look.hub}" stroke="${INK}" stroke-width="1"/>`);
}

// The windmill's upgrade: a giant and a small turbine behind a power station.
function isoMegaTurbine(face) {
  const look = LOOKS.megaturbine;
  const lay = layout(face);
  const side = turnedLayout(lay);
  const { hidden, at } = lay;
  const station = [-10, 0, 5.6, 9];
  const H = 7.6;
  const turbine = (x, y, z, size) => {
    const [fx, fy] = P3(...at(x, y));
    const [tx, ty] = P3(...at(x, y, z));
    const [b, t] = [1.7 * size, 0.9 * size];
    const pod = [[at(x, y - 2.6 * size, z), at(x, y + 1.6 * size, z)]];
    const tower = (k) => `M${r1(fx + b * k)} ${r1(fy)}L${r1(fx + b)} ${r1(fy)}L${r1(tx + t)} ${r1(ty)}L${r1(tx + t * k)} ${r1(ty)}z`;
    return `<path fill="${SHADOW}" d="M${r1(fx - b)} ${r1(fy)}l${r1(9 * size)} ${r1(4 * size)}l${r1(2 * size)} -1L${r1(fx + b)} ${r1(fy - 0.4)}z"/>`
      + hull(tower(-1), 1.4) + flat3(tower(-1), look.tower) + flat3(tower(0.15), 'rgba(50,40,50,.2)') + lines3(pod, INK, 3.6 * size) + lines3(pod, look.pod, 2.3 * size)
      + uprightIso(lay, x, y + 2 * size, z, `<g transform="scale(${size})">${rotor}<circle r="1.9" fill="${TEAM}" stroke="${INK}" stroke-width=".8"/></g>`);
  };
  let a = castIso(...footprint(at, ...station), 7) + trackIso(lay, 2, 1.5, station[1], station[3]);
  a += turbine(-3.6, -6.4, 24, 1.18) + turbine(9, -5.6, 13.5, 0.7);
  const walls = wallsIso(lay, station, 0, H, look.wall);
  const roof = deckIso(lay, station, H, look.roof);
  a += footIso(...footprint(at, ...station)) + hull(walls.d + roof.d) + walls.art + windowsIso(lay, 9, [[-7.6, 2.4, 2.6, 2.8, false], [-3.4, 2.4, 2.6, 2.8, true]]);
  if (!hidden) a += doorIso(lay, 9, 2, 1.5, 5.2);
  return a + windowsIso(side, 5.6, [[6.6, 2.4, 2.4, 2.8, false]]) + uprightIso(side, 2.6, 5.6, 3.6, bolt(0, 0)) + roof.art;
}

const MILLS = {
  waterwheel: { H: 9, r: 8.6, paddles: 8 },
  hydroplant: { H: 13.6, r: 9, paddles: 12 },
};

// A mill with its wheel in the water. `river` says which side the water is on, in the same words as `face`.
// The wheel goes by the river and the door by the road; if both are on one side, the river wins.
function isoMill(kind, face, river) {
  const { H, r, paddles } = MILLS[kind];
  const look = LOOKS[kind];
  const steel = kind === 'hydroplant';
  // Laid out with x across the river bank: the water is at the high x end, or at the low x end when it is behind.
  const alongLeft = river === 'side' || river === 'left';
  const lay = layout(alongLeft ? 'front' : 'side');
  const { at } = lay;
  const near = river === 'side' || river === 'front';
  const body = near ? [-10.8, -6.8, 1.6, 6.8] : [-2.2, -6.8, 10.4, 6.8];
  const [x0, y0, x1, y1] = body;
  const side = turnedLayout(lay);
  // The door's wall: the front (y1), the back, or one across the river bank.
  const across = alongLeft === (face === 'side' || face === 'left');
  const behind = face === 'up' || face === 'left';
  const doorWall = across && behind !== near ? 'front' : `${across ? 'x' : ''}${behind ? 'back' : 'front'}`;

  let a = castIso(...footprint(at, ...body), H * 0.8 + (steel ? 0 : 4));
  const doorX = near ? -7.4 : 6.6;
  if (doorWall === 'xfront' || doorWall === 'xback') a += trackIso({ hidden: doorWall === 'xback', at: side.at }, 2.8, 1.5, x0, x1);
  else a += trackIso({ hidden: doorWall === 'back', at }, doorX, 1.5, y0, y1);

  // The pool the wheel stands in, open to the river.
  const [w0, w1] = near ? [2.8, ISO_EDGE] : [-ISO_EDGE, x0 - 0.4];
  const pool = (m) => (near ? [at(w1, -10 + m), at(w0 + m, -10 + m), at(w0 + m, 10 - m), at(w1, 10 - m)] : [at(w0, -10 + m), at(w1 - m, -10 + m), at(w1 - m, 10 - m), at(w0, 10 - m)]);
  a += line3(pool(-0.6), '#b8ac95', 2.6) + flat3(loop3(pool(0)), 'var(--river-edge, #569ab8)') + flat3(loop3(pool(1)), 'var(--river-fill, #70b2ce)');

  // The wheel: the far rim and the width of it stand still (they are round), the near face turns.
  const [far, close] = near ? [3.8, 6.8] : [-7, -4];
  const z = r - 1.8;
  const ring = (w) => `<circle r="${r}" fill="none" stroke="${INK}" stroke-width="${w + 1}"/><circle r="${r}" fill="none" stroke="${look.rim}" stroke-width="${w}"/>`;
  const turns = Array.from({ length: paddles }, (_, i) => (i * 360) / paddles);
  const face3 = `<g class="rotor rotor-wheel"><path fill="${look.wood}" stroke="${INK}" stroke-width=".7" stroke-linejoin="round" d="${spinPath(turns, bar(-2, -r - 1.5, 4, 3))}"/>`
    + `<path stroke="${look.spoke}" stroke-width="1.4" d="${turns.slice(0, paddles / 2).map((t) => `M${spin(-r, 0, t)}L${spin(r, 0, t)}`).join('')}"/><circle r="${r1(r * 0.52)}" fill="none" stroke="${look.spoke}" stroke-width="1.2"/>${ring(1.6)}</g>`;
  const boards = [];
  for (let i = 0; i < 24; i++) {
    const [u, v] = [r * Math.cos((i * Math.PI) / 12), z + r * Math.sin((i * Math.PI) / 12)];
    if (v > 0) boards.push([at(far, u, v), at(close, u, v)]);
  }
  let wheel = uprightIso(side, 0, far, z, ring(1.2)) + lines3(boards, dim(look.boards, 0.8), 1.3) + line3([at(near ? x1 : far, 0, z), at(close + 0.8, 0, z)], INK, 2.4)
    + uprightIso(side, 0, close, z, `${face3}<circle r="2.2" fill="${TEAM}" stroke="${INK}" stroke-width="1"/>`);
  // Water in front of the wheel, over the part of it that is under the surface.
  wheel += flat3(loop3([at(close, -7.2), at(near ? w1 - 1.6 : w1 - 1, -7.2), at(near ? w1 - 1.6 : w1 - 1, 7.2), at(close, 7.2)]), 'var(--river-fill, #70b2ce)');
  if (near) wheel += line3([at(close + 0.4, -5.4, 0), at(close + 0.4, 5.4, 0)], '#fff', 0.9, 'opacity=".7"') + lines3([[at(9.6, 0), at(9.6, 4)], [at(11, -5), at(11, -2)]], '#fff', 1, 'class="pond-glint" ');

  // The building.
  const walls = wallsIso(lay, body, 0, H, look.wall);
  const roof = steel ? deckIso(lay, body, H, look.roof) : pitchIso(side, [y0, x0, y1, x1], H, 5.4, look.wall, look.roof);
  let b = footIso(...footprint(at, ...body)) + hull(walls.d + roof.d) + walls.art + flat3(rectOn(lay, y1, x0, x1, 0, 1.8) + rectOn(side, x1, y0, y1, 0, 1.8), 'rgba(60,50,50,.24)');
  if (!steel) {
    // Timber framing.
    b += lines3([[lay, x0, x1, y1], [side, y0, y1, x1]].flatMap(([s, u0, u1, v]) => [[s.at(u0, v, 3.2), s.at(u1, v, 3.2)], ...[u0 + 0.5, (u0 + u1) / 2, u1 - 0.5].map((u) => [s.at(u, v, 1.8), s.at(u, v, H)]), [s.at(u0 + 0.5, v, H - 0.4), s.at((u0 + u1) / 2, v, 3.2)]]), look.trim, 1);
  }
  const doorAt = (l, y, u) => doorIso(l, y, u, 1.5, 5.6);
  const [lo, hi] = steel ? [2.2, 8.2] : [4, 4];
  const wins = steel ? [x0 + 2.4, x0 + 6.3, x0 + 10.2].map((u, i) => [u, hi, 2.4, 3, i === 1]) : [[near ? -2 : 1, lo, 2.6, 3, true]];
  if (doorWall !== 'front') wins.push([doorX, lo, 2.6, 3, false]);
  b += windowsIso(lay, y1, wins);
  if (!near) b += windowsIso(side, x1, steel ? [[-3.6, hi, 2.4, 3, false], [1.4, hi, 2.4, 3, true]] : [[-3.4, lo, 2.6, 3, false]]);
  if (doorWall === 'front') b += doorAt(lay, y1, doorX);
  if (doorWall === 'xfront') b += doorAt(side, x1, 2.8);
  b += roof.art;
  if (steel) {
    b += uprightIso(lay, near ? -2 : 1.4, y1, 4, bolt(0, 0));
    // Power line mast on the roof.
    const m = (x0 + x1) / 2;
    b += lines3([[at(m, 0, H + 0.7), at(m, 0, H + 11)], ...[8, 5].map((h) => [at(m - 4, 0, H + h), at(m + 4, 0, H + h)])], INK, 1.9) + lines3([[at(m, 0, H + 0.7), at(m, 0, H + 11)], ...[8, 5].map((h) => [at(m - 4, 0, H + h), at(m + 4, 0, H + h)])], look.mast, 1);
  }
  b += flagIso(at(x0 + 1.8, y0 + 1.8, H + (steel ? 0.7 : 1.4)), steel ? 9 : 10);
  return near ? a + b + wheel : a + wheel + b;
}

// ---- Upgrades: Market, Grand Park and what a city upgrade adds to its buildings ----
// A striped canopy on the wall at `y`, from u0 to u1. Three merged paths, so a row of stalls stays cheap.
function canopyIso(lay, y, u0, u1, zb, zf, deep, n, colour) {
  const step = (u1 - u0) / n;
  const slope = (i, j) => loop3([lay.at(u0 + i * step, y, zb), lay.at(u0 + j * step, y, zb), lay.at(u0 + j * step, y + deep, zf), lay.at(u0 + i * step, y + deep, zf)]);
  const drop = (i) => rectOn(lay, y + deep, u0 + i * step, u0 + (i + 1) * step, zf - (i % 2 ? 0.9 : 1.4), zf);
  const pick = (odd) => Array.from({ length: n }, (_, i) => (i % 2 === odd ? i : -1)).filter((i) => i >= 0);
  return {
    d: slope(0, n) + pick(0).concat(pick(1)).map(drop).join(''),
    cream: slope(0, n) + pick(1).map(drop).join(''),
    art: flat3(pick(0).map((i) => slope(i, i + 1) + drop(i)).join(''), lay.front(colour)),
  };
}

// The shop's upgrade: a market hall with a basket on the ridge, and three stalls on a paved square, one round the corner.
function isoMarket(face) {
  const look = LOOKS.market;
  const lay = layout(face);
  const side = turnedLayout(lay);
  const { hidden, at, front } = lay;
  const [x0, x1, y0, y1] = [-10.4, 5, -10.4, 0.4];
  const [H, R] = [9.6, 5.2];
  const mid = (x0 + x1) / 2;
  const box = [x0, y0, x1, y1];
  const walls = wallsIso(lay, box, 0, H, look.wall);
  const roof = pitchIso(side, [y0, x0, y1, x1], H, R, look.wall, look.roof);
  const e = 11.9;
  let a = flat3(loop3([at(-e, -e), at(e, -e), at(e, e), at(-e, e)]), '#e6d8b8') + castIso(...footprint(at, ...box), 8, false);
  a += trackIso(lay, mid, 1.7, y0, y1, '#f3e9d0') + footIso(...footprint(at, ...box)) + hull(walls.d + roof.d) + walls.art;
  a += flat3(rectOn(lay, y1, x0, x1, 0, 1.3) + rectOn(side, x1, y0, y1, 0, 1.3), 'rgba(50,40,40,.2)');
  a += windowsIso(side, x1, [[-7.4, 3.6, 2.8, 4, true], [-2.8, 3.6, 2.8, 4, false]])
    + windowsIso(lay, y1, [[mid - 5.2, 4.4, 3, 3.6, true], [mid, 4.4, 3, 3.6, hidden], [mid + 5.2, 4.4, 3, 3.6, true]].filter((_, i) => hidden || i !== 1));
  if (!hidden) a += doorIso(lay, y1, mid, 1.8, 7);
  a += roof.art;
  // A giant basket of apples on the ridge, as the shop has a giant bag.
  const ridge = (y0 + y1) / 2;
  a += flagIso(at(x0, ridge, H + R), 7) + signIso(lay, mid + 2, ridge, H + R - 0.6, BASKET);

  // The stalls: counters, goods and canopies are merged over all three.
  const stalls = [[lay, x0 - 0.4, -4.9, 5.6, '#ee7f9b'], [lay, -0.5, 5.4, 5.6, TEAM], [side, -8.6, -1.6, 7.2, '#f0a63c']];
  const tables = stalls.map(([l, u0, u1, v]) => wallsIso(l, [u0 + 0.6, v + 1.6, u1 - 0.6, v + 3.6], 0, 2.2, '#c99a5f'));
  const tops = stalls.map(([l, u0, u1, v]) => [[0.6, 1.6], [0.6, 3.6]].map(([m, d]) => [l.at(u0 + m, v + d, 2.2), l.at(u1 - m, v + d, 2.2)])).map(([p, q]) => loop3([...p, q[1], q[0]])).join('');
  const goods = (k, dz = 0) => stalls.map(([l, u0, u1, v]) => l.at(u0 + 1.4 + ((u1 - u0 - 2.8) * k) / 3, v + 2.7, 2.9 + dz));
  const posts = stalls.flatMap(([l, u0, u1, v]) => [u0 + 0.3, u1 - 0.3].map((u) => [l.at(u, v + 4, 0), l.at(u, v + 4, 5)]));
  const tents = stalls.map(([l, u0, u1, v, colour]) => canopyIso(l, v, u0, u1, 7, 5.2, 4.6, 5, colour));
  a += flat3(stalls.map(([l, u0, u1, v]) => loop3([l.at(u0 + 1, v + 1), l.at(u1 + 1, v + 1), l.at(u1 + 1, v + 5), l.at(u0 + 1, v + 5)])).join(''), SHADOW)
    + hull(tables.map((t) => t.d).join('') + tops, 1.1) + tables.map((t) => t.art).join('') + flat3(tops, '#f3e2bd')
    + dots3([...goods(0), ...goods(3)], '#e5533d', 1.7) + dots3(goods(1), '#f5b335', 1.7) + dots3(goods(2), '#6fb04a', 1.9)
    + lines3(posts, INK, 1.4) + lines3(posts, '#fff6e2', 0.6)
    + hull(tents.map((t) => t.d).join(''), 1.3) + flat3(tents.map((t) => t.cream).join(''), '#fffaf0') + tents.map((t) => t.art).join('');
  // A tub of flowers on the corner between the stalls.
  const tub = at(8.6, 8.6, 1.4);
  return a + dots3([at(8.6, 8.6, 0.5)], INK, 4.4) + dots3([at(8.6, 8.6, 0.5)], '#a4623f', 3.2) + dots3([tub], 'var(--leaf-mid, #539547)', 3.6)
    + dots3([[tub[0] - 0.9, tub[1] + 0.3, tub[2] + 0.5], [tub[0] + 0.9, tub[1] - 0.3, tub[2] + 0.7], [tub[0], tub[1], tub[2] - 0.5]], 'var(--petal-color, #f4a4b4)', 1.2, 'class="blooms" ') + dots3([[tub[0], tub[1], tub[2] + 0.8]], '#f7fbff', 2.4, 'class="snow-cap" ');
}
const BASKET = `<path fill="none" stroke="${INK}" stroke-width="2.6" d="M-3.6-4C-3.6-10.4 3.6-10.4 3.6-4"/><path fill="none" stroke="#c28b5a" stroke-width="1.2" d="M-3.6-4C-3.6-10.4 3.6-10.4 3.6-4"/><path stroke="${INK}" stroke-width="4.4" stroke-linecap="round" d="M-2.4-5h.01M2.4-5h.01M0-5.8h.01"/><path stroke="#e5533d" stroke-width="3" stroke-linecap="round" d="M-2.4-5h.01M2.4-5h.01"/><path stroke="#8cc04f" stroke-width="3" stroke-linecap="round" d="M0-5.8h.01"/><path fill="#d9a05f" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="M-5-4.4H5L3.8.4H-3.8z"/><path fill="none" stroke="#9a6a3a" stroke-width=".6" d="M-4.4-2.2H4.4M-2-4.2-1.6.2M2-4.2 1.6.2"/>`;

// Grand Park, the park's upgrade: paths from all four sides meet at a fountain, so it needs no facing.
// The ground is drawn once on a 100 by 100 tile seen from above, like the roads, and laid on the diamond in 2.5D.
const grandGround = () => {
  const paths = 'M50 4V96M4 50H96';
  const beds = [0, 1, 2, 3].map((q) => { const p = (d, r) => { const t = ((q * 90 + d) * Math.PI) / 180; return `${f(50 + r * Math.cos(t))} ${f(50 + r * Math.sin(t))}`; }; return `M${p(20, 32)}A32 32 0 0 1 ${p(70, 32)}`; }).join('');
  return `<rect x="5" y="5" width="90" height="90" rx="20" fill="var(--park-grass, #bfe39c)"/>
    <rect x="8" y="8" width="84" height="84" rx="17" fill="none" stroke="var(--city)" stroke-width="2.6" stroke-opacity=".5" stroke-dasharray="8 6"/>
    <path fill="none" stroke="#c9b88f" stroke-width="14" d="${paths}"/><circle cx="50" cy="50" r="25" fill="#c9b88f"/>
    <path fill="none" stroke="#f0e6ca" stroke-width="11" d="${paths}"/><circle cx="50" cy="50" r="23.5" fill="#f0e6ca"/>
    <path fill="none" stroke="var(--leaf-dark, #3b763b)" stroke-width="7.5" stroke-linecap="round" d="${beds}"/>
    <path class="blooms" fill="none" stroke="var(--petal-color, #f4a4b4)" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 9" d="${beds}"/>
    <path class="blooms" fill="none" stroke="#ffe066" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 9" stroke-dashoffset="-4.5" d="${beds}"/>
    <path class="snow-cap" fill="none" stroke="#f7fbff" stroke-width="4.5" stroke-linecap="round" d="${beds}"/>`;
};

// The fountain, with the middle of its basin on the ground at (x, y). The water stops in winter and snow lies on the bowls.
const fountain = (x, y) => `<g transform="translate(${x} ${y})">
    <ellipse cx="1.8" cy="1.6" rx="8.4" ry="4" fill="${SHADOW}"/>
    <path fill="#d8d0bf" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" d="M-7.4-1.8V.4C-7.4 5.4 7.4 5.4 7.4.4V-1.8z"/>
    <ellipse cy="-1.8" rx="7.4" ry="3.5" fill="#f3ecdc" stroke="${INK}" stroke-width="1.2"/>
    <ellipse cy="-1.7" rx="6" ry="2.6" fill="var(--pond-edge, #569ab8)"/><ellipse cy="-1.3" rx="4.9" ry="1.9" fill="var(--pond-fill, #8ad5ed)"/>
    <path class="pond-glint" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" d="M-4.6-1.4q1.4.9 2.8 1M4.4-1.7q-.8.9-2 1.2"/>
    <path fill="#e6decd" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="M-1.3-1.2-.8-6h1.6l.5 4.8zM-4-7.8C-3.4-4.8 3.4-4.8 4-7.8z"/>
    <ellipse cy="-7.8" rx="4" ry="1.4" fill="var(--pond-fill, #8ad5ed)" stroke="${INK}" stroke-width="1"/>
    <path class="snow-cap" fill="#f7fbff" d="M-3.9-8C-2.6-10.6 2.6-10.6 3.9-8 2-7-2-7-3.9-8zM-7-2.2C-5-5.6 5-5.6 7-2.2 5-3.8-5-3.8-7-2.2z"/>
    <g class="blooms" fill="none" stroke-linecap="round"><path stroke="var(--pond-edge, #569ab8)" stroke-width="2.2" d="M0-8.2V-13M0-13C-1.6-15.2-4.4-13-5.6-2.6M0-13C1.6-15.2 4.4-13 5.6-2.6"/><path stroke="#f2fbff" stroke-width="1.2" d="M0-8.2V-13M0-13C-1.6-15.2-4.4-13-5.6-2.6M0-13C1.6-15.2 4.4-13 5.6-2.6"/></g>
  </g>`;

// Trees and lamps with their foot at (x, y), in the park's own style, for both views.
const parkTree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy=".4" rx="5.5" ry="2" fill="${SHADOW}"/><rect x="-1.5" y="-8" width="3" height="8.2" rx=".9" fill="#7a5436" stroke="${INK}" stroke-width="1.1"/><path fill="var(--leaf-dark, #3a8745)" stroke="${INK}" stroke-width="1.5" d="M-5.4-7.3a4.6 4.6 0 0 1-.8-8.2 6.3 6.3 0 0 1 11.8-1 4.9 4.9 0 0 1 .4 9.2c-3 1.8-8.4 1.8-11.4 0z"/><path fill="var(--leaf-mid, #52a858)" d="M-5.8-11.4a5.2 5.2 0 0 1 10-3.4c2 3.6-1 6-3.6 5.2-2.4 1.6-5.4 1.2-6.4-1.8z"/><circle cx="-2.2" cy="-15" r="2.2" fill="var(--leaf-light, #7bc670)"/><path class="snow-cap" fill="#f7fbff" d="M-6-14.2c1.2-4 4.4-6 7.2-5.6 2.4.4 4.2 2.4 4.8 5-1.9-1.2-3.6-.7-5.5-.3-2.2.4-4.2-.2-6.5.9z"/></g>`;
const parkPine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="1.5" cy=".4" rx="4.6" ry="1.7" fill="${SHADOW}"/><rect x="-1.3" y="-5" width="2.6" height="5.2" rx=".7" fill="#7a5436" stroke="${INK}" stroke-width="1.1"/><path fill="var(--pine-dark, #2f7d49)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" d="M0-17.5 5.5-4.5h-11z"/><path fill="var(--pine-mid, #459d5c)" d="M0-17 3.6-8.5h-7.8z"/><path class="snow-cap" fill="#f7fbff" d="M0-17.5 2.9-11.2c-1.2.5-2-.2-2.9.1-.9.4-1.7.5-2.8-.1z"/></g>`;
const parkLamps = (spots) => `<path stroke="${INK}" stroke-width="1.2" stroke-linecap="round" d="${spots.map(([x, y]) => `M${x} ${y}v-7`).join('')}"/><path stroke="${INK}" stroke-width="3.6" stroke-linecap="round" d="${spots.map(([x, y]) => `M${x} ${y - 8}h.01`).join('')}"/><path stroke="${LIT}" stroke-width="2.4" stroke-linecap="round" d="${spots.map(([x, y]) => `M${x} ${y - 8}h.01`).join('')}"/>`;

const grandParkIso = () => ({
  ground: `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">${laid(grandGround())}</svg>`,
  sprite: `<svg class="iso-sprite iso-building" viewBox="0 0 40 40" aria-hidden="true">${parkPine(20, 26.2, 0.9)}${parkTree(3.6, 33.6, 0.92)}${parkTree(36.4, 33.6, 0.92)}${fountain(20, 34)}${parkLamps([[9, 39.6], [31, 39.6]])}</svg>`,
});

// The flower hedge of Garden Homes, along the fence line. `rails` are the runs that plotIso leaves open at the path.
const flowerHedge = (run) => lines3(run(0.7), INK, 3.6) + lines3(run(0.8), 'var(--leaf-dark, #3b763b)', 2.8) + lines3(run(1.6), 'var(--leaf-mid, #539547)', 1.7)
  + lines3(run(1.9), '#f7fbff', 1.5, 'class="snow-cap" ')
  + lines3(run(1.7), 'var(--petal-color, #f4a4b4)', 1.7, 'class="blooms" stroke-dasharray=".01 3.6" ') + lines3(run(0.9), '#fff3b8', 1.4, 'class="blooms" stroke-dasharray=".01 3.6" stroke-dashoffset="-1.8" ');

// Rooftop Homes: a lawn with a flower border and a small house on the roof.
function rooftopIso(lay, p, H) {
  const side = turnedLayout(lay);
  const { at } = lay;
  const z = H + 0.8;
  const m = p - 0.7;
  const box = [-5, -5.6, 2.6, 0];
  const [h, r] = [4.6, 3];
  const walls = wallsIso(lay, box, z, z + h, '#fdf0d2');
  const roof = pitchIso(side, [box[1], box[0], box[3], box[2]], z + h, r, '#fdf0d2', '#c9704f', { o: 0.7, trim: '#fff6e2', seams: false });
  const lawn = loop3([at(-m, -m, z), at(m, -m, z), at(m, m, z), at(-m, m, z)]);
  const edge = (up) => [[at(-m + 0.4, m - 0.6, z + up), at(m - 0.6, m - 0.6, z + up), at(m - 0.6, -m + 0.4, z + up)]];
  return flat3(lawn, 'var(--leaf-light, #82ba5f)') + flat3(lawn, '#f7fbff', 'class="snow-cap" ')
    + hull(walls.d + roof.d, 1.2) + walls.art + windowsIso(lay, 0, [[-2.8, z + 1.3, 2, 2, true]]) + skin(rectOn(lay, 0, -0.6, 1.4, z, z + 3.4), lay.front(TEAM), 0.5) + roof.art
    + lines3(edge(0.6), 'var(--leaf-dark, #3b763b)', 2.6) + lines3(edge(1.2), 'var(--leaf-mid, #539547)', 1.5)
    + lines3(edge(1.4), '#f7fbff', 1.4, 'class="snow-cap" ') + lines3(edge(1.3), 'var(--petal-color, #f4a4b4)', 1.5, 'class="blooms" stroke-dasharray=".01 3" ')
    + flagIso(at(box[0], (box[1] + box[3]) / 2, z + h + r), 6, 0.9);
}

// Busy Shops: a pink striped awning round the corner too.
function busyIso(lay, p) {
  const side = turnedLayout(lay);
  const c = canopyIso(side, p, -p + 0.4, p - 0.4, 6.4, 4.4, 2.8, 7, BUSY);
  return hull(c.d, 1.2) + flat3(c.cream, side.front('#fffaf0')) + c.art;
}

const ISO_CUSTOM = {
  bandstand: isoBandstand, lumbermill: isoLumberMill,
  market: isoMarket,
  farm: isoFarm, greenhouse: isoGreenhouse, mine: isoMine, deepmine: isoDeepMine, windmill: isoWindmill, megaturbine: isoMegaTurbine,
  waterwheel: (face, river) => isoMill('waterwheel', face, river), hydroplant: (face, river) => isoMill('hydroplant', face, river),
};

const isoCache = new Map();
function isoBuildingArt(key, face, river, coat, extra) {
  const id = `${key}|${face}|${river}|${coat}|${extra}`;
  let art = isoCache.get(id);
  if (art === undefined) {
    art = (ISO_CUSTOM[key] ? ISO_CUSTOM[key](face, river) : isoBuilding(extra ? { ...TOWN[key], [extra]: true } : TOWN[key], key.startsWith('house') ? houseLook(coat) : LOOKS[key], face)).replace(ROOF, (roof, d) => `${roof}<path fill="url(#roof-wash)" d="${d}"/>`);
    isoCache.set(id, art);
  }
  return art;
}

const houseKind = (people) => (people <= 2 ? 0 : people <= 4 ? 1 : people <= 6 ? 2 : 3);

// Which city upgrade shows on a building of this type, from the owner's upgrades. '' for none.
const EXTRAS = { house: ['gardens'], shop: ['busy'], factory: ['clean', 'shifts'], apartment: ['rooftop'] };
export const extraOf = (type, owned = []) => EXTRAS[type]?.find((id) => owned.includes(id)) ?? '';

// Returns { ground, sprite } for isometric tiles so ground lies flush on the diamond
// and buildings/trees stand upright above the footprint.
export function isoPicture(type, links = [false, true, false, true], people = 4, face = 'front', river = 'side', coat = 0, extra = '') {
  if (type === 'road') return { ground: roadIso(links), sprite: '' };
  if (type === 'park') return { ground: parkGroundIso(), sprite: parkTreesIso() };
  if (type === 'grandpark') return grandParkIso();
  const key = type === 'house' ? `house${houseKind(people)}` : type;
  if (TOWN[key] || ISO_CUSTOM[key]) return { ground: '', sprite: `<svg class="iso-sprite iso-building" viewBox="0 0 40 40" aria-hidden="true">${isoBuildingArt(key, face, river, coat, extra)}</svg>` };
  return { ground: '', sprite: `<svg class="iso-sprite" viewBox="0 0 40 40" aria-hidden="true">${buildingArt(type)}</svg>` }; // Tool icons.
}

// A small corner badge for a resource tile: a wheat ear, a coal lump or an iron bar. The shapes differ, not only the colors.
const BADGES = {
  crops: '<path fill="none" stroke="#7a5a12" stroke-width="2" stroke-linecap="round" d="M12 20V8"/><path fill="#e0b030" stroke="#7a5a12" stroke-width="1" d="M12 3c3 2 3 5 0 7-3-2-3-5 0-7zM12 9c3 1 4 4 1 6-3-1-4-4-1-6zM12 9c-3 1-4 4-1 6 3-1 4-4 1-6z"/>',
  coal: '<path fill="#2f3033" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" d="M6 17l2-8 5-4 5 5-1 7z"/><path fill="#6c6e74" d="M10 9l3-2 2 3z"/>',
  iron: '<path fill="#b4592c" stroke="#fff" stroke-width="1.5" stroke-linejoin="round" d="M4 16l3-7h13l-3 7z"/><path fill="#e49a6a" d="M8 10h10l-.8 2H7.2z"/>',
};

export function resourceBadge(kind) {
  return BADGES[kind] ? `<svg class="res-badge" viewBox="0 0 24 24" aria-hidden="true">${BADGES[kind]}</svg>` : '';
}

// Small one-colour signs for the numbers in the HUD. The stylesheet colours them by name.
const SIGNS = {
  money: '<circle cx="8" cy="8" r="7"/><path d="M10.4 5.4C9 4.200 5.900 4.500 5.900 6.300c0 2.200 4.400 1.200 4.400 3.400 0 1.900-3.200 2.100-4.700.8M8 3.300v9.400" fill="none" stroke="#fffdf6" stroke-width="1.4" stroke-linecap="round"/>',
  people: '<circle cx="8" cy="4.600" r="3.300"/><path d="M1.800 15c0-4 2.600-6 6.200-6s6.200 2 6.200 6z"/>',
  jobs: '<path d="M5.200 4V2.600C5.200 1.700 5.800 1 6.700 1h2.600c.9 0 1.500.7 1.500 1.600V4H14c.6 0 1 .4 1 1v3.200H1V5c0-.6.4-1 1-1zm1.500 0h2.600V2.500H6.700zM1 9.500h5.500V11h3V9.500H15V13c0 .6-.4 1-1 1H2c-.6 0-1-.4-1-1z"/>',
  points: '<path d="m8 .9 2.200 4.600 5 .7-3.600 3.500.9 5L8 12.300l-4.500 2.400.9-5L.8 6.200l5-.7z"/>',
  homes: '<path d="M8 1 .7 7.600h2V15H6.500v-4.500h3V15h3.800V7.600h2z"/>',
  shops: '<path d="M2.200 1.500h11.600L15.500 6c0 1.200-1 2-2 2s-1.800-.8-1.800-.8S11 8 9.900 8 8 7.200 8 7.200 7.200 8 6.100 8s-1.800-.8-1.800-.8S3.500 8 2.500 8s-2-.8-2-2zM2 9.300h12V15H9.800v-4H6.400v4H2z"/>',
  factories: '<path d="M11.300 1H14l.8 14H1V8l4-2.500V8l4-2.500V8l2-1.200z"/>',
};

export function sign(name) {
  return `<svg class="sign sign-${name}" viewBox="0 0 16 16" aria-hidden="true">${SIGNS[name]}</svg>`;
}
