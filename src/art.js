import { COLS, ROWS } from './game.js';

// Tile pictures, drawn on a 40 by 40 grid. "var(--city)" is the owner's color.
// Storybook European village/city art: warm sepia ink outlines, half-timbered
// plaster walls, shingled slate/terracotta roofs, brick masonry, fences, and
// seasonal CSS variables for foliage and winter snow caps.

const INK = '#2a2b2e';

function fence(x, y, w) {
  let posts = '';
  for (let px = x; px <= x + w; px += 4) {
    posts += `<rect x="${px}" y="${y}" width="1.2" height="3.8" rx=".3" fill="#b88c5c" stroke="${INK}" stroke-width="0.52" stroke-linejoin="round"/>`;
  }
  return `<rect x="${x}" y="${y + 1.1}" width="${w + 1.2}" height=".8" fill="#a07447" stroke="${INK}" stroke-width="0.45" stroke-linejoin="round"/>${posts}`;
}

function timberCross(x, y, w, h) {
  return `<path fill="none" stroke="#6b492b" stroke-width=".9" d="M${x} ${y}h${w}M${x} ${y + h}h${w}M${x} ${y}v${h}M${x + w} ${y}v${h}M${x} ${y}l${w} ${h}M${x + w} ${y}l-${w} ${h}"/>`;
}

function houseCottage() {
  // Humble half-timbered cottage (0-2 people).
  return `
    <ellipse cx="21.5" cy="35" rx="13" ry="3.4" fill="#1e231e" opacity=".2"/>
    ${fence(6, 30.5, 4)}${fence(28, 30.5, 4)}
    <rect x="9.5" y="21" width="21" height="12.5" rx="1" fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="20" y="21" width="10.5" height="12.5" fill="#ddd0b2"/>
    <path stroke="#6b492b" stroke-width=".9" d="M9.5 24.5h21M15 21v12.5M25 21v12.5"/>
    <rect x="9.5" y="31" width="21" height="2.5" fill="#a89e8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="24" y="12.5" width="3.8" height="6.5" rx=".5" fill="#9c7a62" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M6.8 22.5 20 11l13.2 11.5a1 1 0 0 1-.6 1.8H7.4a1 1 0 0 1-.6-1.8z"/>
    <path fill="#000" opacity=".16" d="M20 11 33.2 22.5a1 1 0 0 1-.6 1.8H20z"/>
    <path fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".7" d="M13 17h14M10 20h20M8 22.6h24"/>
    <path class="snow-cap" fill="#f7fbff" stroke="#bfd3dc" stroke-width=".4" d="M7.4 22.2 20 11.4l12.6 10.8c-.8.8-2.2.7-3.3.1-1.3-.7-2.7.4-4.1.3-1.4-.1-2.9-1-4.2-.4-1.4.6-3-.5-4.4.1-1.2.5-2.7.9-4.2.2-1.1-.5-2.2-.8-3.4-.3-.6.3-1.2.3-1.6 0z"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M17.2 33.5V26a2.8 2.8 0 0 1 5.6 0v7.5z"/>
    <circle cx="21.4" cy="29.6" r=".65" fill="#f2c94c"/>
    <rect x="11.2" y="25.2" width="4" height="4" rx=".5" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="#fdfaf0" stroke-width=".55" d="M13.2 25.2v4M11.2 27.2h4"/>
    <rect x="24.8" y="25.2" width="4" height="4" rx=".5" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="#fdfaf0" stroke-width=".55" d="M26.8 25.2v4M24.8 27.2h4"/>`;
}

function houseFamily() {
  // Warm storybook half-timbered family cottage (4 people, default).
  return `
    <ellipse cx="21.5" cy="35.8" rx="16" ry="3.8" fill="#1e231e" opacity=".2"/>
    <path fill="#c9be9e" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round" d="M15.5 33.2h9v4.2h-9z"/>
    ${fence(3.5, 31.2, 5)}${fence(30.5, 31.2, 5)}
    <rect x="8.2" y="19" width="23.6" height="15" rx="1" fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="20" y="19" width="11.8" height="15" fill="#e5d7ba"/>
    ${timberCross(8.2, 19, 6.8, 12)}${timberCross(25, 19, 6.8, 12)}
    <rect x="8.2" y="31.3" width="23.6" height="2.7" fill="#a89e8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="24.5" y="7.5" width="4.5" height="8.5" rx=".5" fill="#b85d4b" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="23.6" y="6.8" width="6.3" height="2" rx=".5" fill="#9a4a3a" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <g class="chimney-puff">
      <circle cx="26.8" cy="4.8" r="1.5" fill="#fff" opacity=".75"/>
      <circle cx="29.1" cy="3.1" r="1.1" fill="#fff" opacity=".52"/>
    </g>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M4.6 20.5 20 7.5l15.4 13a1.2 1.2 0 0 1-.8 2.2H5.4a1.2 1.2 0 0 1-.8-2.2z"/>
    <path fill="#000" opacity=".17" d="M20 7.5 35.4 20.5a1.2 1.2 0 0 1-.8 2.2H20z"/>
    <path fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".75" d="M13.5 13h13M9.8 16.2h20.4M6.8 19.4h26.4M5.4 21.6h29.2"/>
    <path fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".9" stroke-linecap="round" d="M7 19.4 20 8.8"/>
    <path class="snow-cap" fill="#f7fbff" stroke="#bfd3dc" stroke-width=".4" d="M5.2 20.2 20 7.8l14.8 12.4c-.9.9-2.4.7-3.6.1-1.5-.8-3 .4-4.7.2-1.7-.2-3.2-1-4.8-.3-1.6.7-3.3-.6-5 .1-1.5.6-3.1.8-4.8.1-1.3-.5-2.7-.8-4.1-.2-.9.4-1.7.5-2.6 0z"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M16.8 34V25.6a3.2 3.2 0 0 1 6.4 0V34z"/>
    <rect x="18.2" y="26.5" width="3.6" height="2.4" rx=".4" fill="#ffe6a0"/>
    <circle cx="21.7" cy="30.2" r=".75" fill="#f2c94c"/>
    <rect x="10.2" y="23.2" width="4.8" height="4.8" rx=".6" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="#fdfaf0" stroke-width=".6" d="M12.6 23.2v4.8M10.2 25.6h4.8"/>
    <rect x="25" y="23.2" width="4.8" height="4.8" rx=".6" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="#fdfaf0" stroke-width=".6" d="M27.4 23.2v4.8M25 25.6h4.8"/>
    <rect x="9.8" y="28" width="5.6" height="1.9" rx=".5" fill="#7c5432" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="11.2" cy="28.1" r=".85" fill="#eb7c8e"/>
    <circle cx="13.8" cy="28.1" r=".85" fill="#f2cf5c"/>
    <circle cx="7.4" cy="32.6" r="2.7" fill="var(--leaf-mid, #539547)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="32.6" cy="32.6" r="2.5" fill="var(--leaf-dark, #3b763b)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>`;
}

