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

function houseCottage(look = LOOKS.house[0]) {
  return `${blk({ x: 8, w: 17, top: 23, bot: 33.5, look, roof: 'pitch', h: 7 })}
    ${chimney(19, 12, 3.2, 5.6)}${puff(20.6, 9.6)}
    ${door(11, 26.4, 4.6, 7.1, TEAM)}${win(18.6, 26.2, 4.4, 4.2, true)}${sideWin(25, 1.6, 4.8, 27, 3.4)}
    ${bush(6.4, 32, 2.3)}`;
}

function houseFamily(look = LOOKS.house[0]) {
  return `${blk({ x: 6, w: 21, top: 21, bot: 34, look, roof: 'pitch', h: 8 })}
    ${chimney(20.5, 9.4, 3.4, 6.4)}${puff(22.2, 7)}
    ${win(8.6, 24.4, 4.6, 4.6)}${door(14.6, 26.2, 4.8, 7.8, TEAM)}${win(21, 24.4, 4.6, 4.6, true)}${sideWin(27, 1.6, 4.8, 25, 4.4)}
    ${bush(35.6, 33.2, 2.2, 'var(--leaf-dark, #3b763b)')}`;
}

function houseTownhouse(look = LOOKS.house[0]) {
  return `${blk({ x: 8, w: 19, top: 15, bot: 34.5, look, roof: 'pitch', h: 6.5 })}
    ${chimney(22, 4.8, 3.2, 6.4)}${puff(23.6, 2.6)}
    ${win(10.2, 18.6, 4.2, 4.6, true)}${win(15.4, 18.6, 4.2, 4.6)}${win(20.6, 18.6, 4.2, 4.6)}
    ${win(10.2, 27, 4.2, 4.6)}${door(15.4, 26.6, 4.6, 7.9, TEAM)}${win(20.8, 27, 4.2, 4.6, true)}
    ${sideWin(27, 1.6, 4.8, 19.6, 4.4)}${sideWin(27, 1.6, 4.8, 28, 4)}
    ${rc(14.4, 25.2, 6.6, 1.5, '#f1ece0', 0.9)}${lamp(4.6, 27.4)}`;
}

function houseVilla(look = LOOKS.house[0]) {
  return `${blk({ x: 4, w: 26, top: 17, bot: 35, look, roof: 'pitch', h: 8 })}
    ${rc(13.4, 9.6, 6.4, 5, look.wall, 1.1)}${win(14.9, 10.6, 3.4, 3.2, true)}${poly([[12.4, 9.8], [16.6, 6], [20.8, 9.8]], 'var(--city)', 1.2)}
    ${chimney(25, 5.8, 3.2, 6.4)}${puff(26.6, 3.6)}
    ${win(6.6, 20.4, 4.4, 4.4)}${win(14.6, 20.4, 4.4, 4.4, true)}${win(22.6, 20.4, 4.4, 4.4)}
    ${win(6.6, 28.4, 4.4, 4.6)}${win(22.6, 28.4, 4.4, 4.6)}${door(14.2, 27.4, 5, 7.6, TEAM)}
    ${rc(12.8, 26.4, 7.8, 1.7, '#f1ece0', 0.9)}${rc(13.2, 28, 1.1, 7, '#fbf8ef', 0.7)}${rc(19.1, 28, 1.1, 7, '#fbf8ef', 0.7)}
    ${sideWin(30, 1.6, 4.8, 21, 4.4)}${sideWin(30, 1.6, 4.8, 29, 4.2)}
    ${bush(3.6, 34, 2.4)}${bush(37.4, 33, 2.2, 'var(--leaf-dark, #3b763b)')}`;
}