function houseTownhouse() {
  // Tall storybook half-timbered townhouse (6 people, 1 park boost).
  return `
    <ellipse cx="21.5" cy="36" rx="16" ry="3.8" fill="#1e231e" opacity=".2"/>
    <rect x="6.8" y="13" width="26.4" height="21.5" rx="1" fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="20" y="13" width="13.2" height="21.5" fill="#e5d7ba"/>
    <path stroke="#6b492b" stroke-width=".95" d="M6.8 22.8h26.4M14.5 13v21.5M25.5 13v21.5M6.8 17.5l7.7 5.3M33.2 17.5l-7.7 5.3"/>
    <rect x="6.8" y="31.8" width="26.4" height="2.7" fill="#a89e8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M4.2 14 20 4.2 35.8 14a1.1 1.1 0 0 1-.7 2.1H4.9a1.1 1.1 0 0 1-.7-2.1z"/>
    <path fill="#000" opacity=".17" d="M20 4.2 35.8 14a1.1 1.1 0 0 1-.7 2.1H20z"/>
    <path fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".75" d="M13 8.6h14M8.5 11.4h23M5.4 14.3h29.2"/>
    <path class="snow-cap" fill="#f7fbff" stroke="#bfd3dc" stroke-width=".4" d="M4.8 13.8 20 4.6l15.2 9.2c-1 .8-2.5.6-3.7.1-1.6-.7-3.1.4-4.8.2-1.7-.2-3.3-.9-4.9-.3-1.7.6-3.4-.5-5.1.1-1.5.5-3.2.7-4.9.1-1.4-.4-2.8-.7-4.3-.2-.9.3-1.8.4-2.7 0z"/>
    <rect x="9.4" y="16.5" width="4.4" height="4.4" rx=".5" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="17.8" y="16.5" width="4.4" height="4.4" rx=".5" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="26.2" y="16.5" width="4.4" height="4.4" rx=".5" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="9.4" y="25.8" width="4.4" height="4.4" rx=".5" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="26.2" y="25.8" width="4.4" height="4.4" rx=".5" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M16.8 34.5V26a3.2 3.2 0 0 1 6.4 0v8.5z"/>
    <circle cx="21.5" cy="30.5" r=".7" fill="#f2c94c"/>
    <rect x="15.2" y="24" width="9.6" height="2" rx=".7" fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="6.2" cy="32.8" r="2.7" fill="var(--leaf-mid, #539547)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="33.8" cy="32.8" r="2.7" fill="var(--leaf-dark, #3b763b)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>`;
}

function houseVilla() {
  // Grand European twin-gable manor (8 people, max park boost).
  return `
    <ellipse cx="21.5" cy="36.4" rx="17.2" ry="3.8" fill="#1e231e" opacity=".2"/>
    <rect x="4.8" y="15" width="30.4" height="20" rx="1.2" fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="20" y="15" width="15.2" height="20" fill="#e5d7ba"/>
    <path stroke="#6b492b" stroke-width=".9" d="M4.8 23.8h30.4M13.5 15v20M26.5 15v20"/>
    <rect x="4.8" y="32.2" width="30.4" height="2.8" fill="#a89e8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M10 10.5h20V16H10z"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M2.6 16.2 12 7l9.4 9.2zM18.6 16.2 28 7l9.4 9.2z"/>
    <path fill="#000" opacity=".17" d="M28 7l9.4 9.2H28zM20 10.5h10V16H20z"/>
    <path fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".7" d="M6 13.5h12M22 13.5h12"/>
    <rect x="16" y="4.5" width="8" height="6.2" rx=".7" fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M14.2 5.5 20 1.6l5.8 3.9z"/>
    <path class="snow-cap" fill="#f7fbff" d="M14.8 5.2 20 2l5.2 3.2c-1.7.7-3.4.2-5.2.3-1.8.1-3.5.4-5.2-.3zM3.8 15.6 12 7.4l4.5 4.5-3.2 1.2-9.5 2.5zm19.7-3.7L28 7.4l8.2 8.2-9.5-2.5z"/>
    <circle cx="20" cy="7.6" r="1.8" fill="#ffe699" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="7.8" y="18" width="4.8" height="4.4" rx=".5" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="17.6" y="18" width="4.8" height="4.4" rx=".5" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="27.4" y="18" width="4.8" height="4.4" rx=".5" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="7.8" y="26.2" width="4.8" height="4.6" rx=".5" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="27.4" y="26.2" width="4.8" height="4.6" rx=".5" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M16.2 35V26.4a3.8 3.8 0 0 1 7.6 0V35z"/>
    <path stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M20 26.2V35"/>
    <circle cx="18.9" cy="30.8" r=".65" fill="#f2c94c"/>
    <circle cx="21.1" cy="30.8" r=".65" fill="#f2c94c"/>
    <circle cx="5.2" cy="33.4" r="2.7" fill="var(--leaf-mid, #539547)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="34.8" cy="33.4" r="2.7" fill="var(--leaf-dark, #3b763b)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>`;
}

function apartment() {
  // Multi-story European brick-and-cream apartment block with mansard roof.
  return `
    <ellipse cx="21.5" cy="36.4" rx="16.5" ry="3.6" fill="#1e231e" opacity=".2"/>
    <rect x="5.2" y="33" width="29.6" height="3" rx=".8" fill="#bfb49b" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="7" y="7" width="26" height="27.5" rx=".9" fill="#efe2c4" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="20" y="7" width="13" height="27.5" fill="#ddcbae"/>
    <rect x="7" y="31.5" width="26" height="3" fill="#a89e8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M5.4 7.5 8 2.6h24l2.6 4.9z"/>
    <path fill="#000" opacity=".17" d="M20 2.6h12l2.6 4.9H20z"/>
    <path fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".7" d="M6.8 5.2h26.4"/>
    <rect class="snow-cap" x="6" y="2.1" width="28" height="1.8" rx=".8" fill="#f7fbff"/>
    <rect x="11" y="3.8" width="2.6" height="2.4" rx=".4" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="18.7" y="3.8" width="2.6" height="2.4" rx=".4" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="26.4" y="3.8" width="2.6" height="2.4" rx=".4" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="#8f7a5f" stroke-width=".7" d="M7 13.5h26M7 20h26M7 26.5h26"/>
    ${[9.2, 15, 20.8, 26.6].map((wx) => `
      <rect x="${wx}" y="8.8" width="3.8" height="3.6" rx=".4" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="${wx}" y="15.2" width="3.8" height="3.6" rx=".4" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="${wx}" y="21.6" width="3.8" height="3.6" rx=".4" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>`).join('')}
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M16.6 34.5V28a3.4 3.4 0 0 1 6.8 0v6.5z"/>
    <rect x="9.2" y="28" width="4.6" height="3.6" rx=".5" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="26.2" y="28" width="4.6" height="3.6" rx=".5" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="6.2" cy="33.2" r="2.4" fill="var(--leaf-mid, #539547)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="33.8" cy="33.2" r="2.4" fill="var(--leaf-dark, #3b763b)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>`;
}

function shop() {
  // Storybook bakery & corner shop with shingled gable, half-timbering, crates, and striped awning.
  return `
    <ellipse cx="21.5" cy="36" rx="16.8" ry="3.6" fill="#1e231e" opacity=".2"/>
    <rect x="3.5" y="32" width="33" height="4" rx="1" fill="#d8ccb0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="5.8" y="10" width="28.4" height="24" rx="1" fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="21" y="10" width="13.2" height="24" fill="#e5d7ba"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M4.2 10.5 11 4.5h18l6.8 6z"/>
    <path fill="none" stroke="#000" stroke-opacity=".22" stroke-width=".75" d="M7.5 7.6h25"/>
    <rect class="snow-cap" x="5.2" y="4" width="29.6" height="2.2" rx="1" fill="#f7fbff"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M3.2 13.5h33.6v6a4.2 4.2 0 0 1-8.4 0 4.2 4.2 0 0 1-8.4 0 4.2 4.2 0 0 1-8.4 0 4.2 4.2 0 0 1-8.4 0z"/>
    <path fill="#fdfaf0" d="M11.6 13.5h4.2v6a2.1 2.1 0 0 1-4.2 0zM20 13.5h4.2v6a2.1 2.1 0 0 1-4.2 0zM28.4 13.5h4.2v6a2.1 2.1 0 0 1-4.2 0z"/>
    <rect x="8.2" y="23.5" width="13.4" height="7.8" rx=".7" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="12.2" cy="29.2" r="1.5" fill="#e88a3e"/>
    <circle cx="15.5" cy="29.2" r="1.4" fill="#f2cf5c"/>
    <circle cx="18.6" cy="29.3" r="1.3" fill="#c95b45"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M24.2 34V24a3.2 3.2 0 0 1 6.4 0v10z"/>
    <rect x="25.5" y="25.2" width="3.8" height="3.2" rx=".4" fill="#ffe6a0"/>
    <circle cx="29.3" cy="30" r=".65" fill="#f2c94c"/>
    <path stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M2 20.5h3.2M3.6 20.5v.8"/>
    <rect x="2.2" y="21.3" width="4.2" height="3.4" rx=".5" fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="4.3" cy="23" r=".9" fill="#ffe6a0"/>
    <rect x="3.4" y="31.5" width="4.2" height="3.4" rx=".6" fill="#b88652" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="${INK}" stroke-width="0.68" stroke-linejoin="round" d="M3.4 33.2h4.2"/>
    <ellipse cx="33.5" cy="33" rx="2.4" ry="2.8" fill="#9c6a3d" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="none" stroke="#5b4634" stroke-width=".5" d="M31.3 32h4.4M31.3 34h4.4"/>
    <circle cx="5.5" cy="30.6" r="1.8" fill="var(--leaf-mid, #539547)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>`;
}

function factory() {
  // Warm stone-and-brick European workshop with sawtooth roof, arch windows, and friendly steam.
  return `
    <ellipse cx="21.5" cy="36" rx="17.2" ry="3.6" fill="#1e231e" opacity=".2"/>
    <rect x="3.5" y="32" width="33" height="3.6" rx=".8" fill="#a89e8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <g class="steam">
      <circle cx="30" cy="4.6" r="2.6" fill="#fff" opacity=".86"/>
      <circle cx="33.6" cy="3" r="2" fill="#fff" opacity=".7"/>
      <circle cx="27.6" cy="6.8" r="1.8" fill="#fff" opacity=".78"/>
    </g>
    <rect x="25.2" y="6.8" width="6.8" height="16.5" rx=".6" fill="#9c5a44" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="29" y="6.8" width="3" height="16.5" fill="#7c4331"/>
    <rect x="24.6" y="6.8" width="8" height="3.2" rx=".4" fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="25.2" y="13" width="6.8" height="1.8" fill="#e5d7ba"/>
    <path fill="#b8a58e" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M4.6 34V19.5l8.2-6.5v6.5l8.2-6.5v6.5h14.4V34z"/>
    <path fill="#9d8b75" d="M21 19.5h14.4V34H21z"/>
    <path stroke="#7d6d5a" stroke-width=".55" d="M4.6 25h16.4M4.6 29h16.4"/>
    <path class="snow-cap" fill="#f7fbff" d="M5 19.3 12.8 13.2v1.8l-7 5.4zm8.2 0 7.8-6.1v1.8l-7 5.4zm8 0h14v1.6h-14z"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M4.6 31h30.8v3.2H4.6z"/>
    <path fill="#6f9aa8" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M7.2 19.8l4.6-3.6v3.6zM15.4 19.8l4.6-3.6v3.6z"/>
    <path fill="#ffe188" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M7.6 28.6V24.8a2.3 2.3 0 0 1 4.6 0v3.8zM14.4 28.6V24.8a2.3 2.3 0 0 1 4.6 0v3.8z"/>
    <path fill="#5c4b3c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M22.8 34V25.5a4.5 4.5 0 0 1 9 0V34z"/>
    <path stroke="#8f7d68" stroke-width=".8" d="M23.6 28h7.4M23.6 30.8h7.4"/>
    <circle cx="27.3" cy="21" r="2.2" fill="#d99b1e" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="27.3" cy="21" r=".7" fill="${INK}"/>`;
}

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

function school() {
  // Storybook bell-tower schoolhouse with stone base, arched door, clock face, and flagpole.
  return `
    <ellipse cx="21.5" cy="36" rx="17" ry="3.6" fill="#1e231e" opacity=".2"/>
    <rect x="3.8" y="32" width="32.4" height="3.5" rx=".8" fill="#bfb49b" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    ${fence(3, 30.2, 4)}${fence(32, 30.2, 4)}
    <rect x="15.2" y="4.8" width="9.6" height="10.2" rx=".7" fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M13.2 7 20 1.8l6.8 5.2a.9.9 0 0 1-.6 1.6H13.8a.9.9 0 0 1-.6-1.6z"/>
    <path class="snow-cap" fill="#f7fbff" d="M14 6.8 20 2.3l6 4.5c-1.8.6-3.9.2-6 .3-2.1.1-4.2.4-6-.3z"/>
    <circle cx="20" cy="11.2" r="2.3" fill="#ffe9a6" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round" d="M20 11.2V9.7M20 11.2l1.1.7"/>
    <rect x="5.2" y="17" width="29.6" height="16.5" rx="1" fill="#eddabf" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="20" y="17" width="14.8" height="16.5" fill="#dcc6a6"/>
    <rect x="5.2" y="31" width="29.6" height="2.5" fill="#a89e8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M3.2 18 20 10.8l16.8 7.2a.9.9 0 0 1-.4 1.8H3.6a.9.9 0 0 1-.4-1.8z"/>
    <path fill="#000" opacity=".16" d="M20 10.8l16.8 7.2a.9.9 0 0 1-.4 1.8H20z"/>
    <path fill="none" stroke="#000" stroke-opacity=".2" stroke-width=".7" d="M10 15.2h20M5.8 18.2h28.4"/>
    <path class="snow-cap" fill="#f7fbff" d="M4 17.8 20 11.2l16 6.6c-1.4.8-3.4.3-5.2.2-1.8-.1-3.5-.7-5.4-.1-1.9.6-3.7-.3-5.4-.1-1.8.2-3.5.6-5.4 0-1.9-.6-3.7.4-5.4-.1-1.7-.4-3.6.5-5.2.1z"/>
    <path fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M7.8 27.6v-3.2a2.2 2.2 0 0 1 4.4 0v3.2zM27.8 27.6v-3.2a2.2 2.2 0 0 1 4.4 0v3.2z"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M16.4 33.5V25a3.6 3.6 0 0 1 7.2 0v8.5z"/>
    <rect x="18" y="25.5" width="4" height="3" rx=".5" fill="#ffe6a0"/>
    <path stroke="#5d6470" stroke-width="1" stroke-linecap="round" d="M33.8 10v23.5"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M33.8 10.5l4.2 1.8-4.2 1.8z"/>`;
}