function apartment() {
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
    // rooftop water tank on legs
    `<path stroke="${INK}" stroke-width="1" d="M19.6 3.3V6M25.6 3.3V6M22.4 3V5.8"/>`,
    rc(19, -1.6, 7.2, 5, '#c28b5a', 1.1), `<ellipse cx="22.6" cy="-1.6" rx="3.6" ry="1.2" fill="#d9a674" stroke="${INK}" stroke-width="1"/>`,
    '<path stroke="#6b4426" stroke-opacity=".6" stroke-width=".6" d="M19 .1h7.2M19 1.8h7.2"/>',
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

const PICTURES = {
  house: () => houseFamily(),
  apartment,
  shop,
  factory,
  park,
  school,
  library,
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
  levelup: levelUpIcon,
  clear: clearIcon,
};

export function waterPicture(index = 0) {
  const shift = (index * 7) % 10;
  const bend = (index % 2 === 0) ? 1.8 : -1.8;
  const edge = (x) => `M${x} 0C${x + bend} 13 ${x - bend} 27 ${x} 40`;
  const back = (x) => `C${x - bend} 27 ${x + bend} 13 ${x} 0Z`;
  // Flat terrain has no outline: sandy banks and the river blend into the grass.
  return `<svg viewBox="0 0 40 40" aria-hidden="true" class="water-svg">
    <rect width="40" height="40" fill="var(--river-bank, #87a368)"/>
    <path fill="none" stroke="#d6c59f" stroke-width="10" stroke-linecap="round" d="${edge(5)} ${edge(35)}"/>
    <path fill="none" stroke="#d6c59f" stroke-width="13" stroke-linecap="round" opacity=".35" d="${edge(5)} ${edge(35)}"/>
    <path fill="none" stroke="#d6c59f" stroke-width="17" stroke-linecap="round" opacity=".14" d="${edge(5)} ${edge(35)}"/>
    <path fill="var(--river-edge, #5d90ae)" d="${edge(5)}H35${back(35)}"/>
    <path fill="var(--river-fill, #6fa3c2)" d="${edge(8)}H32${back(32)}"/>
    <circle cx="${2.6 + (bend > 0 ? .5 : 0)}" cy="${8 + shift}" r="1.1" fill="#b9ab8a"/>
    <circle cx="${1.4}" cy="${11 + shift}" r=".7" fill="#e6d9b8"/>
    <circle cx="${37.4 - (bend > 0 ? .5 : 0)}" cy="${22 - shift / 2}" r="1.2" fill="#b0a283"/>
    <circle cx="${38.6}" cy="${28 - shift / 2}" r=".7" fill="#e6d9b8"/>
    <path fill="none" stroke="#fff" stroke-width=".8" stroke-linecap="round" stroke-dasharray="2.4 3.2" opacity=".3" d="M16 0c.6 10-.8 20 .2 40M25 0c-.8 12 .6 24-.2 40"/>
    <path class="pond-glint" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="3 2.4"
      d="M12 ${10 + shift}c2-1.2 4-1.2 6 0M22 ${24 - shift / 2}c2-1.2 4-1.2 6 0"/>
    <path class="pond-glint pond-glint-b" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" stroke-dasharray="2 2"
      d="M15 ${30 - shift / 2}c1.5-.8 3-.8 4.5 0"/>
  </svg>`;
}

function bridgeDeckShapes(links = [false, true, false, true]) {
  const arms = ROAD_ARMS.filter((_, side) => links[side]).join('') || 'M20 20h.01';
  const across = links[1] || links[3];
  return `${across ? '<ellipse cx="20" cy="36.2" rx="13.5" ry="3.2" fill="#1e3c4c" opacity=".32"/>' : ''}
    <path fill="none" stroke="${INK}" stroke-width="31.6" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#cfc8b8" stroke-width="27.5" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#b9b2a0" stroke-width="24" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#5f646b" stroke-width="20" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#6a6f76" stroke-width="17" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#847a68" stroke-width="16" stroke-linecap="butt" stroke-dasharray="1.4 3.6" opacity=".52" d="${arms}"/>
    <path fill="none" stroke="#ebe1c6" stroke-width="1.9" stroke-linecap="round" stroke-dasharray="3 4" d="${arms}"/>
    ${across ? `<path fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".5" d="M10 2.2q2-1 4 0t4 0M23 1.4q2-1 4 0t4 0M9 38.4q2-1 4 0t4 0M22 37.6q2-1 4 0t4 0"/>
      <path fill="none" stroke="${INK}" stroke-width="2.7" d="M0 6.9H40M0 33.1H40"/>
      <path fill="none" stroke="#e5d9be" stroke-width="1.3" d="M0 6.9H40M0 33.1H40"/>
      <path fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="1.8 6.2" stroke-dashoffset="-1" d="M0 6.9H40M0 33.1H40"/>
      <path fill="none" stroke="#cdbf9f" stroke-width="2.4" stroke-dasharray="1.8 6.2" stroke-dashoffset="-1" d="M0 6.9H40M0 33.1H40"/>` : ''}
    ${across ? `<rect x="17.8" y="4.2" width="4.4" height="3.2" rx=".6" fill="#e5d9be" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="17.8" y="32.6" width="4.4" height="3.2" rx=".6" fill="#e5d9be" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="4" y="4.6" width="3.4" height="2.8" rx=".5" fill="#d8ccb0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="32.6" y="4.6" width="3.4" height="2.8" rx=".5" fill="#d8ccb0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="4" y="32.6" width="3.4" height="2.8" rx=".5" fill="#d8ccb0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="32.6" y="32.6" width="3.4" height="2.8" rx=".5" fill="#d8ccb0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>` : ''}`;
}

export function bridgeDeck(links = [false, true, false, true]) {
  return `<svg viewBox="0 0 40 40" aria-hidden="true" class="bridge-deck">
    ${bridgeDeckShapes(links)}
  </svg>`;
}

export function bridgePicture(links = [false, true, false, true]) {
  return `<svg viewBox="0 0 40 40" aria-hidden="true">
    <rect width="40" height="40" fill="var(--river-bank, #87a368)"/>
    <path fill="none" stroke="#d6c59f" stroke-width="10" d="M5 0v40M35 0v40"/>
    <rect x="5" width="30" height="40" fill="var(--river-edge, #5d90ae)"/>
    <rect x="8" width="24" height="40" fill="var(--river-fill, #6fa3c2)"/>
    ${bridgeDeckShapes(links)}
  </svg>`;
}

// Crosswalk lines across each arm (up, right, down, left), a little way out of the junction.
const ZEBRA = ['M12 7.4H28', 'M32.6 12V28', 'M12 32.6H28', 'M7.4 12V28'];
const ROAD_ARMS = ['M20 20V0', 'M20 20H40', 'M20 20V40', 'M20 20H0'];

// links: which sides (up, right, down, left) touch another road.
function road(links) {
  const arms = ROAD_ARMS.filter((_, side) => links[side]).join('') || 'M20 20h.01';
  const count = links.filter(Boolean).length;
  // Crosswalk stripes sit on each arm of a junction.
  const zebra = count >= 3
    ? ZEBRA.filter((_, side) => links[side]).map((d) => `<path fill="none" stroke="#f3efe6" stroke-width="2.6" stroke-dasharray="1.5 1.3" opacity=".85" d="${d}"/>`).join('')
    : '';
  return `
    <path fill="none" stroke="#9a937f" stroke-width="30.5" stroke-linecap="round" stroke-linejoin="round" opacity=".3" d="${arms}"/>
    <path fill="none" stroke="#cfc8b8" stroke-width="29" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#b9b2a0" stroke-width="23.6" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#5f646b" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#6c7178" stroke-width="15" stroke-linecap="butt" stroke-dasharray="1.5 4.2" opacity=".35" d="${arms}"/>
    ${zebra}
    <path fill="none" stroke="#e9e1c8" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 4" d="${arms}"/>`;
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
const TALL = new Set(['house', 'apartment', 'shop', 'factory', 'school', 'library', 'clinic', 'bank', 'windmill']);
const tall = (shapes) => `<g transform="translate(0 -10.8) scale(1 1.3)">${shapes}</g>`;

export function housePicture(people = 4, coat = 0) {
  const kind = people <= 2 ? 0 : people <= 4 ? 1 : people <= 6 ? 2 : 3;
  return cached(`house${kind}-${coat}`, () => [houseCottage, houseFamily, houseTownhouse, houseVilla][kind](LOOKS.house[coat]));
}

const buildingArt = (type) => cached(type, PICTURES[type]);

// A building on a flat map tile: taller than its cell, drawn over the rows behind it.
export function tilePicture(type, links, people = 4, face = 'front', river = undefined, coat = 0) {
  if (!TALL.has(type)) return picture(type, links, people, face);
  const shapes = type === 'house' ? housePicture(people, coat) : buildingArt(type);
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

export function picture(type, links = [false, true, false, true], people = 4, face = 'front') {
  let shapes;
  if (type === 'road') shapes = road(links);
  else if (type === 'house') shapes = turned(type, housePicture(people), face);
  else shapes = turned(type, buildingArt(type), face);
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${shapes}</svg>`;
}

// Patches in the ground, as [x, y] spots on a 100 by 100 tile seen from above.
// Crops are rows of plants, coal is round and dark, iron is pointed and rusty with a shine.
const PATCH_SPOTS = [[22, 30], [50, 22], [76, 32], [34, 56], [64, 54], [22, 78], [50, 80], [79, 76]];

const PATCHES = {
  crops: {
    soil: '#d8b562',
    draw: (x, y) => `
      <path stroke="#5f8f34" stroke-width="1.6" stroke-linecap="round" d="M${x} ${y + 4}v-8"/>
      <ellipse cx="${x}" cy="${y - 5}" rx="2.2" ry="3.6" fill="#f2cc4d" stroke="${INK}" stroke-width="1.6"/>
      <path fill="none" stroke="#6fa53d" stroke-width="1.5" stroke-linecap="round" d="M${x - 3.5} ${y}l3.5 3 3.5-3"/>`,
  },
  coal: {
    soil: '#8d8a80',
    draw: (x, y) => `
      <circle cx="${x}" cy="${y}" r="4.6" fill="#2f3136" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="${x + 4.5}" cy="${y + 1.5}" r="3.2" fill="#43464d" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="${x - 1.5}" cy="${y - 1.6}" r="1.2" fill="#8f949e"/>`,
  },
  iron: {
    soil: '#c9ab8c',
    draw: (x, y) => `
      <path fill="#b4592c" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" d="M${x - 6} ${y + 4}l3-8 4-2 5 10z"/>
      <path fill="#8a3f1d" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round" d="M${x + 1} ${y - 6}l5 10h-5z"/>
      <path fill="#fff" d="M${x - 2} ${y - 4}l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z"/>`,
  },
};

const FENCE_RAIL = 'fill="none" stroke="#7a5a34" stroke-width="2.4" stroke-linejoin="round"';
const FENCE_POSTS = (c) => `<${c} fill="none" stroke="${INK}" stroke-width="7.4" stroke-dasharray="4 16"/><${c} fill="none" stroke="#b88c5c" stroke-width="4.4" stroke-dasharray="4 16"/>`;
const cropFence = () => `<rect x="9" y="9" width="82" height="82" rx="8" ${FENCE_RAIL}/>${FENCE_POSTS('rect x="9" y="9" width="82" height="82" rx="8"')}`;

export function land(kind) {
  const { soil, draw } = PATCHES[kind];
  const spots = PATCH_SPOTS.map(([x, y]) => draw(x, y)).join('');
  const fence = kind === 'crops' ? cropFence() : '';
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="meadow-deco">
    <rect x="4" y="4" width="92" height="92" rx="16" fill="${soil}"/>${fence}${spots}</svg>`;
}

// The same patch laid on the diamond. The things in it stay upright.
export function landIso(kind) {
  const { soil, draw } = PATCHES[kind];
  const spots = PATCH_SPOTS
    .map(([x, y]) => [50 + (x - y) / 2, (x + y) / 4])
    .sort((a, b) => a[1] - b[1])
    .map(([x, y]) => draw(x, y)).join('');
  return `<svg viewBox="0 0 100 50" aria-hidden="true" class="meadow-deco">
    <polygon points="50,3 94,25 50,47 6,25" fill="${soil}" stroke="${soil}" stroke-width="3" stroke-linejoin="round"/>${kind === 'crops' ? `<polygon points="50,8 88,25 50,42 12,25" ${FENCE_RAIL}/><polygon points="50,8 88,25 50,42 12,25" fill="none" stroke="#b88c5c" stroke-width="3" stroke-dasharray="2.5 9"/>` : ''}${spots}</svg>`;
}

// Brown rocky peaks with a lit face, a shaded face and a snow cap, plus a few pines at the foot.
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
  const snowY = top + h * .36;
  const sx = (t) => w / 2 * t; // how far in from the apex the slope is at fraction t of the height
  // the ridge between the lit and shaded face wanders down the middle
  const ridge = [[cx + lean, top + h * .3], [cx - lean * .5, top + h * .52], [cx + lean * 1.4, top + h * .74], [cx + lean * .4, BASE]];
  const edge = `M${l} ${BASE}L${cx - .8} ${top + .6}Q${cx} ${top - .6} ${cx + .8} ${top + .6}L${r} ${BASE}z`;
  return `<path fill="#9a7a58" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" d="${edge}"/>
    <path fill="#b8946b" d="M${l + .6} ${BASE - .4}L${cx - .8} ${top + 1}Q${cx} ${top + .1} ${cx + .2} ${top + .9}L${ridge.map((p) => p.join(' ')).join('L')}z"/>
    <path fill="#80613f" d="M${cx + .2} ${top + .9}Q${cx + .8} ${top + .4} ${cx + .9} ${top + .8}L${r - .6} ${BASE - .4}L${ridge[3].join(' ')}L${ridge.slice(0, 3).reverse().map((p) => p.join(' ')).join('L')}z"/>
    <path fill="none" stroke="#6b4f33" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round" d="M${cx - w * .28} ${BASE - 1.2}l${w * .08} -${h * .2}l${w * .07} ${h * .08}M${cx + w * .22} ${BASE - 1}l-${w * .06} -${h * .18}l-${w * .07} ${h * .07}M${ridge[1].join(' ')}l${w * .12} ${h * .1}"/>
    <path fill="#f9fcff" stroke="${INK}" stroke-width=".9" stroke-linejoin="round" d="M${cx - sx(.36)} ${snowY}L${cx - .8} ${top + .6}Q${cx} ${top - .6} ${cx + .8} ${top + .6}L${cx + sx(.36)} ${snowY}l-${w * .06} ${h * .05}l-${w * .07} -${h * .045}l-${w * .06} ${h * .075}l-${w * .07} -${h * .06}l-${w * .06} ${h * .05}z"/>
    <path fill="#cfdeea" d="M${cx + .1} ${top + .9}Q${cx + .6} ${top + .2} ${cx + .9} ${top + .7}L${cx + sx(.36)} ${snowY}l-${w * .06} ${h * .05}l-${w * .07} -${h * .045}z"/>`;
}

const PINE = (x, s, fill) => `<path fill="${fill}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="M${x} ${BASE + 1 - 8 * s}l${3 * s} ${8 * s}h${-6 * s}z"/>`;

const mountainArt = [];
function mountain(index = 0) {
  const v = Math.floor(rand(index, 77, 5) * RANGES.length);
  if (!mountainArt[v]) {
    const peaks = [...RANGES[v]].sort((a, b) => a[2] - b[2]).map(peak).join('');
    const left = v % 2 ? 36 : 4;
    mountainArt[v] = `
    <path fill="rgba(30,35,30,.3)" d="M4 34.8 38.5 34.2 L47 39 L40 41.5 L22 40 L9 38z"/>
    ${peaks}
    ${PINE(left, 1, 'var(--pine-dark, #2f7d49)')}${PINE(left + (v % 2 ? -4 : 4.2), .75, 'var(--pine-mid, #459d5c)')}
    <path fill="#a2a39e" stroke="${INK}" stroke-width="1" stroke-linejoin="round" d="M${v % 3 ? 30 : 9} ${BASE + 3}l1.2-2.6 2.8-.7 1.8 1.6.3 1.7z"/>`;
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

// Trees and flowers, each drawn upright from the spot [x, y] where it stands on a 100 by 100 tile.
// r is { a, b, c, d }: seeded random numbers in [0, 1) that make each plant a little different.
// An angled cast shadow reaching to the bottom right, like the sun is at the top left.
const cast = (x, y, w, len) => `<polygon fill="${SHADOW}" points="${x - w} ${y + 1} ${x + w * .5} ${y - 2.5} ${x + len} ${y + len * .22 + 3} ${x + len - w * .6} ${y + len * .22 + 8} ${x} ${y + 4}"/>`;
const PETALS = ['#ff8fab', '#ffd95a', '#fff', '#b79af0', '#ff9a62'];
const f = (n) => Math.round(n * 10) / 10;
// Three families of leaf greens: the season's own, golden olive and cool teal. Each tree picks one.
const LEAVES = [
  '',
  '--lv-d:color-mix(in srgb,var(--leaf-dark,#3a8745) 60%,#a39a2c);--lv-m:color-mix(in srgb,var(--leaf-mid,#52a858) 60%,#c4bd48);--lv-l:color-mix(in srgb,var(--leaf-light,#7bc670) 55%,#e4de6c)',
  '--lv-d:color-mix(in srgb,var(--leaf-dark,#3a8745) 68%,#1d6a6c);--lv-m:color-mix(in srgb,var(--leaf-mid,#52a858) 70%,#2f9a8c);--lv-l:color-mix(in srgb,var(--leaf-light,#7bc670) 70%,#6fd0b8)',
];
const LD = 'var(--lv-d, var(--leaf-dark, #3a8745))';
const LM = 'var(--lv-m, var(--leaf-mid, #52a858))';
const LL = 'var(--lv-l, var(--leaf-light, #7bc670))';

// Painted canopy: three overlapping blobs of different sizes. Inked outline first, then fills over it.
// Some trees are wide, some tall, and a few carry fruit.
function canopy(x, y, r) {
  const blobs = [
    [x + (r.a - .5) * 3, y - 23 - r.b * 2, 12 + r.c * 3.5],
    [x - 6 - r.b * 4, y - 20 + r.d * 3, 8 + r.a * 3.5],
    [x + 5 + r.c * 4, y - 27 + r.a * 3, 7.5 + r.d * 3.5],
  ];
  const circles = (extra) => blobs.map(([cx, cy, cr]) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(cr)}" ${extra}/>`).join('');
  const form = r.d < .22 ? [1.28, .86] : r.d > .78 ? [.82, 1.2] : [1, 1];
  const fruit = r.b > .82
    ? [[-6, -26], [4, -21], [8, -30], [-2, -32]].map(([dx, dy], k) => `<circle cx="${f(x + dx)}" cy="${f(y + dy)}" r="1.9" fill="${k % 2 ? '#e8563f' : '#f0b429'}" stroke="${INK}" stroke-width=".9"/>`).join('')
    : '';
  return `<g transform="translate(${x} ${y}) scale(${form[0]} ${form[1]}) translate(${-x} ${-y})"><g fill="${LD}">${circles('stroke="#2a2b2e" stroke-width="3.2" stroke-linejoin="round"')}${circles('stroke="none"')}</g>
      <circle cx="${f(x - 2.5 - r.d * 2)}" cy="${f(y - 26 - r.a * 2)}" r="${f(8.5 + r.b * 2.5)}" fill="${LM}"/>
      <circle cx="${f(blobs[2][0] - 1)}" cy="${f(blobs[2][1] - 1.5)}" r="${f(blobs[2][2] * .55)}" fill="${LM}"/>
      <circle cx="${f(x - 5 - r.c * 2)}" cy="${f(y - 29 - r.b * 2)}" r="${f(3.6 + r.d * 1.8)}" fill="${LL}"/>${fruit}
      <path class="snow-cap" fill="#f7fbff" d="M${f(x - 12)} ${f(y - 28)}a13 11 0 0 1 24 0q-6-4-12-1-6 2-12 1z"/></g>`;
}

// Small things for the gaps. Each is drawn upright at the spot [x, y] on the 100 by 100 tile.
const blob = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${INK}" stroke-width="2.4" ${extra}/>`;
const PROP = {
  bush: (x, y, r) => {
    const s = 1 + r.a * .45;
    const berries = r.b > .3 ? [[-6, -9], [3, -12], [7, -6], [-1, -5]].map(([dx, dy], k) => `<circle cx="${f(x + dx * s)}" cy="${f(y + dy * s)}" r="1.7" fill="${r.c < .5 ? '#d23c52' : '#6a55c4'}" stroke="${INK}" stroke-width=".8"/>`).join('') : '';
    return `<ellipse cx="${f(x + 3)}" cy="${f(y + 1)}" rx="${f(11 * s)}" ry="3" fill="${SHADOW}"/>
      <g style="${LEAVES[r.d < .3 ? 1 : r.d > .75 ? 2 : 0]}"><g fill="${LD}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round">
        <circle cx="${f(x - 6 * s)}" cy="${f(y - 5 * s)}" r="${f(6.5 * s)}"/><circle cx="${f(x + 6 * s)}" cy="${f(y - 5.5 * s)}" r="${f(7 * s)}"/><circle cx="${f(x)}" cy="${f(y - 9 * s)}" r="${f(7.4 * s)}"/></g>
      <circle cx="${f(x - 6 * s)}" cy="${f(y - 5 * s)}" r="${f(6.5 * s - 1.3)}" fill="${LD}"/><circle cx="${f(x + 6 * s)}" cy="${f(y - 5.5 * s)}" r="${f(7 * s - 1.3)}" fill="${LD}"/>
      <circle cx="${f(x - 1)}" cy="${f(y - 10 * s)}" r="${f(5 * s)}" fill="${LM}"/><circle cx="${f(x - 3)}" cy="${f(y - 12 * s)}" r="${f(2.3 * s)}" fill="${LL}"/>${berries}</g>`;
  },
  rock: (x, y, r) => {
    const s = .8 + r.a * .6;
    const p = (dx, dy) => `${f(x + dx * s)} ${f(y + dy * s)}`;
    return `<ellipse cx="${f(x + 3)}" cy="${f(y + 1)}" rx="${f(10 * s)}" ry="2.8" fill="${SHADOW}"/>
      <path fill="#a2a39e" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" d="M${p(-9, 0)}L${p(-7, -7)}L${p(-1, -11)}L${p(6, -8)}L${p(10, -1)}L${p(5, 1)}z"/>
      <path fill="#c4c4bd" d="M${p(-7, -6.5)}L${p(-1, -10)}L${p(2, -5)}L${p(-4, -2)}z"/>
      <path fill="#7f817d" d="M${p(6, -7.6)}L${p(9.4, -1)}L${p(5, .4)}L${p(1, -3)}z"/>`;
  },
  mushroom: (x, y, r) => {
    const cap = r.a < .5 ? '#d8573f' : '#e0963a';
    return `<ellipse cx="${f(x + 2)}" cy="${f(y + 1)}" rx="6" ry="1.8" fill="${SHADOW}"/>
      <path fill="#f3ead2" stroke="${INK}" stroke-width="2" stroke-linejoin="round" d="M${x - 2} ${y}q.6-5 .2-6.5h3.6q-.4 1.5.2 6.5z"/>
      <path fill="${cap}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" d="M${x - 6.4} ${y - 6}q.6-6.4 6.4-6.6 5.8.2 6.4 6.6q-6.4 1.6-12.8 0z"/>
      <circle cx="${x - 2}" cy="${y - 9}" r="1.2" fill="#fff"/><circle cx="${x + 2.4}" cy="${y - 8}" r="1" fill="#fff"/>`;
  },
  pumpkin: (x, y, r) => {
    const s = .85 + r.a * .35;
    return `<ellipse cx="${f(x + 2)}" cy="${f(y + 1)}" rx="${f(8 * s)}" ry="2.2" fill="${SHADOW}"/>
      <path fill="none" stroke="#5f8f34" stroke-width="1.6" stroke-linecap="round" d="M${f(x + 4 * s)} ${f(y - 8 * s)}q5-4 9-1"/>
      ${blob(x, y - 5 * s, 7.6 * s, 5.8 * s, '#ea8a2c')}
      <path fill="none" stroke="#b9561a" stroke-width="1.3" stroke-linecap="round" d="M${f(x - 2.4 * s)} ${f(y - 10 * s)}q-2.4 5 0 9.6M${f(x + 2.6 * s)} ${f(y - 10 * s)}q2.4 5 0 9.6"/>
      <path fill="#5f8f34" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" d="M${f(x - 1)} ${f(y - 10.6 * s)}h2.4l.4-3h-3z"/>`;
  },
  rabbit: (x, y, r) => {
    const fur = r.a < .5 ? '#f4efe2' : '#c9a57d';
    return `<ellipse cx="${x + 1}" cy="${y + 1}" rx="8" ry="2" fill="${SHADOW}"/>
      ${blob(x - 1, y - 4, 6.4, 4.4, fur)}
      <circle cx="${x - 7.4}" cy="${y - 4.6}" r="2.3" fill="#fff" stroke="${INK}" stroke-width="1.4"/>
      ${blob(x + 4, y - 8.4, 3.6, 3.2, fur)}
      <ellipse cx="${x + 3.4}" cy="${y - 14}" rx="1.3" ry="3.4" fill="${fur}" stroke="${INK}" stroke-width="1.5"/><ellipse cx="${x + 6.2}" cy="${y - 13.4}" rx="1.3" ry="3.2" fill="${fur}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="${x + 5.4}" cy="${y - 8.8}" r=".8" fill="${INK}"/>`;
  },
  sheep: (x, y) => `<ellipse cx="${x + 1}" cy="${y + 1}" rx="9" ry="2.2" fill="${SHADOW}"/>
      <path stroke="${INK}" stroke-width="2.4" stroke-linecap="round" d="M${x - 4} ${y}v-3M${x + 3} ${y}v-3"/>
      ${blob(x - 1, y - 6, 8.4, 5.8, '#f6f3ea')}${blob(x - 6, y - 7.4, 3.6, 3.4, '#f6f3ea')}
      <ellipse cx="${x + 7}" cy="${y - 6.6}" rx="3.2" ry="3.4" fill="#4a4540" stroke="${INK}" stroke-width="1.6"/>`,
  tuft: (x, y) => `<path fill="none" stroke="#5c9a45" stroke-width="2" stroke-linecap="round" d="M${x - 4} ${y}l-2-6M${x - 1} ${y}l-.4-8M${x + 2} ${y}l1.6-7M${x + 5} ${y}l3-5"/>`,
  flower: (x, y, r) => `
      <path fill="none" stroke="#5c9a45" stroke-width="2" stroke-linecap="round" d="M${x} ${y}v-9M${x} ${y - 1}l-4-4M${x} ${y - 1}l4-4"/>
      <path stroke="${PETALS[Math.floor(r.a * PETALS.length)]}" stroke-width="5" stroke-linecap="round" d="M${x - 3} ${y - 14}h6M${x} ${y - 17}v6"/>
      <circle cx="${x}" cy="${y - 14}" r="2" fill="#e09a2b"/>`,
};

const PLANT_ART = {
  trees: {
    spots: [[34, 50], [70, 66], [32, 90]],
    draw: (x, y, i, r) => `${cast(x, y, 6, 26)}
      <path stroke="${INK}" stroke-width="7.6" stroke-linecap="round" d="M${x} ${y - 1}v-12"/><path stroke="#7a5436" stroke-width="4.4" stroke-linecap="round" d="M${x} ${y - 1}v-12"/>
      <g style="${LEAVES[r.a < .5 ? 0 : r.c < .5 ? 1 : 2]}">${canopy(x, y, r)}</g>`,
  },
  pines: {
    spots: [[66, 48], [32, 64], [70, 92]],
    draw: (x, y, i, r) => {
      const n = r.c < .4 ? 2 : 3; // two or three tiers
      const tiers = [];
      for (let k = 0; k < n; k++) {
        const base = y - 6 - k * (n === 3 ? 12 : 15);
        const half = (n === 3 ? 13 : 12.5) - k * 3 + r.b * 2 - (k === n - 1 ? 1 : 0);
        const apex = base - (n === 3 ? 21 : 24) - r.d * 3;
        tiers.push(`<path fill="${k % 2 ? 'var(--pine-mid, #459d5c)' : 'var(--pine-dark, #2f7d49)'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round" d="M${f(x + (r.a - .5) * 1.5)} ${f(apex)}l${f(half)} ${f(base - apex)}h${f(-2 * half)}z"/>`);
      }
      const top = y - 6 - (n - 1) * (n === 3 ? 12 : 15) - (n === 3 ? 21 : 24) - r.d * 3;
      return `${cast(x, y, 5, 22)}
      <path stroke="${INK}" stroke-width="7" stroke-linecap="round" d="M${x} ${y - 1}v-7"/><path stroke="#7a5436" stroke-width="3.8" stroke-linecap="round" d="M${x} ${y - 1}v-7"/>
      ${tiers.join('')}
      <path class="snow-cap" fill="#f7fbff" d="M${f(x + (r.a - .5) * 1.5)} ${f(top)}l5 10q-2.6 1.6-5 0t-5 0z"/>`;
    },
  },
  flowers: {
    spots: [[24, 36], [56, 30], [80, 48], [40, 60], [66, 74], [22, 84], [48, 92], [84, 90]],
  },
};

// What a patch of flowers tile holds: seeded from the tile, so it never changes. Each entry is [prop, x, y].
const PATCHES_OF = [
  [['flower', 24, 36], ['flower', 56, 30], ['flower', 80, 48], ['flower', 40, 60], ['flower', 66, 74], ['flower', 22, 84], ['flower', 48, 92], ['flower', 84, 90]],
  [['bush', 30, 52], ['bush', 72, 80], ['flower', 62, 36], ['flower', 20, 84], ['flower', 50, 94]],
  [['rock', 28, 50], ['rock', 74, 78], ['mushroom', 58, 56], ['mushroom', 66, 62], ['mushroom', 44, 88], ['tuft', 18, 80], ['tuft', 82, 40]],
  [['pumpkin', 26, 42], ['pumpkin', 62, 44], ['pumpkin', 42, 70], ['pumpkin', 76, 76], ['pumpkin', 24, 92], ['tuft', 84, 52]],
  [['rabbit', 52, 52], ['flower', 22, 40], ['flower', 78, 38], ['flower', 30, 80], ['flower', 74, 90], ['tuft', 64, 74]],
  [['sheep', 44, 56], ['sheep', 74, 84], ['tuft', 20, 40], ['tuft', 82, 46], ['flower', 24, 84], ['flower', 60, 34]],
];

// Props for tiles with nothing on them. A smooth seeded field makes loose clumps with open meadow between them,
// and a second field decides what each clump is made of (flowers, rocks, mushrooms or bushes).
const EMPTY_SPOTS = [[24, 38], [52, 34], [78, 42], [34, 62], [62, 58], [22, 84], [50, 80], [80, 86], [40, 92], [70, 70]];
const CLUMPS = [['flower', 'flower', 'tuft', 'flower', 'tuft'], ['rock', 'rock', 'tuft', 'bush', 'rock'], ['mushroom', 'mushroom', 'tuft', 'flower', 'mushroom'], ['bush', 'bush', 'flower', 'tuft', 'bush']];
function field(col, row, seed, size) {
  const x = col / size, y = row / size, ix = Math.floor(x), iy = Math.floor(y);
  const sx = (x - ix) ** 2 * (3 - 2 * (x - ix)), sy = (y - iy) ** 2 * (3 - 2 * (y - iy));
  const top = rand(ix, iy, seed) * (1 - sx) + rand(ix + 1, iy, seed) * sx;
  const bottom = rand(ix, iy + 1, seed) * (1 - sx) + rand(ix + 1, iy + 1, seed) * sx;
  return top * (1 - sy) + bottom * sy;
}
function emptyProps(index) {
  const col = index % COLS, row = Math.floor(index / COLS);
  const dense = (field(col, row, 91, 5) - .5) * 2 + (rand(index, 40, 1) - .5) * .5;
  if (dense < .16 || rand(index, 40, 2) > .35 + dense) return [];
  const count = dense > .6 && rand(index, 40, 3) > .5 ? 2 : 1;
  const kinds = CLUMPS[Math.min(3, Math.floor(field(col, row, 92, 7) * 4))];
  const out = [];
  for (let k = 0; k < count; k++) {
    const [x, y] = EMPTY_SPOTS[Math.floor(rand(index, 41, k) * EMPTY_SPOTS.length)];
    out.push([kinds[Math.floor(rand(index, 42, k) * kinds.length)], x + (rand(index, 43, k) - .5) * 8, y]);
  }
  return out;
}

// Draws a list of [prop, x, y] things, the farthest first. Every other tile is mirrored.
function propShapes(list, index, place) {
  return list.map(([kind, x, y], n) => {
    const [px, py] = place(index % 2 ? 100 - x : x, y);
    return [kind, f(px + (rand(index, n, 11) - .5) * 5), f(py), n];
  }).sort((a, b) => a[2] - b[2]).map(([kind, x, y, n]) => {
    const r = { a: rand(index, n, 12), b: rand(index, n, 13), c: rand(index, n, 14), d: rand(index, n, 15) };
    return PROP[kind](x, y, r);
  }).join('');
}

// Every other tile is mirrored, so the plants look less alike. The farthest ones are drawn first.
// Each tree also gets its own seeded nudge, size (0.75 to 1.2 times) and canopy shape, from the tile and spot number.
function plantShapes(kind, index, place) {
  if (kind === 'flowers') return propShapes(PATCHES_OF[Math.floor(rand(index, 9, 9) * PATCHES_OF.length)], index, place);
  const { spots, draw } = PLANT_ART[kind];
  return spots.map(([x, y], n) => {
    const [px, py] = place(index % 2 ? 100 - x : x, y);
    return [f(px + (rand(index, n, 1) - .5) * 9), f(py + (rand(index, n, 2) - .5) * 5), n];
  })
    .sort((a, b) => a[1] - b[1])
    .map(([x, y, n], i) => {
      const r = { a: rand(index, n, 3), b: rand(index, n, 4), c: rand(index, n, 5), d: rand(index, n, 6) };
      const scale = f(.78 + rand(index, n, 7) * .42);
      return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})">${draw(x, y, i + index, r)}</g>`;
    }).join('');
}

const SWAY = new Set(['trees', 'pines']);

// The art depends only on the kind and the tile, so each picture is built once.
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

export function plants(kind, index) {
  return once(`p|${kind}|${index}`, () => plantsSvg('0 0 100 100', kind, plantShapes(kind, index, flatPlace)));
}

// The same plants standing on the diamond, which is the lower half of this picture.
export function plantsIso(kind, index) {
  return once(`pi|${kind}|${index}`, () => plantsSvg('0 -50 100 100', kind, plantShapes(kind, index, isoPlace)));
}

// Winter snow patches and autumn leaf piles lie flat on the ground. Their opacity comes from season variables
// (--snow-opacity, --fall-opacity), so a season change is only a style change.
function groundPatches(index, place) {
  const roll = rand(index, 50, 1);
  if (roll > .16) return '';
  const [x, y] = place(26 + rand(index, 51, 1) * 48, 30 + rand(index, 51, 2) * 56);
  if (roll < .09) return `<ellipse class="snowpatch" cx="${f(x)}" cy="${f(y)}" rx="${f(9 + rand(index, 52, 1) * 6)}" ry="${f(4 + rand(index, 52, 2) * 3)}" fill="#f4f9fc" stroke="#cfe0e8" stroke-width="1"/>`;
  const dot = (dx, dy, c) => `<ellipse cx="${f(x + dx)}" cy="${f(y + dy)}" rx="2.4" ry="1.4" fill="${c}"/>`;
  return `<g class="fallen">${dot(-4, 0, '#cf7230')}${dot(1, -1.4, '#a64a26')}${dot(5, 1, '#e8a743')}${dot(-1, 2, '#e8a743')}</g>`;
}

// Small bushes, rocks, flowers and mushrooms on empty land, the same every time.
function meadowSvg(box, index, place) {
  const list = emptyProps(index);
  const body = groundPatches(index, place) + (list.length ? propShapes(list, index, place) : '');
  return body ? plantsSvg(box, 'meadow', body) : '';
}

export function meadow(index) {
  return once(`m|${index}`, () => meadowSvg('0 0 100 100', index, flatPlace));
}

export function meadowIso(index) {
  return once(`mi|${index}`, () => meadowSvg('0 -50 100 100', index, isoPlace));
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

// Grass blotches scattered over the top diamond of the slab.
function grassBlotches(n, e, s, w) {
  const fills = ['olive', 'sage', 'ochre'];
  const spans = [];
  for (let i = 0; i < 240; i++) {
    const u = rand(i, 1);
    const v = rand(i, 2);
    const x = n.x + (e.x - n.x) * u + (w.x - n.x) * v;
    const y = n.y + (e.y - n.y) * u + (w.y - n.y) * v;
    const rx = 160 + rand(i, 3) * 360;
    spans.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx * (.35 + rand(i, 4) * .25)).toFixed(1)}" fill="url(#blot-${fills[i % 3]})"/>`);
  }
  return spans.join('');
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

  const strataTicks = [];
  for (let i = 1; i < rows; i++) {
    const t = i / rows;
    const x = w.x + (s.x - w.x) * t;
    const y = w.y + (s.y - w.y) * t;
    strataTicks.push(`<line x1="${x}" y1="${y + lip}" x2="${x}" y2="${y + d - 2}" stroke="#4e3b2d" stroke-opacity=".16" stroke-width="1"/>`);
  }
  for (let i = 1; i < cols; i++) {
    const t = i / cols;
    const x = s.x + (e.x - s.x) * t;
    const y = s.y + (e.y - s.y) * t;
    strataTicks.push(`<line x1="${x}" y1="${y + lip}" x2="${x}" y2="${y + d - 2}" stroke="#352a20" stroke-opacity=".18" stroke-width="1"/>`);
  }

  return `<svg class="iso-slab-svg" viewBox="0 0 ${ISO.viewW} ${ISO.viewH}" aria-hidden="true">
    <defs>
      <radialGradient id="blot-olive"><stop offset="0" stop-color="rgb(196,206,118)" stop-opacity=".4"/><stop offset="1" stop-color="rgb(196,206,118)" stop-opacity="0"/></radialGradient>
      <radialGradient id="blot-sage"><stop offset="0" stop-color="rgb(132,168,132)" stop-opacity=".38"/><stop offset="1" stop-color="rgb(132,168,132)" stop-opacity="0"/></radialGradient>
      <radialGradient id="blot-ochre"><stop offset="0" stop-color="rgb(214,172,92)" stop-opacity=".3"/><stop offset="1" stop-color="rgb(214,172,92)" stop-opacity="0"/></radialGradient>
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
    ${strataTicks.join('')}
    <line x1="${s.x}" y1="${s.y}" x2="${s.x}" y2="${s.y + d}" stroke="#fff" stroke-opacity=".18" stroke-width="1.2"/>

    <!-- Base grass surface fill (prevents hairline gaps between diamonds) -->
    <polygon points="${n.x},${n.y} ${e.x},${e.y} ${s.x},${s.y} ${w.x},${w.y}" fill="var(--grass)"/>
    <!-- Soft overlapping blotches, one continuous canvas with no tile seams -->
    <g clip-path="url(#slab-top)">${grassBlotches(n, e, s, w)}</g>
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

// 2:1 isometric road arms: up (NE), right (SE), down (SW), left (NW).
const ISO_ROAD_ARMS = [
  'M50 25L75 12.5',
  'M50 25L75 37.5',
  'M50 25L25 37.5',
  'M50 25L25 12.5',
];

function roadIso(links) {
  const arms = ISO_ROAD_ARMS.filter((_, side) => links[side]).join('') || 'M50 25h.01';
  return `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">
    <path fill="none" stroke="#cfc8b8" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#b9b2a0" stroke-width="27" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#5f646b" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#e9e1c8" stroke-width="2" stroke-linecap="round" stroke-dasharray="5.5 6.5" d="${arms}"/>
  </svg>`;
}

// A bridge in the isometric view: stone sides with arch shadows under the road, and low railings with posts on top.
// The deck runs left-right (NW-SE) across the river, so the railings follow that diagonal.
// With the links up and down instead (the map turned a quarter), the deck runs the other way, NE-SW.
export function bridgeIso(links = [false, true, false, true]) {
  const turned = (links[0] || links[2]) && !links[1] && !links[3];
  const flip = (svg) => (turned ? svg.replace(/(<svg[^>]*>)([\s\S]*)<\/svg>/, '$1<g transform="matrix(-1 0 0 1 100 0)">$2</g></svg>') : svg);
  const rail = 'M25 12.5L75 37.5';
  const sides = [-12.5, 12.5].map((dy) => `M25 ${12.5 + dy}L75 ${37.5 + dy}`).join('');
  return {
    under: flip(`<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">
      <path fill="none" stroke="#1e3c4c" stroke-width="26" stroke-linecap="butt" opacity=".22" transform="translate(-3 12)" d="${rail}"/>
      <path fill="none" stroke="${INK}" stroke-width="27" stroke-linecap="butt" transform="translate(0 4)" d="${rail}"/>
      <path fill="none" stroke="#9c9480" stroke-width="24.4" stroke-linecap="butt" transform="translate(0 3.4)" d="${rail}"/>
      <path fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".45" d="M30 44q3-1.5 6 0t6 0M52 46q3-1.5 6 0t6 0M20 36q3-1.5 6 0t6 0M60 30q3-1.5 5 0t5 0"/>
      <path fill="none" stroke="#5f6b72" stroke-width="5" stroke-linecap="round" stroke-dasharray="0.1 14" transform="translate(-4 14.2)" opacity=".7" d="${rail}"/>
    </svg>`),
    over: flip(`<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">
      <path fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" d="${sides}"/>
      <path fill="none" stroke="#e5d9be" stroke-width="1.7" stroke-linecap="round" d="${sides}"/>
      <path fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="3 10.6" d="${sides}"/>
      <path fill="none" stroke="#cdbf9f" stroke-width="3.2" stroke-dasharray="3 10.6" d="${sides}"/>
    </svg>`),
  };
}

// The river runs from the upper right to the lower left, so its banks are on the other two sides.
// `turned` is for the map turned a quarter: the river then runs the other way (upper left to lower right), so the picture is mirrored.
export function waterIso(index = 0, turned = false) {
  const shift = (index * 7) % 10;
  // Each shape has a stroke in its own color, so the joins between neighbouring tiles leave no hairline.
  const shape = (points, fill, grow = 1.4) => `<polygon points="${points}" fill="${fill}" stroke="${fill}" stroke-width="${grow}" stroke-linejoin="round"/>`;
  return `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true"><g${turned ? ' transform="matrix(-1 0 0 1 100 0)"' : ''}>
    ${shape('50,0 100,25 50,50 0,25', 'var(--river-bank, #87a368)', 0)}
    <g opacity=".28">${shape('55,.8 97.5,22 45,49.2 2.5,28', '#d6c59f', 4.4)}</g>
    ${shape('55,2.7 95.8,23 45,47.3 4.2,27', '#d6c59f', 3.4)}
    ${shape('55,3.7 93.8,23 45,46.3 6.2,27', 'var(--river-edge, #5d90ae)', 3)}
    ${shape('59,5.5 90,21 41,44.5 10,29', 'var(--river-fill, #6fa3c2)', 2.2)}
    <path class="pond-glint" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="4 3" fill="none"
      d="M${52 + shift} 16c3-1.2 6-1.2 9 0M${30 + shift} 31c3-1.2 6-1.2 9 0"/>
  </g></svg>`;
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
function castIso(x0, y0, x1, y1, len) {
  const shape = (m) => {
    const L = Math.min(len, ISO_EDGE + 0.4 - x1) + m;
    const d = Math.min(len * 0.35, ISO_EDGE + 0.4 - y1) + m;
    return `M${[[x0, y0], [x1, y0], [x1 + L, y0 + d], [x1 + L, y1 + d], [x0 + L, y1 + d], [x0, y1]].map(([x, y]) => P3(x, y).map(r1).join(' ')).join('L')}z`;
  };
  return `<path class="cast-shadow" fill="${SHADOW}" d="${shape(0)}"/><path fill="rgba(30,35,30,.1)" fill-rule="evenodd" d="${shape(0.8)}${shape(0)}"/>`;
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
const LINE = { edge: 1.2, door: 1, part: 0.9, trim: 0.8, seam: 0.6, fine: 0.5 };
const LOOKS = {
  // The four coats of paint a house can have.
  house: [
    { wall: '#fdf0d2', roof: '#ec9a5c' },
    { wall: '#fbe3d6', roof: '#c9828f' },
    { wall: '#f6ecd8', roof: '#b5835c' },
    { wall: '#f4f0cf', roof: '#93818c' },
  ],
  apartment: { wall: '#f6c9a4', roof: '#cdb58f' },
  shop: { wall: '#fbdf98', roof: '#2f9ba0' },
  school: { wall: '#d98f68', roof: '#7e4c46', trim: '#fbeed2' },
  clinic: { wall: '#fdfbf4', roof: '#f2f4ee' },
  library: { wall: '#ecd19b', roof: '#8c74ad' },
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
  shop: { p: 8.4, H: 11, floors: 2, cols: 3, awning: true },
  bank: { p: 8.3, H: 9.6, floors: 1, cols: 3, columns: true, coin: true, flag: true },
  school: { p: 8.8, H: 9.8, R: 5, floors: 2, cols: 4, tower: true, brick: true },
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
function pitchIso({ doorLeft, at, front }, [x0, y0, x1, y1], H, R, wall, roof, { o = 1, trim = TEAM, snow = true } = {}) {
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
      + lines3([0.34, 0.67].map((k) => [on(k, a), on(k, b)]), 'rgba(40,25,20,.2)', LINE.seam)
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
function plotIso(lay, p, doorU, home) {
  const { hidden, at } = lay;
  const e = 11.7;
  const s = hidden ? -1 : 1;
  const strip = (u0, u1, a, b) => loop3([at(u0, a), at(u1, a), at(u1, b), at(u0, b)]);
  let a = skin(strip(doorU - 1.5, doorU + 1.5, s * p, s * ISO_EDGE), '#ecdfc0', 0.5)
    + lines3([0.35, 0.7].map((k) => { const d = s * (p + (ISO_EDGE - p) * k); return [at(doorU - 1.5, d), at(doorU + 1.5, d)]; }), '#b9a983', LINE.fine);
  const gap = 2.6;
  const rails = hidden ? [[[-e, e], [e, e], [e, -e], [doorU + gap, -e]], [[doorU - gap, -e], [-e, -e]]] : [[[-e, e], [doorU - gap, e]], [[doorU + gap, e], [e, e], [e, -e]]];
  const run = (z) => rails.map((pts) => pts.map(([u, v]) => at(u, v, z)));
  if (home) {
    const posts = [];
    for (let u = -e; u <= e + 0.1; u += 2.34) { if (hidden || Math.abs(u - doorU) > gap - 0.3) posts.push([at(u, e), at(u, e, 2.3)]); if (u < e - 1) posts.push([at(e, u), at(e, u, 2.3)]); }
    a += lines3([...run(1.4), ...posts], 'rgba(60,66,52,.55)', 1.5) + lines3([...run(1.4), ...posts], '#fffaf0', 0.8);
  } else a += lines3(run(0.5), 'var(--leaf-dark, #3b763b)', 2.7) + lines3(run(1.1), 'var(--leaf-mid, #539547)', 1.7);
  const m = (p + e) / 2;
  const bushes = [at(-p + 0.6, m, 1), at(p - 0.4, m, 1), at(m, -p + 1.6, 1), at(m, 0.6, 1)].filter((q, i) => i > 1 || hidden || Math.abs([-p + 0.6, p - 0.4][i] - doorU) > 2.6);
  const beds = [-0.62, -0.34, 0.34, 0.62].flatMap((k) => (hidden || Math.abs(k * p - doorU) > 1.9 ? [at(k * p, m + 0.2, 0.4)] : [])).concat([-0.4, 0.42, 0.74].map((k) => at(m + 0.2, k * p, 0.4)));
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

// The school's bell tower, astride the ridge. `low` is the height of the roof under its corners.
function towerIso(lay, ridge, low, { trim, roof }) {
  const t = 3;
  const top = ridge + 6;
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
  const doorU = spec.awning ? mid(cols - 1, cols) : mid(dc, cols);

  // Walls and roof share one outline.
  const walls = wallsIso(lay, box, 0, H, wall);
  const top = spec.saw ? sawIso(lay, box, H, wall, roof) : R ? pitchIso(spec.pediment ? lay : side, box, H, R, wall, roof) : deckIso(lay, box, H, roof, spec.awning);
  let a = castIso(-p, -p, p, p, H * 0.7 + (R ?? 0)) + plotIso(lay, p, doorU, spec.home) + footIso(-p, -p, p, p);
  if (spec.saw) a += stackIso(lay, -p * 0.5, -p * 0.62, H, 19);
  a += hull(walls.d + top.d) + walls.art + flat3(rectOn(lay, p, -p, p, 0, 1.3) + rectOn(side, p, -p, p, 0, 1.3), 'rgba(50,40,40,.2)');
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
      if (f === 0 && (spec.awning || (i === dc && !hidden))) continue;
      list.push([mid(i, cols), z, ww, wh, (f + i) % 3 === 1]);
    }
    for (let i = 0; i < n2; i++) others.push([mid(i, n2), z, ww, wh, (f + i) % 2 === 1]);
  }
  if (spec.awning) list.push(hidden ? [0, 1.7, 2 * p - 3, 3.9, true] : [-p + 5.9, 1.7, 9, 3.9, true]);
  a += windowsIso(side, p, others, { shutters: spec.home && cols > 2 }) + windowsIso(lay, p, list, { shutters: spec.home });
  if (!hidden) a += doorIso(lay, p, doorU, spec.home ? 1.5 : 1.8, Math.min(6, fh * 0.8));

  if (spec.balconies) {
    // Balconies in the owner's colour.
    const slabs = [[0, 1], [2, 1], [0, 2], [2, 2], [0, 3], [2, 3]].map(([i, f]) => [mid(i, cols) - 2.3, p, mid(i, cols) + 2.3, p + 1.7, f * fh - 0.2]);
    const parts = slabs.map(([x0, y0, x1, y1, z]) => [loop3([at(x0, y0, z + 2.2), at(x1, y0, z + 2.2), at(x1, y1, z + 2.2), at(x0, y1, z + 2.2)]), rectOn(lay, y1, x0, x1, z, z + 2.2), rectOn(side, x1, y0, y1, z, z + 2.2)]);
    a += hull(parts.flat().join(''), 0.9) + flat3(parts.map((q) => q[0]).join(''), '#8c7a68') + flat3(parts.map((q) => q[1]).join(''), front(TEAM)) + flat3(parts.map((q) => q[2]).join(''), side.front(TEAM));
  }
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
  if (spec.home) {
    // Chimney on the far side of the ridge, and a round window in the gable.
    a += chimneyOn(side, p, H, R);
    a += `<path fill="${LIT}" stroke="${side.front('#fff8e8')}" stroke-width=".7" d="${loop3(disc((u, z) => side.at(u, p, z), H + R * 0.3, 1.2))}"/>`;
  }
  if (spec.dormer) {
    const d = [-2.4, 2, 2.4, p * 0.66];
    const z = H + R * 0.18;
    const w = wallsIso(lay, d, z, z + 3.6, wall);
    const r = pitchIso(lay, d, z + 3.6, 2.6, wall, roof, { o: 0.6, snow: false });
    a += hull(w.d + r.d, 1.2) + w.art + windowsIso(lay, d[3], [[0, z + 0.9, 2.2, 2.4, true]]) + r.art;
  }
  if (spec.tower) a += towerIso(lay, H + R, H + R * (1 - 3 / (p + 1)), look);
  if (spec.flag) a += flagIso(spec.pediment ? at(0, -p, H + R) : at(-p + 1.6, -p + 1.6, H + 0.7), 8);
  if (spec.coin) a += signIso(lay, 0, 0, H + 5.4, `<path stroke="${INK}" stroke-width="2.4" d="M0 3V5"/><circle r="4.9" fill="#f7cf55" stroke="${INK}" stroke-width="1"/><circle r="3.5" fill="none" stroke="#b8861f" stroke-width=".8"/><path fill="none" stroke="#8a5f08" stroke-width="1.1" stroke-linecap="round" d="M1.3-1.2C.4-2-1.3-1.6-1.3-.5-1.3.7 1.3.1 1.3 1.3 1.3 2.4-.5 2.6-1.4 1.8M0-2.6V2.7"/>`);
  if (spec.cross) {
    // A mint cross painted on the roof, which shows over anything in front, and a board on the wall.
    const [m, k] = [1.5, 5.4];
    a += skin(loop3([[-m, -k], [m, -k], [m, -m], [k, -m], [k, m], [m, m], [m, k], [-m, k], [-m, m], [-k, m], [-k, -m], [-m, -m]].map(([x, y]) => at(x, y, H + 0.8))), '#58c79c');
  }
  if (spec.cross) a += signIso(lay, 0, p + 0.4, H + 1.6, `<rect x="-3.9" y="-3.9" width="7.8" height="7.8" rx="1.8" fill="#fff" stroke="${INK}" stroke-width="1"/><path stroke="#2f9e6e" stroke-width="2.4" stroke-linecap="round" d="M0-2.1V2.1M-2.1 0H2.1"/>`);
  if (spec.garden) {
    const pots = [at(-4.4, 3.4, H + 1.6), at(0, 4.4, H + 1.6), at(4.4, 1.6, H + 1.6)];
    a += dots3(pots, 'var(--leaf-dark, #3b763b)', 3.4) + dots3(pots.map(([x, y, z]) => [x, y, z + 0.5]), 'var(--leaf-light, #82ba5f)', 2) + tankIso(at(1, -3.6, H + 0.7));
  }
  if (spec.awning) {
    // A giant shopping bag on the roof.
    a += signIso(lay, 0, 0, H + 0.9, `<path fill="none" stroke="${INK}" stroke-width="2.3" d="M-1.9-7V-8.6a1.9 1.9 0 0 1 3.8 0V-7"/><path fill="none" stroke="#fff6e2" stroke-width=".9" d="M-1.9-6.6V-8.6a1.9 1.9 0 0 1 3.8 0V-6.6"/><path fill="#f59ab5" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" d="M-3.8-7H3.8L4.5 0H-4.5z"/><path fill="#fff6e2" d="M-4-4.7H4L4.2-2.6H-4.2z"/>`);
  }
  return a;
}
const signIso = (lay, x, y, z, body) => uprightIso(lay, x, y, z, body);
const chimneyOn = (side, p, H, R) => chimneyIso(side, -p * 0.34, -p * 0.5, H + R * 0.45, H + R + 2.6);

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
function stackIso({ at }, x, y, z, h) {
  const [bx, by] = P3(...at(x, y, z)).map(r1);
  const t = r1(by - h);
  const slice = (k0, k1) => { const [r0, r2] = [2.5 - 0.7 * k0, 2.5 - 0.7 * k1]; const [y0, y1] = [by - h * k0, by - h * k1]; return `M${r1(bx - r0)} ${r1(y0)}Q${bx} ${r1(y0 + 1.4)} ${r1(bx + r0)} ${r1(y0)}L${r1(bx + r2)} ${r1(y1)}Q${bx} ${r1(y1 + 1.4)} ${r1(bx - r2)} ${r1(y1)}z`; };
  return hull(slice(0, 1) + `M${r1(bx - 1.8)} ${t}h3.6v-.6h-3.6z`) + flat3(slice(0, 1), '#f3e6cf') + flat3(slice(0.5, 0.68) + slice(0.84, 1), TEAM)
    + `<path fill="rgba(40,25,35,.22)" d="M${r1(bx + 0.5)} ${r1(by + 0.8)}L${r1(bx + 2.5)} ${by}L${r1(bx + 1.8)} ${t}H${r1(bx + 0.4)}z"/><ellipse cx="${bx}" cy="${t}" rx="1.8" ry=".8" fill="#4a3a34"/>` + puff(r1(bx + 0.4), r1(t - 2.4));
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
    const tone = Math.round((0.86 + 0.17 * (n[1] - n[0]) + 0.1 * n[2]) * 16) / 16;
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
  return flat3(loop3([at(x - 2.6, a), at(x + 2.6, a), at(x + 2.6, b), at(x - 2.6, b)]), '#a59a86') + lines3(ties, '#7a5536', 1.1) + lines3([-1.2, 1.2].map((d) => [at(x + d, a), at(x + d, b)]), '#4a4743', 0.8);
}
function cartIso(lay, x, y) {
  const { at } = lay;
  const h = 2.1;
  const [x0, y0, x1, y1] = [x - h, y - h, x + h, y + h];
  const box = wallsIso(lay, [x0, y0, x1, y1], 1, 4.6, TEAM);
  const coal = loop3([at(x0, y1, 4.6), at(x1, y1, 4.6), at(x1, y0, 4.6), at(x + 0.4, y0 + 0.6, 6.4), at(x - 0.8, y + 0.4, 6.6)]);
  return flat3(loop3([at(x0, y1), at(x1, y1), at(x1 + 1.8, y1 + 0.8), at(x1 + 1.8, y0 + 0.8), at(x1, y0)]), SHADOW) + dots3([at(x0 + 1, y1, 0.8), at(x1 - 1, y1, 0.8)], '#3d3a35', 2.2) + hull(box.d + coal, 1.2) + box.art + flat3(coal, '#454049');
}

// The winding wheel at the top of a headframe.
const sheaveIso = (lay, x, y, z, r, fill) => uprightIso(lay, x, y, z, `<circle r="${r}" fill="${fill}" stroke="${INK}" stroke-width="1"/><path stroke="#8a6a1c" stroke-width=".6" d="M0 ${-r + 0.6}V${r - 0.6}M${-r + 0.6} 0H${r - 0.6}"/><circle r="${r1(r * 0.3)}" fill="#8a6a1c"/>`);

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
  let a = castIso(...footprint(at, ...base), 8);
  a += hidden ? railsIso(lay, 0, -ISO_EDGE, -9) : railsIso(lay, 0, 6, ISO_EDGE);
  const hill = footIso(...footprint(at, base[0] + 1, base[1] + 1, base[2] - 0.4, base[3] - 0.2)) + rockIso(lay, mineRock(y), [0, -3.4 + y, 16], look.rock);
  const legs = [-3.4, 3.4].map((x) => [at(x, -3.4 + y, 13), at(x * 0.25, -3.4 + y, 24.6)]).concat([[at(-2.3, -3.4 + y, 17), at(2.3, -3.4 + y, 17)]]);
  const frame = lines3(legs, INK, 2.6) + lines3(legs, look.trim, 1.5) + sheaveIso(lay, 0, -3 + y, 23.4, 3, look.wheel) + flagIso(at(0, -3.4 + y, 25.4), 6);
  const way = wallsIso(lay, shed, 0, H, look.wall);
  const roof = pitchIso(lay, shed, H, 3.8, look.wall, look.roof);
  const hut = hull(way.d + roof.d) + way.art;
  if (hidden) return a + hut + roof.art + hill + frame + cartIso(lay, -8, 9.4);
  a += hill + frame + footIso(...footprint(at, ...shed)) + hut;
  a += lines3([2.3, 4.6].map((z) => [at(4.4, 3.4, z), at(4.4, 7.6, z)]), 'rgba(60,34,16,.4)', LINE.fine);
  a += flat3(rectOn(lay, 7.6, -3, 3, 0, 5.8), '#2a201c') + skin(rectOn(lay, 7.6, -4.4, -3, 0, 6) + rectOn(lay, 7.6, 3, 4.4, 0, 6) + rectOn(lay, 7.6, -4.4, 4.4, 5.6, 7), front(look.trim)) + roof.art;
  return a + dots3([at(0, 7.6, 4.2)], INK, 2.8) + dots3([at(0, 7.6, 4.2)], '#ffe188', 2) + cartIso(lay, 8.6, 9);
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
  let a = castIso(...footprint(at, -10.8, -10, 10.8, hidden ? 5 : 3), 7);
  a += hidden ? railsIso(lay, x, -ISO_EDGE, -8) : railsIso(lay, x, 4, ISO_EDGE);
  const hill = footIso(...footprint(at, -9.4, -9, 10.4, hidden ? 5.6 : 3)) + rockIso(lay, low, [0.8, hidden ? -2.4 : -5, 11.6], look.rock);

  // Four legs leaning in, braced on the two sides you can see.
  const top = 26;
  const leg = (sx, sy, z) => { const k = 1 - z / top; return at(x + sx * (1.7 + 3.7 * k), y + sy * (1.6 + 3.2 * k), z); };
  const bars = (list, w) => lines3(list, INK, w + 0.9) + lines3(list, look.steel, w);
  const back = bars([[leg(-1, -1, 0), leg(-1, -1, top)]], 1.2);
  let near = lines3([8, 16].flatMap((z) => [[leg(-1, 1, z), leg(1, 1, z), leg(1, -1, z)], [leg(-1, 1, z), leg(1, 1, z + 8)], [leg(1, 1, z), leg(1, -1, z + 8)]]), look.brace, 1);
  near += bars([[leg(1, -1, 0), leg(1, -1, top)], [leg(-1, 1, 0), leg(-1, 1, top)], [leg(1, 1, 0), leg(1, 1, top)]], 1.2);
  const e = 3.4;
  const tip = at(x, y, top + 5.4);
  const cap = [[-1, 1], [1, 1], [1, -1]].map(([p, q]) => at(x + p * e, y + q * e, top));
  const [capA, capB] = [loop3([cap[0], cap[1], tip]), loop3([cap[1], cap[2], tip])];
  near += sheaveIso(lay, x, y + 2, top - 4.4, 3.8, look.wheel) + hull(capA + capB) + skin(capB, side.front(TEAM)) + skin(capA, front(TEAM));
  if (hidden) a += back + near + hill;
  else {
    const way = [x - 3.3, -2, x + 3.3, 5];
    const arch = wallsIso(lay, way, 0, 6.6, look.portal);
    const lid = loop3([at(way[0], way[1], 6.6), at(way[2], way[1], 6.6), at(way[2], way[3], 6.6), at(way[0], way[3], 6.6)]);
    a += hill + back + hull(arch.d + lid) + arch.art + skin(lid, look.portalTop) + flat3(rectOn(lay, 5, x - 2.3, x + 2.3, 0, 5.2), '#2a201c') + near;
  }

  const walls = wallsIso(lay, house, 0, H, look.wall);
  const roof = deckIso(lay, house, H, look.roof);
  a += footIso(...footprint(at, ...house)) + hull(walls.d + roof.d) + walls.art + windowsIso(side, -2.6, [[4.4, 2.8, 2.8, 3.2, false]]);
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

const ISO_CUSTOM = {
  farm: isoFarm, greenhouse: isoGreenhouse, mine: isoMine, deepmine: isoDeepMine, windmill: isoWindmill, megaturbine: isoMegaTurbine,
  waterwheel: (face, river) => isoMill('waterwheel', face, river), hydroplant: (face, river) => isoMill('hydroplant', face, river),
};

const isoCache = new Map();
function isoBuildingArt(key, face, river, coat) {
  const id = `${key}|${face}|${river}|${coat}`;
  let art = isoCache.get(id);
  if (art === undefined) {
    art = (ISO_CUSTOM[key] ? ISO_CUSTOM[key](face, river) : isoBuilding(TOWN[key], key.startsWith('house') ? LOOKS.house[coat] : LOOKS[key], face)).replace(ROOF, (roof, d) => `${roof}<path fill="url(#roof-wash)" d="${d}"/>`);
    isoCache.set(id, art);
  }
  return art;
}

const houseKind = (people) => (people <= 2 ? 0 : people <= 4 ? 1 : people <= 6 ? 2 : 3);

// Returns { ground, sprite } for isometric tiles so ground lies flush on the diamond
// and buildings/trees stand upright above the footprint.
export function isoPicture(type, links = [false, true, false, true], people = 4, face = 'front', river = 'side', coat = 0) {
  if (type === 'road') return { ground: roadIso(links), sprite: '' };
  if (type === 'park') return { ground: parkGroundIso(), sprite: parkTreesIso() };
  const key = type === 'house' ? `house${houseKind(people)}` : type;
  if (TOWN[key] || ISO_CUSTOM[key]) return { ground: '', sprite: `<svg class="iso-sprite iso-building" viewBox="0 0 40 40" aria-hidden="true">${isoBuildingArt(key, face, river, coat)}</svg>` };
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