function windmill() {
  // Traditional stone European windmill with golden wheat rows, fence, and lattice sails.
  return `
    <ellipse cx="21.5" cy="35.6" rx="14" ry="3.4" fill="#1e231e" opacity=".2"/>
    <path fill="#e3be58" stroke="${INK}" stroke-width="0.68" stroke-linejoin="round" d="M4.5 31.5h11v4.2h-11zM24.5 31.5h11v4.2h-11z"/>
    <path stroke="#b68c2e" stroke-width=".6" d="M6.5 31.6v4M9.5 31.6v4M12.5 31.6v4M27 31.6v4M30 31.6v4M33 31.6v4"/>
    ${fence(3.5, 29, 5)}${fence(30.5, 29, 5)}
    <path fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M15.6 34.4 17.8 12.6h4.4l2.2 21.8z"/>
    <path fill="#ddd0b2" d="M20 12.6h2.2l2.2 21.8H20z"/>
    <path stroke="#bfb398" stroke-width=".45" d="M17.2 20h5.6M16.5 26.5h7"/>
    <rect x="14.8" y="31.8" width="10.4" height="2.8" rx=".7" fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M18.4 31.8v-4a1.6 1.6 0 0 1 3.2 0v4z"/>
    <circle cx="20" cy="21" r="1.4" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M16.6 13.4a3.4 3.4 0 0 1 6.8 0z"/>
    <g class="blades">
      <path fill="#f7eed8" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M20 13 18 2.6c.6-.5 2.2-.5 2.8 0L20 13z"/>
      <path fill="#f7eed8" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M20 13 29.8 17.8c.2.8-.5 2-1.2 2L20 13z"/>
      <path fill="#f7eed8" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M20 13 11.4 19.8c-.8-.1-1.4-1.2-.9-2L20 13z"/>
      <path stroke="#9c7348" stroke-width=".45" d="M18.8 6h1.6M24.2 15.8l-.8 1.2M15.4 15.8l.9 1.2"/>
    </g>
    <circle cx="20" cy="13" r="2.1" fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>`;
}

// Mill house with its wheel in a stream on the right. CSS mirrors it when the river is on the left.
function waterwheel() {
  const spokes = [0, 45, 90, 135].map((turn) => `<path transform="rotate(${turn} 28 23)" d="M28 13v20"/>`).join('');
  const paddles = [0, 45, 90, 135, 180, 225, 270, 315]
    .map((turn) => `<rect x="25.9" y="11.4" width="4.2" height="2.6" rx=".6" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round" transform="rotate(${turn} 28 23)"/>`).join('');
  return `<g class="mill">
    <ellipse cx="17.5" cy="35.4" rx="14" ry="3.2" fill="#1e231e" opacity=".2"/>
    <path fill="var(--river-edge, #569ab8)" d="M18 30.5h22v7H20.5a3.5 3.5 0 0 1-2.5-3.5z"/>
    <path fill="var(--river-fill, #70b2ce)" d="M20 31.8h20v4.4H22a2.4 2.4 0 0 1-2-2.4z"/>
    <rect x="4" y="17" width="18" height="17" rx="1.2" fill="url(#wall-wash)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="13" y="17" width="9" height="17" rx="1" fill="#e1d4b6"/>
    ${timberCross(4.8, 18.2, 16.4, 9.8)}
    <path fill="#a99f8c" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M4 29h18v5H4z"/>
    <path stroke="#756b5a" stroke-width=".65" d="M4 31.5h18M8 29v2.5M14 29v2.5M11 31.5V34M18 31.5V34"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M2 18.2 13 7l11 11.2a1 1 0 0 1-.7 1.7H2.7a1 1 0 0 1-.7-1.7z"/>
    <path fill="#000" opacity=".16" d="M13 7l11 11.2a1 1 0 0 1-.7 1.7H13z"/>
    <path fill="none" stroke="#fff" opacity=".16" stroke-width=".55" d="M7.5 13h11M5.2 15.8h15.6M3.2 18.4h19.6"/>
    <path class="snow-cap" fill="#f7fbff" d="M2.6 17.8 13 7.2l10.4 10.6c-1.7.7-3.3-.4-5-.1-1.9.3-3.6.5-5.4-.1-1.8.6-3.5-.3-5.2.1-1.8.3-3.4.7-5.2.1z"/>
    <path fill="#f7cf55" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M13.8 11 10.4 15.6h2.2l-.8 3.3 3.6-4.7h-2.3z"/>
    <rect x="6" y="22.5" width="5.4" height="11.5" rx=".9" fill="#7d4f2d" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="10.2" cy="28.6" r=".6" fill="#f7d56c"/>
    <g class="wheel">
      <g fill="#8b6240">${paddles}</g>
      <circle cx="28" cy="23" r="9.2" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
      <circle cx="28" cy="23" r="9.2" fill="none" stroke="#7a5030" stroke-width="1.6"/>
      <circle cx="28" cy="23" r="5.4" fill="none" stroke="#a9784f" stroke-width="1"/>
      <g stroke="#a9784f" stroke-width="1.4">${spokes}</g>
    </g>
    <circle cx="28" cy="23" r="2.1" fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--river-fill, #70b2ce)" opacity=".82" d="M21 32.6q3.5-1.6 7 0t7 0v2.6H21z"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".8" d="M23 33.4c1.6-.8 3-.8 4.6 0M32 34.6c1.4-.7 2.6-.7 4 0"/>
  </g>`;
}

// The farm and the mine leave the front of the tile open, so the ground below stays in view.
function farm() {
  return `
    <ellipse cx="21.5" cy="32.8" rx="16" ry="3.4" fill="#1e231e" opacity=".2"/>
    ${fence(2, 28.5, 4)}
    <rect x="27" y="11" width="8" height="20.5" rx="1.2" fill="#d9d1c0" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="31" y="11" width="4" height="20.5" rx="1" fill="#bfb6a4"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M26.4 12.4a4.6 5.4 0 0 1 9.2 0z"/>
    <path stroke="#8f8675" stroke-width=".75" d="M27 17.5h8M27 23.5h8M27 28h8"/>
    <path fill="#b24e38" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M5 31.5V18l5-6.5h8L23 18v13.5z"/>
    <path fill="#000" opacity=".13" d="M14 11.5h4L23 18v13.5h-9z"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M3.4 18.6 9.4 10h9.2l6 8.6-1.8 1.2-5.2-7.4h-7.2l-5.2 7.4z"/>
    <path class="snow-cap" fill="#f7fbff" d="M7.6 12.6 9.4 10h9.2l1.8 2.6c-2 .7-4-.2-6.4 0-2.3.2-4.4.7-6.4 0z"/>
    <rect x="11.7" y="14.8" width="4.6" height="3.8" rx=".6" fill="#ffe6a0" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="9.5" y="21.5" width="9" height="10" fill="#823424" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path stroke="#ebe0c7" stroke-width=".95" d="M9.5 21.5l9 10M18.5 21.5l-9 10M9.5 21.5h9v10"/>
    <rect x="21.5" y="27.5" width="6.5" height="4.5" rx="1.4" fill="#e5be4f" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="#a88326" stroke-width=".75" d="M23.5 27.6v4.3M26 27.6v4.3"/>`;
}

function mine() {
  return `
    <ellipse cx="21.5" cy="32.8" rx="16.5" ry="3.4" fill="#1e231e" opacity=".2"/>
    <path fill="#9d9383" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M3.5 31.5 8 20l6-4.5L20 9l7.5 5 4.5 7 4.5 10.5z"/>
    <path fill="#000" opacity=".14" d="M20 9l7.5 5 4.5 7 4.5 10.5H24z"/>
    <path fill="#fff" opacity=".2" d="M8 20l6-4.5L20 9l-3 9-8 5z"/>
    <path fill="none" stroke="${INK}" opacity=".35" stroke-width=".55" d="M8 22l4 2M24 18l5 3M11 26l3 2"/>
    <path class="snow-cap" fill="#f7fbff" d="M14 15.5 20 9l7.5 5c-1.8 1.3-3.5-.3-5.5.6-2.5 1.1-5 1.7-8 .9z"/>
    <path fill="#332c24" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M12 31.5V24a7 6 0 0 1 14 0v7.5z"/>
    <path fill="none" stroke="#7d5332" stroke-width="2.2" d="M12 31.5V21.5M26 31.5V21.5"/>
    <path fill="none" stroke="${INK}" stroke-width="0.68" stroke-linejoin="round" d="M10.9 31.5V21.5M27.1 31.5V21.5"/>
    <rect x="9.5" y="19.2" width="19" height="3.2" rx=".7" fill="#a27147" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="14" y="14.8" width="10" height="4" rx=".9" fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="19" cy="24.6" r="1.3" fill="#ffe188"/>
    <path stroke="#6f6a60" stroke-width="1" d="M14 33.5h22M16 31.8v2.6M21 31.8v2.6M26 31.8v2.6M31 31.8v2.6"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M25.5 26h10l-1.4 6h-7.2z"/>
    <path fill="#4a433b" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M26 26l1.8-2.2 2.4-.9 2.2 1 2.6 2.1z"/>
    <circle cx="28.3" cy="32.7" r="1.4" fill="#4b4740" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>
    <circle cx="33" cy="32.7" r="1.4" fill="#4b4740" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>`;
}

function bank() {
  // Stone guildhall/bank with arched columns and a gold coin emblem.
  return `
    <ellipse cx="21.5" cy="35.8" rx="17" ry="3.6" fill="#1e231e" opacity=".2"/>
    <rect x="3" y="32.6" width="34" height="3" rx=".9" fill="#c7bea8" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="5" y="30.4" width="30" height="2.6" rx=".7" fill="#ded5bf" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="6.5" y="16" width="27" height="14.6" fill="#efe6cf" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <rect x="20" y="16" width="13.5" height="14.6" fill="#dfd5bc"/>
    <path stroke="#c0b49b" stroke-width=".45" d="M6.5 20.5h27M6.5 25.5h27"/>
    <rect x="17" y="21" width="6" height="9.6" rx=".8" fill="#7d4f2d" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="#4f321c" stroke-width=".7" d="M20 21v9.6"/>
    <rect x="11.6" y="20.5" width="3.4" height="6" rx=".5" fill="var(--win, #9bd5eb)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="25" y="20.5" width="3.4" height="6" rx=".5" fill="var(--win, #9bd5eb)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="#fbf6e9" stroke-width="2.6" d="M8.8 17.5v13M31.2 17.5v13"/>
    <path stroke="#fbf6e9" stroke-width="1.7" d="M16 17.5v13M24 17.5v13"/>
    <path stroke="${INK}" opacity=".55" stroke-width=".55" d="M10.1 17.5v13M16.8 17.5v13M24.8 17.5v13M32.5 17.5v13"/>
    <rect x="4.5" y="15" width="31" height="3" rx=".7" fill="#d3c9b2" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M3.4 14 20 4l16.6 10a.9.9 0 0 1-.5 1.6H3.9a.9.9 0 0 1-.5-1.6z"/>
    <path fill="#000" opacity=".15" d="M20 4l16.6 10a.9.9 0 0 1-.5 1.6H20z"/>
    <path class="snow-cap" fill="#f7fbff" d="M4 13.7 20 4.2l16 9.5c-1.6.7-3.2.1-4.8-.6L20 6.6 8.8 13.1c-1.6.7-3.2 1.3-4.8.6z"/>
    <circle cx="20" cy="11.4" r="3.2" fill="#f5c948" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <circle cx="20" cy="11.4" r="1.5" fill="none" stroke="#9e6d08" stroke-width=".7"/>`;
}

// Three long blades around 0,0. CSS spins them.
const rotor = `<g class="rotor" fill="#fff" stroke="#a9b7c3" stroke-width=".5">${[0, 120, 240]
  .map((turn) => `<path transform="rotate(${turn})" d="M-1.1 0C-1.9-4-1-9 0-12.5 1-9 1.5-4 1.1 0z"/>`).join('')}</g>`;

const bolt = (x, y) => `<path transform="translate(${x} ${y})" fill="#f7cf55" stroke="#a87800" stroke-width=".7" stroke-linejoin="round" d="M.8-4-2.6.6h2.2l-.8 3.3L2.4-.8H.1z"/>`;

// One giant turbine between two small ones, on a power station.
function megaturbine() {
  const turbine = (x, y, size, foot) => `
    <path fill="#e9ecef" d="M${x - 0.8 * size} ${y}h${1.6 * size}l${size} ${foot - y}h${-3.6 * size}z"/>
    <path fill="#c3ccd4" d="M${x} ${y}h${0.8 * size}l${size} ${foot - y}H${x}z"/>
    <g transform="translate(${x} ${y}) scale(${size})">${rotor}<circle r="1.9" fill="var(--city)" stroke="#fff" stroke-width=".7"/></g>`;
  return `
    <ellipse cx="21.5" cy="35.8" rx="17" ry="3.4" fill="#1e231e" opacity=".2"/>
    ${turbine(6.5, 20, 0.5, 34)}${turbine(33.5, 20, 0.5, 34)}${turbine(20, 13.5, 1.05, 31)}
    <rect x="11" y="27" width="18" height="8" rx="1.3" fill="#fffaf0"/>
    <rect x="20" y="27" width="9" height="8" rx="1.1" fill="#e6dfce"/>
    <rect x="10" y="25.6" width="20" height="2.8" rx="1" fill="var(--city)"/>
    <rect class="snow-cap" x="10.3" y="24.9" width="19.4" height="1.5" rx=".7" fill="#f7fbff"/>
    <rect x="12.6" y="30" width="3" height="2.8" rx=".5" fill="var(--win, #9bd5eb)"/>
    <rect x="24.4" y="30" width="3" height="2.8" rx=".5" fill="var(--win, #9bd5eb)"/>
    ${bolt(20, 31.7)}`;
}

// Power station with a big steel wheel. It faces the river the same way as the water wheel.
function hydroplant() {
  const spokes = [0, 30, 60, 90, 120, 150].map((turn) => `<path transform="rotate(${turn} 28 23)" d="M28 13v20"/>`).join('');
  const paddles = Array.from({ length: 12 }, (_, i) => i * 30)
    .map((turn) => `<rect x="26.2" y="10.6" width="3.6" height="3" rx=".6" transform="rotate(${turn} 28 23)"/>`).join('');
  return `<g class="mill">
    <ellipse cx="18.5" cy="35.6" rx="16" ry="3.2" fill="#1e231e" opacity=".2"/>
    <path fill="var(--river-edge, #59b2d4)" d="M16 30h24v8H19a3.5 3.5 0 0 1-3-3.5z"/>
    <path fill="var(--river-fill, #70c7e6)" d="M18 31.4h22v5.2H21a2.4 2.4 0 0 1-3-2.4z"/>
    <path stroke="#7d8490" stroke-width="1.1" stroke-linecap="round" fill="none" d="M6 13V3M2.8 5h6.4M3.6 7.6h4.8M17 13V3M13.8 5h6.4M14.6 7.6h4.8"/>
    <path stroke="#5d6470" stroke-width=".6" fill="none" d="M2.8 5q8.7 4 17.4 0M3.6 7.6q7.9 3.4 15.8 0"/>
    <rect x="1.5" y="13" width="20.5" height="21.5" rx="1.3" fill="#dfe4e8"/>
    <rect x="12" y="13" width="10" height="21.5" rx="1.1" fill="#c6ced5"/>
    <rect x=".8" y="11.4" width="22" height="3.6" rx="1" fill="var(--city)"/>
    <rect class="snow-cap" x="1" y="10.6" width="21.6" height="1.7" rx=".8" fill="#f7fbff"/>
    <path fill="#9aa3ac" d="M1.5 30h20.5v4.5H1.5z"/>
    <rect x="3.4" y="23.6" width="3.6" height="4" rx=".6" fill="#ffe7a6" stroke="#fff" stroke-width=".7"/>
    <rect x="8.8" y="23.6" width="3.6" height="4" rx=".6" fill="#ffe7a6" stroke="#fff" stroke-width=".7"/>
    ${bolt(8, 19.2)}
    <g class="wheel">
      <g fill="#4f7f9c">${paddles}</g>
      <circle cx="28" cy="23" r="9.6" fill="none" stroke="#5d6f7d" stroke-width="2.2"/>
      <circle cx="28" cy="23" r="5.4" fill="none" stroke="#8fa1ae" stroke-width="1.2"/>
      <g stroke="#8fa1ae" stroke-width="1.2">${spokes}</g>
    </g>
    <circle cx="28" cy="23" r="2.6" fill="var(--city)" stroke="#fff" stroke-width=".9"/>
    <path fill="var(--river-fill, #70c7e6)" opacity=".8" d="M19 32.6q3.5-1.6 7 0t7 0 7 0v2.8H19z"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1.1" stroke-linecap="round" fill="none" opacity=".9" d="M21 33.4c1.6-.8 3-.8 4.6 0M31 34.4c1.4-.7 2.6-.7 4 0"/>
  </g>`;
}

// Like the farm and the mine, these leave the front of the tile open.
function deepmine() {
  return `
    <ellipse cx="21.5" cy="32.8" rx="17.5" ry="3.4" fill="#1e231e" opacity=".2"/>
    <path fill="#a39a8c" d="M2.5 31.5 7 22l6-4 7-3 8 3 5 5 4.5 8.5z"/>
    <path fill="#000" opacity=".12" d="M20 15l8 3 5 5 4.5 8.5H24z"/>
    <path class="snow-cap" fill="#f7fbff" d="M13 18l7-3 8 3c-2 1.2-3.6-.2-5.6.5-3 1-6 .9-9.4-.5z"/>
    <path fill="none" stroke="#5d6470" stroke-width="2" stroke-linecap="round" d="M11 31 17.5 6.5h5L29 31"/>
    <path fill="none" stroke="#7d8490" stroke-width="1.1" d="M16 12.5h8M14.6 18h10.8M16 12.5l9.4 5.5M24 12.5 14.6 18"/>
    <path stroke="#3b3631" stroke-width=".8" d="M20 6.5V26"/>
    <path fill="#3b3631" d="M13.4 31.5V26a6.6 5 0 0 1 13.2 0v5.5z"/>
    <path fill="var(--city)" d="M13.8 6.8 20 1l6.2 5.8z"/>
    <circle cx="20" cy="9" r="3.4" fill="#f7cf55" stroke="#8a6a1c" stroke-width="1"/>
    <circle cx="20" cy="9" r="1" fill="#8a6a1c"/>
    <rect x="13.4" y="20.6" width="13.2" height="3.4" rx=".9" fill="var(--city)"/>
    <circle cx="16.4" cy="27.2" r="1.1" fill="#ffe188"/>
    <circle cx="23.6" cy="27.2" r="1.1" fill="#ffe188"/>
    <path stroke="#7d8490" stroke-width="1" d="M3 34h34M6 32.4V35M11 32.4V35M16 32.4V35M21 32.4V35M26 32.4V35M31 32.4V35"/>
    ${[4.5, 26].map((x) => `
      <path fill="#4a4642" d="M${x + 0.4} 27l1.8-2.6 2.4-.9 2.4 1 2 2.5z"/>
      <path fill="var(--city)" d="M${x} 26.8h9.4l-1.3 5.4h-6.8z"/>
      <circle cx="${x + 2.6}" cy="33" r="1.3" fill="#4b4f58"/>
      <circle cx="${x + 6.8}" cy="33" r="1.3" fill="#4b4f58"/>`).join('')}`;
}

function greenhouse() {
  const plants = [18, 22.4, 26.8, 31.2, 35].map((x) => `
      <path stroke="#4f8a35" stroke-width="1" stroke-linecap="round" d="M${x} 31v-4.6"/>
      <circle cx="${x}" cy="25.8" r="1.5" fill="#6fb04a"/>
      <circle cx="${x + 0.6}" cy="27.8" r=".9" fill="#f2cc4d"/>`).join('');
  return `
    <ellipse cx="21.5" cy="32.8" rx="18" ry="3.4" fill="#1e231e" opacity=".2"/>
    <rect x="15" y="4.5" width="6.6" height="24" rx="1.3" fill="#d9dde0"/>
    <rect x="18.4" y="4.5" width="3.2" height="24" rx="1.1" fill="#bfc5ca"/>
    <path fill="var(--city)" d="M14.5 6a3.8 4.6 0 0 1 7.6 0z"/>
    <rect x="22.6" y="8.5" width="6.6" height="20" rx="1.3" fill="#d9dde0"/>
    <rect x="26" y="8.5" width="3.2" height="20" rx="1.1" fill="#bfc5ca"/>
    <path fill="var(--city)" d="M22.1 10a3.8 4.6 0 0 1 7.6 0z"/>
    <path fill="#b9503d" d="M2 31.5V18.5L6 12h6.5l4 6.5v13z"/>
    <path fill="var(--city)" d="M.7 19 5.4 10.6h7.7L17.8 19l-1.7 1-4.4-7.2H6.8L2.4 20z"/>
    <path class="snow-cap" fill="#f7fbff" d="M4.2 12.8l1.2-2.2h7.7l1.2 2.2c-1.8.6-3.4-.2-5.4 0-1.7.2-3.1.5-4.7 0z"/>
    <rect x="5.4" y="22.5" width="7.6" height="9" fill="#8f3a2b" stroke="#fff" stroke-width="1"/>
    <path stroke="#fff" stroke-width=".9" d="M5.4 22.5l7.6 9M13 22.5l-7.6 9"/>
    <path fill="#dff3f6" d="M15.5 32V22.5q0-6.5 11.2-6.5T38 22.5V32z"/>
    ${plants}
    <path fill="#a9dcea" opacity=".4" d="M15.5 32V22.5q0-6.5 11.2-6.5T38 22.5V32z"/>
    <path fill="none" stroke="#fff" stroke-width="1.2" d="M15.5 32V22.5q0-6.5 11.2-6.5T38 22.5V32M15.5 22.8H38M21 17.3V32M26.7 16v16M32.4 17.3V32"/>
    <path fill="none" stroke="#7fa9b5" stroke-width=".5" d="M15 32V22.5Q15 15.4 26.7 15.4T38.5 22.5V32"/>
    <rect x="14.8" y="30.8" width="24" height="1.8" rx=".6" fill="var(--city)"/>`;
}

function levelUpIcon() {
  return `
    <circle cx="20" cy="20" r="14" fill="#fff3cd" stroke="#c99a1e" stroke-width="2"/>
    <path fill="#3d8b47" stroke="#fff" stroke-width="1.2" stroke-linejoin="round" d="M20 9.5 29 19h-5v4.5h-8V19h-5z"/>
    <rect x="16" y="25.5" width="8" height="3.6" rx=".9" fill="#3d8b47" stroke="#fff" stroke-width="1"/>`;
}

function library() {
  // Storybook library: columned stone hall with a city-colored roof, round window, and a stack of books.
  return `
    <ellipse cx="21.5" cy="36" rx="17" ry="3.6" fill="#1e231e" opacity=".2"/>
    <rect x="4" y="32" width="32" height="3.5" rx=".8" fill="#bfb49b" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <rect x="6" y="15" width="28" height="17" rx="1" fill="#f1e6cc" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M3 15.5 20 5l17 10.5z"/>
    <circle cx="20" cy="11.4" r="2.2" fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" d="M9.5 17.5v13.5M15 17.5v13.5M25 17.5v13.5M30.5 17.5v13.5"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M17.6 32v-7.4a2.4 2.4 0 0 1 4.8 0V32z"/>
    <rect x="11" y="29.6" width="5" height="1.6" fill="#c0504d" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>
    <rect x="11.6" y="28.2" width="4.2" height="1.4" fill="#4f8fb8" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>`;
}

function clinic() {
  // Storybook clinic: friendly white building with a city-colored roof and a red cross.
  return `
    <ellipse cx="21.5" cy="36" rx="17" ry="3.6" fill="#1e231e" opacity=".2"/>
    <rect x="5" y="14" width="30" height="20.5" rx="1.2" fill="#f7f3ea" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
    <path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="M3 15 20 6l17 9z"/>
    <circle cx="20" cy="22" r="5" fill="#fff" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round"/>
    <path fill="#d9433a" d="M18.8 18.6h2.4v2.2h2.2v2.4h-2.2v2.2h-2.4v-2.2h-2.2v-2.4h2.2z"/>
    <path fill="var(--win, #6f9aa8)" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M8.5 25h5v4h-5zM26.5 25h5v4h-5z"/>
    <path fill="#7b5230" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M17.6 34.5v-5.4a2.4 2.4 0 0 1 4.8 0v5.4z"/>`;
}

function clearIcon() {
  return `
    <circle cx="20" cy="20" r="14" fill="#f7dfd6" stroke="#c85c3f" stroke-width="2"/>
    <path fill="none" stroke="#b3472b" stroke-width="4" stroke-linecap="round" d="M14 14l12 12M26 14 14 26"/>
    <circle cx="10.5" cy="30" r="1.8" fill="#d9cab8"/>
    <circle cx="29.5" cy="10" r="1.6" fill="#d9cab8"/>`;
}

const PICTURES = {
  house: houseFamily,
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

// Roofs in a player colour get a soft wash on top (warm light above, cool shade below). The
// gradients are defined once in index.html. Each building is drawn once and then reused.
const ROOF = /<path fill="var\(--city\)"[^>]*?\sd="([^"]+)"[^>]*\/>/g;
const washed = new Map();

// 2.5D box buildings. Each entry is the left edge, right edge, top and bottom of the front wall on
// the 40 by 40 grid, then the right slope of the roof as [ridge x, ridge y, eave x, eave y]. The
// front is squeezed a little so a wide, clearly darker side wall and a darker roof facet fit on its
// right, inside the same cell, with a slanted shadow to the bottom right and a dark strip at the foot.
const WALLS = {
  house0: [9.5, 30.5, 21, 33.5, 20, 11, 33.2, 22.5], house1: [8.2, 31.8, 19, 34, 20, 7.5, 35.4, 20.5],
  house2: [6.8, 33.2, 13, 34.5, 20, 4.2, 35.8, 14], house3: [4.8, 35.2, 15, 35, 28, 7, 37.4, 16.2],
  apartment: [7, 33, 7, 34.5, 32, 2.6, 34.6, 7.5], shop: [5.8, 34.2, 10, 34, 29, 4.5, 35.8, 10.5],
  factory: [4.6, 35.4, 19.5, 34], school: [5.2, 34.8, 17, 33.5, 20, 10.8, 36.8, 18],
  library: [6, 34, 15, 32, 20, 5, 37, 15.5], clinic: [5, 35, 14, 34.5, 20, 6, 37, 15],
  bank: [6.5, 33.5, 16, 30.6, 20, 4, 36.6, 14],
};
// One small lopsided prop per building: a side bush, a tilted awning, a barrel and so on.
const BUSH = (x, y, r, c = 'var(--leaf-mid, #539547)') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.15"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="#fff" opacity=".22"/>`;
const AWNING = (x, y, w) => `<path fill="#c9644d" stroke="${INK}" stroke-width="1.15" stroke-linejoin="round" d="M${x} ${y + 1.6}L${x + w} ${y}l.6 2.4h-${w + 0.6}z"/>`;
const BARREL = (x, y) => `<rect x="${x}" y="${y}" width="3.2" height="3.8" rx="1" fill="#9c6a3d" stroke="${INK}" stroke-width="1.15"/>`;
const LAMP = (x, y) => `<path stroke="${INK}" stroke-width="1.3" stroke-linecap="round" d="M${x} ${y + 6}V${y}"/><circle cx="${x}" cy="${y - 0.4}" r="1.1" fill="#ffe6a0" stroke="${INK}" stroke-width=".8"/>`;
const PROPS = {
  house0: BUSH(7.6, 32.6, 2.3), house1: BUSH(36.6, 33.6, 2.1, 'var(--leaf-dark, #3b763b)'),
  house2: LAMP(4.2, 28), house3: BUSH(3.4, 34, 2.3), apartment: AWNING(15.4, 26.4, 9.2),
  shop: BARREL(36.2, 30.6), factory: BARREL(1.8, 31), school: BUSH(37.2, 33.6, 2),
  library: BUSH(3.2, 33.8, 2.2), clinic: AWNING(15.6, 22.4, 8.8), bank: LAMP(37.2, 25),
};
const GROUND_SHADOW = /<ellipse cx="21\.5"[^>]*fill="#1e231e" opacity="\.2"\/>/;

function box(key, shapes) {
  const wall = WALLS[key];
  if (!wall) return shapes;
  const [xl, xr, top, bot, rx, ry, ex, ey] = wall;
  const d = 7;
  const lift = 3.2;
  // Squeeze the whole front towards the left so the right edge of the building moves in by d.
  const right = Math.max(xr, ex ?? 0);
  const x0 = 40 - right;
  const k = (right - x0 - d) / (right - x0);
  const fx = (x) => +(x0 + (x - x0) * k).toFixed(2);
  const wr = fx(xr);
  const shadow = `<path fill="rgba(30,35,30,.24)" d="M${fx(xl) + 1} ${bot}H${wr}L${wr + d} ${bot - lift}L${wr + d + 5} ${bot - lift + 3.4}L${fx(xl) + 6} ${bot + 3.4}z"/>`;
  const wallSide = `M${wr} ${top}L${wr + d} ${top - lift}V${bot - lift}L${wr} ${bot}z`;
  const side = `<path fill="#b9ad93" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="${wallSide}"/>`
    + `<path fill="url(#side-shade)" d="${wallSide}"/><path fill="#2a2420" opacity=".14" d="${wallSide}"/>`;
  let roofSide = '';
  if (ex !== undefined) {
    const facet = `M${fx(rx)} ${ry}L${fx(ex)} ${ey}L${fx(ex) + d} ${ey - lift}L${fx(rx) + d} ${ry - lift}z`;
    roofSide = `<path fill="var(--city)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" d="${facet}"/><path fill="#141a26" opacity=".34" d="${facet}"/>`;
  }
  const foot = `<rect x="${fx(xl)}" y="${bot - 1.4}" width="${wr - fx(xl)}" height="1.4" fill="#1e231e" opacity=".3"/>`;
  const front = `<g transform="translate(${+(x0 * (1 - k)).toFixed(3)} 0) scale(${+k.toFixed(4)} 1)">${shapes.replace(GROUND_SHADOW, '')}</g>`;
  return `${shadow}${side}${roofSide}${front}${foot}${PROPS[key] ?? ''}`;
}

function cached(key, make) {
  let art = washed.get(key);
  if (art === undefined) {
    art = box(key, make().replace(ROOF, (roof, d) => `${roof}<path fill="url(#roof-wash)" d="${d}"/>`));
    washed.set(key, art);
  }
  return art;
}

// Buildings in the city are stretched up from their base, so roofs and chimneys rise above the
// top of their cell (the road, park and bridge stay flat).
const TALL = new Set(['house', 'apartment', 'shop', 'factory', 'school', 'library', 'clinic', 'bank', 'windmill']);
const tall = (shapes) => `<g transform="translate(0 -10.8) scale(1 1.3)">${shapes}</g>`;

export function housePicture(people = 4) {
  const kind = people <= 2 ? 0 : people <= 4 ? 1 : people <= 6 ? 2 : 3;
  return cached(`house${kind}`, [houseCottage, houseFamily, houseTownhouse, houseVilla][kind]);
}

const buildingArt = (type) => cached(type, PICTURES[type]);

// A building on a flat map tile: taller than its cell, drawn over the rows behind it.
export function tilePicture(type, links, people = 4) {
  if (!TALL.has(type)) return picture(type, links, people);
  const shapes = type === 'house' ? housePicture(people) : buildingArt(type);
  return `<svg class="bldg" viewBox="0 0 40 40" aria-hidden="true">${tall(shapes)}</svg>`;
}

export function picture(type, links = [false, true, false, true], people = 4) {
  let shapes;
  if (type === 'road') shapes = road(links);
  else if (type === 'house') shapes = housePicture(people);
  else shapes = buildingArt(type);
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
    <path fill="rgba(30,35,30,.24)" d="M4 34.8 38.5 34.2 L47 39 L40 41.5 L22 40 L9 38z"/>
    ${peaks}
    ${PINE(left, 1, 'var(--pine-dark, #2f7d49)')}${PINE(left + (v % 2 ? -4 : 4.2), .75, 'var(--pine-mid, #459d5c)')}
    <path fill="#a2a39e" stroke="${INK}" stroke-width="1" stroke-linejoin="round" d="M${v % 3 ? 30 : 9} ${BASE + 3}l1.2-2.6 2.8-.7 1.8 1.6.3 1.7z"/>`;
  }
  return mountainArt[v];
}

export const mountainPicture = (index = 0) => `<svg viewBox="0 0 40 40" aria-hidden="true">${mountain(index)}</svg>`;
export const mountainIso = (index = 0) => `<svg class="iso-sprite mountain-sprite" viewBox="0 0 40 40" aria-hidden="true">${mountain(index)}</svg>`;

// Drawn over a park, so its owner's color stays clear when the park withers.
export const parkEdge = () => `<svg viewBox="0 0 40 40" aria-hidden="true" class="park-edge">
    <rect x="3.5" y="3.5" width="33" height="33" rx="4.5" fill="none" stroke="var(--city)" stroke-width="1.6" stroke-dasharray="4 3"/>
    <path fill="var(--city)" d="M4.5 34.2h8v2a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z"/></svg>`;

export const parkEdgeIso = () => `<svg viewBox="0 0 100 50" aria-hidden="true" class="park-edge">
    <polygon points="50,4.5 91,25 50,45.5 9,25" fill="none" stroke="var(--city)" stroke-width="2" stroke-dasharray="5 4"/></svg>`;

// Trees and flowers, each drawn upright from the spot [x, y] where it stands on a 100 by 100 tile.
// r is { a, b, c, d }: seeded random numbers in [0, 1) that make each plant a little different.
const SHADOW = 'rgba(30,35,30,.24)';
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

// Props for tiles with nothing on them: most get something small, so no stretch of grass looks bare.
const EMPTY_SPOTS = [[24, 38], [52, 34], [78, 42], [34, 62], [62, 58], [22, 84], [50, 80], [80, 86], [40, 92], [70, 70]];
const EMPTY_KINDS = ['flower', 'flower', 'tuft', 'tuft', 'bush', 'bush', 'rock', 'rock', 'mushroom', 'flower'];
function emptyProps(index) {
  const roll = rand(index, 40, 1);
  if (roll < .5) return [];
  const count = roll > .96 ? 3 : roll > .8 ? 2 : 1;
  const out = [];
  for (let k = 0; k < count; k++) {
    const at = Math.floor(rand(index, 41, k) * EMPTY_SPOTS.length);
    const [x, y] = EMPTY_SPOTS[at];
    out.push([EMPTY_KINDS[Math.floor(rand(index, 42, k) * EMPTY_KINDS.length)], x + (rand(index, 43, k) - .5) * 8, y]);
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

// Small bushes, rocks, flowers and mushrooms on empty land, the same every time.
export function meadow(index) {
  return once(`m|${index}`, () => {
    const list = emptyProps(index);
    return list.length ? plantsSvg('0 0 100 100', 'meadow', propShapes(list, index, flatPlace)) : '';
  });
}

export function meadowIso(index) {
  return once(`mi|${index}`, () => {
    const list = emptyProps(index);
    return list.length ? plantsSvg('0 -50 100 100', 'meadow', propShapes(list, index, isoPlace)) : '';
  });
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
    <g transform="translate(242,50) scale(1.18)" data-player="1">${houseVilla()}</g>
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

// The river runs from the upper right to the lower left, so its banks are on the other two sides.
export function waterIso(index = 0) {
  const shift = (index * 7) % 10;
  // Each shape has a stroke in its own color, so the joins between neighbouring tiles leave no hairline.
  const shape = (points, fill, grow = 1.4) => `<polygon points="${points}" fill="${fill}" stroke="${fill}" stroke-width="${grow}" stroke-linejoin="round"/>`;
  return `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">
    ${shape('50,0 100,25 50,50 0,25', 'var(--river-bank, #87a368)', 0)}
    ${shape('55,1.5 97,22.5 45,48.5 3,27.5', '#d6c59f')}
    ${shape('55,2.5 95,22.5 45,47.5 5,27.5', 'var(--river-edge, #5d90ae)')}
    ${shape('59,4.5 91,20.5 41,45.5 9,29.5', 'var(--river-fill, #6fa3c2)')}
    <path class="pond-glint" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="4 3" fill="none"
      d="M${52 + shift} 16c3-1.2 6-1.2 9 0M${30 + shift} 31c3-1.2 6-1.2 9 0"/>
  </svg>`;
}

function parkGroundIso() {
  return `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">
    <polygon points="50,1 98,25 50,49 2,25" fill="var(--park-grass, #bfe39c)"/>
    <polygon points="50,4.5 91,25 50,45.5 9,25" fill="none" stroke="var(--city)" stroke-width="1.8" stroke-opacity=".55" stroke-dasharray="5 4"/>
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

// Returns { ground, sprite } for isometric tiles so ground lies flush on the diamond
// and buildings/trees stand upright above the footprint.
export function isoPicture(type, links = [false, true, false, true], people = 4) {
  if (type === 'road') return { ground: roadIso(links), sprite: '' };
  if (type === 'park') return { ground: parkGroundIso(), sprite: parkTreesIso() };
  const raw = type === 'house' ? housePicture(people) : buildingArt(type);
  const shapes = TALL.has(type) ? tall(raw) : raw;
  return {
    ground: '',
    sprite: `<svg class="iso-sprite" viewBox="0 0 40 40" aria-hidden="true">${shapes}</svg>`,
  };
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
