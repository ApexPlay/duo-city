// Tile pictures, drawn on a 40 by 40 grid. "var(--city)" is the owner's color.
// Every building uses soft contact shadows, warm sunlit walls, and seasonal CSS
// variables for foliage and winter snow caps so the town lives through the year.

function houseCottage() {
  // Small humble cottage (0-2 people, near factories).
  return `
    <ellipse cx="20" cy="33.5" rx="12" ry="3.2" fill="#2c3327" opacity=".18"/>
    <rect x="10" y="21" width="20" height="12" rx="1.5" fill="#e9e4d5"/>
    <rect x="20" y="21" width="10" height="12" rx="1" fill="#dcd5c3"/>
    <rect x="11" y="31" width="18" height="2" fill="#b7ad96"/>
    <path fill="var(--city)" d="M7.5 22 20 11.5 32.5 22a1.2 1.2 0 0 1-.8 2.1H8.3a1.2 1.2 0 0 1-.8-2.1z"/>
    <path fill="#000" opacity=".14" d="M20 11.5 32.5 22a1.2 1.2 0 0 1-.8 2.1H20z"/>
    <path class="snow-cap" fill="#f7fbff" d="M7.8 21.8 20 11.6l12.2 10.2c-.8.8-2.1.7-3.1.1-1.3-.8-2.6.4-4 .3-1.4-.1-2.8-1-4.1-.4-1.4.6-2.9-.5-4.3.1-1.2.5-2.6.9-4.1.2-1.1-.5-2.2-.8-3.4-.3-.6.3-1.1.3-1.4 0z"/>
    <path fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1" stroke-linecap="round" d="M9.5 21 20 12.6"/>
    <rect x="17.5" y="25.5" width="5" height="7.5" rx="1" fill="#8b6240"/>
    <circle cx="21.2" cy="29.4" r=".7" fill="#f7d56c"/>
    <rect x="12" y="25" width="3.8" height="3.8" rx=".8" fill="#8fb8c9" stroke="#6c5844" stroke-width=".6"/>
    <rect x="24.2" y="25" width="3.8" height="3.8" rx=".8" fill="#8fb8c9" stroke="#6c5844" stroke-width=".6"/>
    <rect x="24" y="13" width="3.5" height="6" rx=".6" fill="#9c8f7d"/>`;
}

function houseFamily() {
  // Cozy family home (4 people, default).
  return `
    <ellipse cx="20" cy="34.5" rx="15" ry="3.8" fill="#2c3327" opacity=".2"/>
    <path fill="#d8cbb1" d="M16 33h8v4h-8z" opacity=".7"/>
    <rect x="13" y="33.5" width="14" height="2" rx="1" fill="#c9be9e"/>
    <rect x="8.5" y="19" width="23" height="15" rx="1.6" fill="#fffaf0"/>
    <rect x="20" y="19" width="11.5" height="15" rx="1.2" fill="#efe7d4"/>
    <rect x="8.5" y="31.5" width="23" height="2.5" fill="#d5cbb6"/>
    <rect x="24.5" y="8" width="4.2" height="8" rx=".8" fill="#9c5a44"/>
    <rect x="23.8" y="7.5" width="5.6" height="1.8" rx=".6" fill="#7c4331"/>
    <g class="chimney-puff">
      <circle cx="26.6" cy="5.2" r="1.4" fill="#fff" opacity=".7"/>
      <circle cx="28.8" cy="3.5" r="1.05" fill="#fff" opacity=".48"/>
    </g>
    <path fill="var(--city)" d="M5 20.5 20 8l15 12.5a1.3 1.3 0 0 1-.8 2.3H5.8a1.3 1.3 0 0 1-.8-2.3z"/>
    <path fill="#000" opacity=".16" d="M20 8 35 20.5a1.3 1.3 0 0 1-.8 2.3H20z"/>
    <path class="snow-cap" fill="#f7fbff" d="M5.4 20.3 20 8.2l14.6 12.1c-.9.9-2.4.7-3.6.1-1.5-.8-3 .4-4.7.2-1.7-.2-3.2-1-4.8-.3-1.6.7-3.3-.6-5 .1-1.5.6-3.1.8-4.8.1-1.3-.5-2.7-.8-4.1-.2-.9.4-1.7.5-2.2 0z"/>
    <path fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.1" stroke-linecap="round" d="M7.5 19.6 20 9.4"/>
    <rect x="17" y="25" width="6" height="9" rx="1.2" fill="#825636"/>
    <rect x="18" y="26.2" width="4" height="2.4" rx=".5" fill="#ffe6a0"/>
    <circle cx="21.7" cy="30" r=".75" fill="#f7d56c"/>
    <path fill="#7c5638" d="M15.8 24.4h8.4v1.4h-8.4z"/>
    <rect x="10.6" y="23.5" width="4.8" height="4.8" rx=".9" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".9"/>
    <path stroke="#fff" stroke-width=".7" d="M13 23.5v4.8M10.6 25.9h4.8"/>
    <rect x="24.6" y="23.5" width="4.8" height="4.8" rx=".9" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".9"/>
    <path stroke="#fff" stroke-width=".7" d="M27 23.5v4.8M24.6 25.9h4.8"/>
    <rect x="10.4" y="28.3" width="5.2" height="1.6" rx=".6" fill="var(--leaf-mid, #5e9c49)"/>
    <circle cx="11.6" cy="28.5" r=".8" fill="#ff8f9c"/>
    <circle cx="14.2" cy="28.5" r=".8" fill="#ffd95a"/>
    <circle cx="7.5" cy="32.5" r="2.6" fill="var(--leaf-mid, #4b9950)"/>
    <circle cx="32.8" cy="32.5" r="2.4" fill="var(--leaf-dark, #3f8746)"/>`;
}

function houseTownhouse() {
  // Bright two-story home (6 people, 1 park boost).
  return `
    <ellipse cx="20" cy="35" rx="16" ry="3.8" fill="#2c3327" opacity=".2"/>
    <rect x="7" y="13" width="26" height="21.5" rx="1.8" fill="#fff9ec"/>
    <rect x="20" y="13" width="13" height="21.5" rx="1.3" fill="#efe6d1"/>
    <rect x="7" y="23" width="26" height="1.6" fill="#e1d6be"/>
    <rect x="7" y="32" width="26" height="2.5" fill="#d0c5ad"/>
    <path fill="var(--city)" d="M4.5 14 20 4.5 35.5 14a1.2 1.2 0 0 1-.7 2.2H5.2a1.2 1.2 0 0 1-.7-2.2z"/>
    <path fill="#000" opacity=".16" d="M20 4.5 35.5 14a1.2 1.2 0 0 1-.7 2.2H20z"/>
    <path class="snow-cap" fill="#f7fbff" d="M4.9 13.8 20 4.7l15.1 9.1c-1 .8-2.5.6-3.7.1-1.6-.7-3.1.4-4.8.2-1.7-.2-3.3-.9-4.9-.3-1.7.6-3.4-.5-5.1.1-1.5.5-3.2.7-4.9.1-1.4-.4-2.8-.7-4.3-.2-.9.3-1.8.4-2.5 0z"/>
    <path fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.1" stroke-linecap="round" d="M7.5 13.4 20 6"/>
    <rect x="10.2" y="17.5" width="4.8" height="4.4" rx=".8" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".8"/>
    <rect x="17.6" y="17.5" width="4.8" height="4.4" rx=".8" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".8"/>
    <rect x="25" y="17.5" width="4.8" height="4.4" rx=".8" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".8"/>
    <rect x="10.2" y="26" width="4.8" height="4.4" rx=".8" fill="#ffe7a6" stroke="#fff" stroke-width=".8"/>
    <rect x="25" y="26" width="4.8" height="4.4" rx=".8" fill="#ffe7a6" stroke="#fff" stroke-width=".8"/>
    <rect x="17.2" y="26.2" width="5.6" height="8.3" rx="1.1" fill="#825636"/>
    <circle cx="21.4" cy="30.5" r=".75" fill="#f7d56c"/>
    <rect x="15.8" y="24.5" width="8.4" height="2" rx=".9" fill="var(--city)"/>
    <circle cx="6.2" cy="33" r="2.7" fill="var(--leaf-mid, #46964c)"/>
    <circle cx="7.4" cy="32.2" r=".9" fill="#ff94a8"/>
    <circle cx="33.8" cy="33" r="2.7" fill="var(--leaf-dark, #3f8746)"/>
    <circle cx="32.8" cy="32.1" r=".9" fill="#ffe066"/>`;
}

function houseVilla() {
  // Sunny grand villa / duplex (8 people, max park boost).
  return `
    <ellipse cx="20" cy="35.5" rx="17" ry="3.8" fill="#2c3327" opacity=".22"/>
    <rect x="5" y="15" width="30" height="20" rx="2" fill="#fffaf2"/>
    <rect x="20" y="15" width="15" height="20" rx="1.5" fill="#efe6d1"/>
    <rect x="5" y="32.5" width="30" height="2.5" fill="#cfc3aa"/>
    <path fill="var(--city)" d="M3 16 12 7l9 9z"/>
    <path fill="var(--city)" d="M19 16 28 7l9 9z"/>
    <path fill="#000" opacity=".16" d="M28 7l9 9h-9z"/>
    <path fill="var(--city)" d="M10 10.5h20V16H10z"/>
    <path fill="#000" opacity=".12" d="M20 10.5h10V16H20z"/>
    <rect x="16" y="4.5" width="8" height="6" rx="1" fill="#fffaf2"/>
    <path fill="var(--city)" d="M14.5 5.5 20 1.8l5.5 3.7z"/>
    <path class="snow-cap" fill="#f7fbff" d="M14.8 5.2 20 2l5.2 3.2c-1.7.7-3.4.2-5.2.3-1.8.1-3.5.4-5.2-.3zM3.8 15.6 12 7.4l4.5 4.5-3.2 1.2-9.5 2.5zm19.7-3.7L28 7.4l8.2 8.2-9.5-2.5z"/>
    <circle cx="20" cy="7.5" r="1.7" fill="#ffe699" stroke="#fff" stroke-width=".7"/>
    <rect x="8" y="18.2" width="5" height="4.5" rx=".9" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".8"/>
    <rect x="17.5" y="18.2" width="5" height="4.5" rx=".9" fill="#ffe8aa" stroke="#fff" stroke-width=".8"/>
    <rect x="27" y="18.2" width="5" height="4.5" rx=".9" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".8"/>
    <rect x="6.5" y="23.4" width="27" height="1.4" rx=".6" fill="#d9cfb8"/>
    <rect x="8" y="26.3" width="5" height="4.6" rx=".9" fill="#ffe8aa" stroke="#fff" stroke-width=".8"/>
    <rect x="27" y="26.3" width="5" height="4.6" rx=".9" fill="#ffe8aa" stroke="#fff" stroke-width=".8"/>
    <rect x="16.4" y="26.2" width="7.2" height="8.8" rx="1.4" fill="#825636"/>
    <path stroke="#5d3b22" stroke-width=".7" d="M20 26.2V35"/>
    <circle cx="19" cy="30.8" r=".65" fill="#f7d56c"/>
    <circle cx="21" cy="30.8" r=".65" fill="#f7d56c"/>
    <circle cx="14.6" cy="28" r="1" fill="#ffd95c"/>
    <circle cx="25.4" cy="28" r="1" fill="#ffd95c"/>
    <circle cx="5.2" cy="33.5" r="2.7" fill="var(--leaf-mid, #46964c)"/>
    <circle cx="6.2" cy="32.2" r=".9" fill="#ff8ea4"/>
    <circle cx="34.8" cy="33.5" r="2.7" fill="var(--leaf-dark, #3b8343)"/>
    <circle cx="33.6" cy="32.2" r=".9" fill="#ffe066"/>`;
}

function apartment() {
  // Tall apartment building with a garden roof and balconies.
  return `
    <ellipse cx="20" cy="35.5" rx="16" ry="3.6" fill="#2c3327" opacity=".22"/>
    <rect x="5.5" y="33" width="29" height="3" rx="1" fill="#d8d1be"/>
    <rect x="25" y="1.2" width="5.5" height="4.6" rx=".7" fill="#c9bfa9"/>
    <rect x="7.5" y="4.5" width="25" height="30" rx="1.5" fill="#fffaf0"/>
    <rect x="20" y="4.5" width="12.5" height="30" rx="1.2" fill="#efe6d1"/>
    <rect x="6" y="3.6" width="28" height="3" rx="1" fill="var(--city)"/>
    <rect x="20" y="3.6" width="14" height="3" rx="1" fill="#000" opacity=".14"/>
    <circle cx="11" cy="2.8" r="1.6" fill="var(--leaf-mid, #46964c)"/>
    <circle cx="14" cy="2.6" r="1.9" fill="var(--leaf-dark, #3f8746)"/>
    <rect class="snow-cap" x="6.2" y="2.8" width="27.6" height="1.6" rx=".8" fill="#f7fbff"/>
    <rect x="9.6" y="8" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="15" y="8" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="21.2" y="8" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="26.6" y="8" width="3.8" height="3.8" rx=".7" fill="#ffe7a6" stroke="#fff" stroke-width=".7"/>
    <rect x="9.6" y="14" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="15" y="14" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="21.2" y="14" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="26.6" y="14" width="3.8" height="3.8" rx=".7" fill="#ffe7a6" stroke="#fff" stroke-width=".7"/>
    <rect x="9.6" y="20" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="15" y="20" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="21.2" y="20" width="3.8" height="3.8" rx=".7" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".7"/>
    <rect x="26.6" y="20" width="3.8" height="3.8" rx=".7" fill="#ffe7a6" stroke="#fff" stroke-width=".7"/>
    <path stroke="var(--city)" stroke-width="1.5" stroke-linecap="round" d="M9.4 18.6h9.6M21 18.6h9.6M9.4 24.6h9.6M21 24.6h9.6"/>
    <rect x="9.6" y="27.6" width="4.8" height="4" rx=".7" fill="#ffe7a6" stroke="#fff" stroke-width=".7"/>
    <rect x="25.6" y="27.6" width="4.8" height="4" rx=".7" fill="#ffe7a6" stroke="#fff" stroke-width=".7"/>
    <rect x="16.6" y="27.4" width="6.8" height="7.6" rx="1" fill="#825636"/>
    <path stroke="#5d3b22" stroke-width=".7" d="M20 27.4V35"/>
    <rect x="15.2" y="26.2" width="9.6" height="1.9" rx=".9" fill="var(--city)"/>
    <circle cx="6.4" cy="33.4" r="2.5" fill="var(--leaf-mid, #46964c)"/>
    <circle cx="7.2" cy="32.4" r=".8" fill="#ff94a8"/>
    <circle cx="33.6" cy="33.4" r="2.5" fill="var(--leaf-dark, #3f8746)"/>
    <circle cx="32.8" cy="32.4" r=".8" fill="#ffe066"/>`;
}

function shop() {
  return `
    <ellipse cx="20" cy="35" rx="16.5" ry="3.6" fill="#2c3327" opacity=".2"/>
    <rect x="4" y="32" width="32" height="4" rx="1.2" fill="#dcd6c5"/>
    <rect x="6" y="10" width="28" height="24" rx="1.6" fill="#fffaf0"/>
    <rect x="22" y="10" width="12" height="24" rx="1.2" fill="#efe6d2"/>
    <rect x="5" y="7.5" width="30" height="4" rx="1" fill="#d8cfc0"/>
    <rect x="7" y="8.5" width="26" height="1.8" rx=".6" fill="#e9e2d4"/>
    <rect class="snow-cap" x="5.5" y="6.8" width="29" height="2.4" rx="1.1" fill="#f7fbff"/>
    <rect x="9" y="5.5" width="6" height="2.4" rx=".6" fill="#a8b5bf"/>
    <rect x="22" y="6" width="8" height="1.8" rx=".5" fill="#c7d0d6"/>
    <path fill="var(--city)" d="M3.5 13h33v6a4.1 4.1 0 0 1-8.2 0 4.1 4.1 0 0 1-8.3 0 4.1 4.1 0 0 1-8.2 0 4.1 4.1 0 0 1-8.3 0z"/>
    <path fill="#fffaf0" d="M11.8 13h4.1v6a2 2 0 0 1-4.1 0zM20 13h4.2v6a2.1 2.1 0 0 1-4.2 0zM28.3 13h4.1v6a2 2 0 0 1-4.1 0z"/>
    <path fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1" d="M3.5 13.5h33"/>
    <rect x="8.5" y="23.5" width="13.5" height="8" rx="1" fill="var(--win, #9cd5ea)" stroke="#fff" stroke-width="1"/>
    <path fill="#fff" opacity=".45" d="M10 24.5h3l-2.5 6H9z"/>
    <circle cx="13.5" cy="29.4" r="1.5" fill="#ff9e64"/>
    <circle cx="16.8" cy="29.4" r="1.4" fill="#ffd95a"/>
    <circle cx="19.6" cy="29.5" r="1.2" fill="#e56b8c"/>
    <rect x="24.5" y="23.5" width="6.8" height="10.5" rx="1" fill="#825636"/>
    <rect x="25.6" y="24.8" width="4.6" height="3.6" rx=".6" fill="#ffe6a0"/>
    <circle cx="29.8" cy="30" r=".7" fill="#f7d56c"/>
    <rect x="2" y="21" width="4" height="3.2" rx=".7" fill="var(--city)"/>
    <circle cx="5.2" cy="33" r="2.2" fill="var(--leaf-mid, #4f9c54)"/>
    <rect x="3.9" y="33.5" width="2.6" height="2" rx=".4" fill="#b7724d"/>`;
}

function factory() {
  return `
    <ellipse cx="20" cy="35" rx="17" ry="3.6" fill="#2c3327" opacity=".22"/>
    <rect x="4" y="32" width="32" height="3.5" rx="1" fill="#b7bcc6"/>
    <g class="steam">
      <circle cx="30" cy="4.8" r="2.5" fill="#fff" opacity=".82"/>
      <circle cx="33.5" cy="3.1" r="1.9" fill="#fff" opacity=".68"/>
      <circle cx="27.8" cy="6.8" r="1.7" fill="#fff" opacity=".75"/>
    </g>
    <rect x="25.5" y="7" width="6.5" height="16" rx=".8" fill="#7a808d"/>
    <rect x="29.2" y="7" width="2.8" height="16" rx=".6" fill="#646a76"/>
    <rect x="25" y="7" width="7.5" height="3.5" rx=".5" fill="var(--city)"/>
    <rect x="25.5" y="13" width="6.5" height="1.8" fill="#fff" opacity=".75"/>
    <path fill="#c8cdd6" d="M5 34V19.5l8-6.5v6.5l8-6.5v6.5h14V34z"/>
    <path fill="#b2b8c4" d="M21 19.5h14V34H21z"/>
    <path class="snow-cap" fill="#f7fbff" d="M5.2 19.3 13 13.2v1.8l-7.2 5.4zm8 0 7.8-6.1v1.8l-7.2 5.4zm8 0H35v1.6H21.2z"/>
    <path fill="var(--city)" d="M5 31h30v3.2H5z"/>
    <path fill="#9bd0e6" d="M7.5 19.8l4.5-3.6v3.6zM15.5 19.8l4.5-3.6v3.6z"/>
    <rect x="8" y="23.5" width="4.8" height="5" rx="1" fill="#ffe188" stroke="#6d7380" stroke-width=".8"/>
    <rect x="14.6" y="23.5" width="4.8" height="5" rx="1" fill="#ffe188" stroke="#6d7380" stroke-width=".8"/>
    <rect x="22.8" y="24" width="9" height="10" rx="1" fill="#6c7280"/>
    <path stroke="#989fae" stroke-width=".9" d="M23.6 26.5h7.4M23.6 29h7.4M23.6 31.5h7.4"/>
    <circle cx="27.3" cy="21.5" r="2.2" fill="#e6b85c" stroke="#6d7380" stroke-width=".8"/>
    <circle cx="27.3" cy="21.5" r=".7" fill="#6d7380"/>`;
}

function park() {
  return `
    <rect x="2.5" y="2.5" width="35" height="35" rx="5.5" fill="var(--park-grass, #bfe39c)"/>
    <rect x="3.5" y="3.5" width="33" height="33" rx="4.5" fill="none" stroke="var(--city)" stroke-width="1.4" stroke-opacity=".55" stroke-dasharray="4 3"/>
    <path fill="#ede2c4" d="M3 25Q17 24 22 14T37 12v6Q27 18 22 25T3 31z"/>
    <ellipse cx="27.5" cy="27.5" rx="6.5" ry="4.5" fill="var(--pond-edge, #6dc1df)"/>
    <ellipse cx="27.5" cy="27.5" rx="5.2" ry="3.2" fill="var(--pond-fill, #8ad5ed)"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".8" d="M24.6 26.3c1.3-.6 2.6-.6 3.9 0"/>
    <path class="pond-glint pond-glint-b" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".6" d="M27.2 28.6c.9-.3 1.7-.3 2.6 0"/>
    <ellipse cx="13" cy="23.5" rx="5.5" ry="1.8" fill="#2c3327" opacity=".16"/>
    <rect x="11.6" y="16.5" width="2.8" height="7.5" rx=".8" fill="#7a5436"/>
    <circle cx="13" cy="12.5" r="6.8" fill="var(--leaf-dark, #3a8745)"/>
    <circle cx="11.5" cy="10.8" r="4.8" fill="var(--leaf-mid, #52a858)"/>
    <circle cx="10.3" cy="9.4" r="2.1" fill="var(--leaf-light, #7bc670)"/>
    <path class="snow-cap" fill="#f7fbff" d="M7.5 11.4c1.2-3.4 4.1-5.2 6.8-4.7 2.2.4 3.9 2.2 4.6 4.4-1.7-1.1-3.3-.6-5-.3-2 .4-4.1-.4-6.4.6z"/>
    <rect x="24" y="12.5" width="2.3" height="5.5" rx=".6" fill="#7a5436"/>
    <path fill="var(--pine-dark, #2f7d49)" d="M25.2 4.5 29.8 14h-9.2z"/>
    <path fill="var(--pine-mid, #459d5c)" d="M25.2 4.5 28.4 11h-6.4z"/>
    <path class="snow-cap" fill="#f7fbff" d="M25.2 4.5 27.6 9.2c-1 .4-1.7-.2-2.4.1-.7.3-1.4.4-2.3-.1z"/>
    <rect x="8.5" y="29.5" width="9" height="2" rx=".7" fill="#9c6a41"/>
    <rect x="9.5" y="31.5" width="1.3" height="2" fill="#69462a"/>
    <rect x="15.2" y="31.5" width="1.3" height="2" fill="#69462a"/>
    <circle cx="7" cy="19.5" r="1.2" fill="#ff9bb0"/>
    <circle cx="18.2" cy="30.8" r="1.1" fill="#ffe066"/>
    <circle cx="32.8" cy="19.5" r="1.2" fill="#ffa870"/>
    <circle cx="7.5" cy="33" r="1.1" fill="#fff"/>
    <circle cx="19.6" cy="10.8" r="1" fill="#ff9bb0"/>
    <path fill="var(--city)" d="M4.5 34.2h8v2a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z"/>`;
}

function school() {
  return `
    <ellipse cx="20" cy="35" rx="17" ry="3.6" fill="#2c3327" opacity=".2"/>
    <rect x="4" y="32" width="32" height="3.5" rx="1" fill="#d8d1be"/>
    <rect x="15.5" y="5" width="9" height="10" rx="1" fill="#fffaf0"/>
    <path fill="var(--city)" d="M13.5 7 20 2l6.5 5a1 1 0 0 1-.6 1.8H14.1a1 1 0 0 1-.6-1.8z"/>
    <path class="snow-cap" fill="#f7fbff" d="M14 6.8 20 2.3l6 4.5c-1.8.6-3.9.2-6 .3-2.1.1-4.2.4-6-.3z"/>
    <circle cx="20" cy="11.4" r="2.2" fill="#ffe9a6" stroke="#7a6850" stroke-width=".7"/>
    <path stroke="#594a38" stroke-width=".7" stroke-linecap="round" d="M20 11.4V10M20 11.4l1.1.7"/>
    <rect x="5.5" y="17" width="29" height="16.5" rx="1.6" fill="#f3dfc9"/>
    <rect x="20" y="17" width="14.5" height="16.5" rx="1.2" fill="#e5cfb5"/>
    <rect x="5.5" y="31" width="29" height="2.5" fill="#c9b69f"/>
    <path fill="var(--city)" d="M3.5 18 20 11l16.5 7a1 1 0 0 1-.4 1.9H3.9a1 1 0 0 1-.4-1.9z"/>
    <path fill="#000" opacity=".14" d="M20 11l16.5 7a1 1 0 0 1-.4 1.9H20z"/>
    <path class="snow-cap" fill="#f7fbff" d="M4 17.8 20 11.2l16 6.6c-1.4.8-3.4.3-5.2.2-1.8-.1-3.5-.7-5.4-.1-1.9.6-3.7-.3-5.4-.1-1.8.2-3.5.6-5.4 0-1.9-.6-3.7.4-5.4-.1-1.7-.4-3.6.5-5.2.1z"/>
    <rect x="8.2" y="22.5" width="4.5" height="5" rx=".9" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".8"/>
    <rect x="27.3" y="22.5" width="4.5" height="5" rx=".9" fill="var(--win, #9bd5eb)" stroke="#fff" stroke-width=".8"/>
    <path fill="#825636" d="M16.5 33.5V25a3.5 3.5 0 0 1 7 0v8.5z"/>
    <rect x="18" y="25.5" width="4" height="3" rx=".6" fill="#ffe6a0"/>
    <path stroke="#7d8490" stroke-width="1" stroke-linecap="round" d="M33.5 10v23.5"/>
    <path fill="var(--city)" d="M33.5 10.5l4.2 1.8-4.2 1.8z"/>`;
}

function windmill() {
  return `
    <ellipse cx="20" cy="34.5" rx="11" ry="3" fill="#2c3327" opacity=".18"/>
    <path fill="#e9ecef" d="M17.5 34 19 13h2l1.5 21z"/>
    <path fill="#cfd6dc" d="M20 13h1l1.5 21H20z"/>
    <rect x="16" y="32" width="8" height="2.6" rx=".9" fill="var(--city)"/>
    <g class="blades">
      <path fill="#fff" stroke="#b8c4ce" stroke-width=".6" d="M20 13 18.2 3c.5-.6 1.6-.6 2.1 0L20 13z"/>
      <path fill="#fff" stroke="#b8c4ce" stroke-width=".6" d="M20 13 29.6 17.6c.2.8-.4 1.8-1.1 1.8L20 13z"/>
      <path fill="#fff" stroke="#b8c4ce" stroke-width=".6" d="M20 13 11.5 19.4c-.8-.1-1.3-1-.9-1.8L20 13z"/>
    </g>
    <circle cx="20" cy="13" r="2.1" fill="var(--city)" stroke="#fff" stroke-width=".8"/>`;
}

// Mill house with its wheel in a stream on the right. CSS mirrors it when the river is on the left.
function waterwheel() {
  const spokes = [0, 45, 90, 135].map((turn) => `<path transform="rotate(${turn} 28 23)" d="M28 13v20"/>`).join('');
  const paddles = [0, 45, 90, 135, 180, 225, 270, 315]
    .map((turn) => `<rect x="25.9" y="11.4" width="4.2" height="2.6" rx=".6" transform="rotate(${turn} 28 23)"/>`).join('');
  return `<g class="mill">
    <ellipse cx="16" cy="34.6" rx="14" ry="3.2" fill="#2c3327" opacity=".2"/>
    <path fill="var(--river-edge, #59b2d4)" d="M18 30.5h22v7H20.5a3.5 3.5 0 0 1-2.5-3.5z"/>
    <path fill="var(--river-fill, #70c7e6)" d="M20 31.8h20v4.4H22a2.4 2.4 0 0 1-2-2.4z"/>
    <rect x="4" y="17" width="18" height="17" rx="1.4" fill="#fffaf0"/>
    <rect x="13" y="17" width="9" height="17" rx="1.2" fill="#efe6d2"/>
    <path fill="#b9b3a6" d="M4 29h18v5H4z"/>
    <path stroke="#969083" stroke-width=".7" d="M4 31.5h18M8 29v2.5M14 29v2.5M11 31.5V34M18 31.5V34"/>
    <path fill="var(--city)" d="M2 18.2 13 7l11 11.2a1 1 0 0 1-.7 1.7H2.7a1 1 0 0 1-.7-1.7z"/>
    <path fill="#000" opacity=".15" d="M13 7l11 11.2a1 1 0 0 1-.7 1.7H13z"/>
    <path class="snow-cap" fill="#f7fbff" d="M2.6 17.8 13 7.2l10.4 10.6c-1.7.7-3.3-.4-5-.1-1.9.3-3.6.5-5.4-.1-1.8.6-3.5-.3-5.2.1-1.8.3-3.4.7-5.2.1z"/>
    <path fill="#f7cf55" stroke="#a87800" stroke-width=".7" stroke-linejoin="round" d="M13.8 11 10.4 15.6h2.2l-.8 3.3 3.6-4.7h-2.3z"/>
    <rect x="6" y="22.5" width="5.4" height="11.5" rx="1" fill="#825636"/>
    <circle cx="10.2" cy="28.6" r=".6" fill="#f7d56c"/>
    <g class="wheel">
      <g fill="#8b6240">${paddles}</g>
      <circle cx="28" cy="23" r="9.2" fill="none" stroke="#7a5030" stroke-width="2"/>
      <circle cx="28" cy="23" r="5.4" fill="none" stroke="#a9784f" stroke-width="1"/>
      <g stroke="#a9784f" stroke-width="1.5">${spokes}</g>
    </g>
    <circle cx="28" cy="23" r="2.1" fill="var(--city)" stroke="#fff" stroke-width=".8"/>
    <path fill="var(--river-fill, #70c7e6)" opacity=".8" d="M21 32.6q3.5-1.6 7 0t7 0v2.6H21z"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1" stroke-linecap="round" fill="none" opacity=".8" d="M23 33.4c1.6-.8 3-.8 4.6 0M32 34.6c1.4-.7 2.6-.7 4 0"/>
  </g>`;
}

// The farm and the mine leave the front of the tile open, so the ground below stays in view.
function farm() {
  return `
    <ellipse cx="20" cy="32" rx="16" ry="3.4" fill="#2c3327" opacity=".2"/>
    <rect x="27" y="11" width="8" height="20.5" rx="1.4" fill="#d9dde0"/>
    <rect x="31" y="11" width="4" height="20.5" rx="1.2" fill="#bfc5ca"/>
    <path fill="var(--city)" d="M26.4 12.4a4.6 5.4 0 0 1 9.2 0z"/>
    <path stroke="#9aa2a8" stroke-width=".8" d="M27 17.5h8M27 23.5h8"/>
    <path fill="#b9503d" d="M5 31.5V18l5-6.5h8L23 18v13.5z"/>
    <path fill="#000" opacity=".12" d="M14 11.5h4L23 18v13.5h-9z"/>
    <path fill="var(--city)" d="M3.4 18.6 9.4 10h9.2l6 8.6-1.8 1.2-5.2-7.4h-7.2l-5.2 7.4z"/>
    <path class="snow-cap" fill="#f7fbff" d="M7.6 12.6 9.4 10h9.2l1.8 2.6c-2 .7-4-.2-6.4 0-2.3.2-4.4.7-6.4 0z"/>
    <rect x="11.7" y="14.8" width="4.6" height="3.8" rx=".6" fill="#ffe6a0" stroke="#fff" stroke-width=".9"/>
    <rect x="9.5" y="21.5" width="9" height="10" fill="#8f3a2b" stroke="#fff" stroke-width="1.1"/>
    <path stroke="#fff" stroke-width="1" d="M9.5 21.5l9 10M18.5 21.5l-9 10"/>
    <rect x="21.5" y="27.5" width="6.5" height="4.5" rx="1.6" fill="#e8c558"/>
    <path stroke="#bd9732" stroke-width=".8" d="M23.5 27.6v4.3M26 27.6v4.3"/>`;
}

function mine() {
  return `
    <ellipse cx="20" cy="32" rx="16.5" ry="3.4" fill="#2c3327" opacity=".22"/>
    <path fill="#a39a8c" d="M3.5 31.5 8 20l6-4.5L20 9l7.5 5 4.5 7 4.5 10.5z"/>
    <path fill="#000" opacity=".12" d="M20 9l7.5 5 4.5 7 4.5 10.5H24z"/>
    <path fill="#fff" opacity=".22" d="M8 20l6-4.5L20 9l-3 9-8 5z"/>
    <path class="snow-cap" fill="#f7fbff" d="M14 15.5 20 9l7.5 5c-1.8 1.3-3.5-.3-5.5.6-2.5 1.1-5 1.7-8 .9z"/>
    <path fill="#3b3631" d="M12 31.5V24a7 6 0 0 1 14 0v7.5z"/>
    <path fill="none" stroke="#8b6240" stroke-width="2.2" d="M12 31.5V21.5M26 31.5V21.5"/>
    <rect x="9.5" y="19.2" width="19" height="3.2" rx=".8" fill="#a9784f"/>
    <rect x="14" y="14.8" width="10" height="4" rx="1" fill="var(--city)"/>
    <circle cx="19" cy="24.6" r="1.3" fill="#ffe188"/>
    <path stroke="#7d8490" stroke-width="1" d="M14 33.5h22M16 31.8v2.6M21 31.8v2.6M26 31.8v2.6M31 31.8v2.6"/>
    <path fill="var(--city)" d="M25.5 26h10l-1.4 6h-7.2z"/>
    <path fill="#4a4642" d="M26 26l1.8-2.2 2.4-.9 2.2 1 2.6 2.1z"/>
    <circle cx="28.3" cy="32.7" r="1.4" fill="#4b4f58"/>
    <circle cx="33" cy="32.7" r="1.4" fill="#4b4f58"/>`;
}

function bank() {
  // Stone building with columns and a big coin above the door.
  return `
    <ellipse cx="20" cy="35" rx="17" ry="3.6" fill="#2c3327" opacity=".2"/>
    <rect x="3" y="32.6" width="34" height="3" rx="1" fill="#cfc8b8"/>
    <rect x="5" y="30.4" width="30" height="2.6" rx=".8" fill="#e4dece"/>
    <rect x="6.5" y="16" width="27" height="14.6" fill="#f1ecdf"/>
    <rect x="20" y="16" width="13.5" height="14.6" fill="#e2dac8"/>
    <rect x="17" y="21" width="6" height="9.6" rx=".8" fill="#825636"/>
    <path stroke="#5d3b22" stroke-width=".7" d="M20 21v9.6"/>
    <rect x="11.6" y="20.5" width="3.4" height="6" rx=".6" fill="var(--win, #9bd5eb)"/>
    <rect x="25" y="20.5" width="3.4" height="6" rx=".6" fill="var(--win, #9bd5eb)"/>
    <path stroke="#fffdf6" stroke-width="2.8" d="M8.8 17.5v13M31.2 17.5v13"/>
    <path stroke="#fffdf6" stroke-width="1.8" d="M16 17.5v13M24 17.5v13"/>
    <path stroke="#b9b09c" stroke-width=".6" d="M10.3 17.5v13M17 17.5v13M25 17.5v13M32.7 17.5v13"/>
    <rect x="4.5" y="15" width="31" height="3" rx=".7" fill="#d8d0be"/>
    <path fill="var(--city)" d="M3.4 14 20 4l16.6 10a.9.9 0 0 1-.5 1.6H3.9a.9.9 0 0 1-.5-1.6z"/>
    <path fill="#000" opacity=".14" d="M20 4l16.6 10a.9.9 0 0 1-.5 1.6H20z"/>
    <path class="snow-cap" fill="#f7fbff" d="M4 13.7 20 4.2l16 9.5c-1.6.7-3.2.1-4.8-.6L20 6.6 8.8 13.1c-1.6.7-3.2 1.3-4.8.6z"/>
    <circle cx="20" cy="11.4" r="3.2" fill="#f7cf55" stroke="#b88200" stroke-width=".8"/>
    <circle cx="20" cy="11.4" r="1.5" fill="none" stroke="#b88200" stroke-width=".7"/>`;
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
    <ellipse cx="20" cy="35" rx="17" ry="3.4" fill="#2c3327" opacity=".2"/>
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
    <ellipse cx="17" cy="34.8" rx="16" ry="3.2" fill="#2c3327" opacity=".2"/>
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
    <ellipse cx="20" cy="32" rx="17.5" ry="3.4" fill="#2c3327" opacity=".22"/>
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
    <ellipse cx="20" cy="32" rx="18" ry="3.4" fill="#2c3327" opacity=".2"/>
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
  return `<svg viewBox="0 0 40 40" aria-hidden="true" class="water-svg">
    <rect width="40" height="40" fill="var(--river-bank, #7ab76e)"/>
    <rect x="4" width="32" height="40" fill="var(--river-edge, #59b2d4)"/>
    <rect x="7" width="26" height="40" fill="var(--river-fill, #70c7e6)"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"
      d="M12 ${10 + shift}c2-1.2 4-1.2 6 0M22 ${24 - shift / 2}c2-1.2 4-1.2 6 0"/>
    <path class="pond-glint pond-glint-b" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".55"
      d="M15 ${30 - shift / 2}c1.5-.8 3-.8 4.5 0"/>
  </svg>`;
}

export function bridgePicture(links = [false, true, false, true]) {
  const arms = ROAD_ARMS.filter((_, side) => links[side]).join('') || 'M20 20h.01';
  return `<svg viewBox="0 0 40 40" aria-hidden="true">
    <rect width="40" height="40" fill="var(--river-bank, #7ab76e)"/>
    <rect x="4" width="32" height="40" fill="var(--river-edge, #59b2d4)"/>
    <rect x="7" width="26" height="40" fill="var(--river-fill, #70c7e6)"/>
    <path fill="none" stroke="#b9ad92" stroke-width="29" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#dfd5be" stroke-width="25" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#646a78" stroke-width="20" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#737988" stroke-width="17" stroke-linecap="butt" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#f7e7ae" stroke-width="2" stroke-linecap="round" stroke-dasharray="4.5 5.5" d="${arms}"/>
  </svg>`;
}

const ROAD_ARMS = ['M20 20V0', 'M20 20H40', 'M20 20V40', 'M20 20H0'];

// links: which sides (up, right, down, left) touch another road.
function road(links) {
  const arms = ROAD_ARMS.filter((_, side) => links[side]).join('') || 'M20 20h.01';
  return `
    <path fill="none" stroke="#ddd5c0" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#c3b9a1" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#646a78" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#737988" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#f7e7ae" stroke-width="2" stroke-linecap="round" stroke-dasharray="4.5 5.5" d="${arms}"/>`;
}

export function housePicture(people = 4) {
  if (people <= 2) return houseCottage();
  if (people <= 4) return houseFamily();
  if (people <= 6) return houseTownhouse();
  return houseVilla();
}

export function picture(type, links = [false, true, false, true], people = 4) {
  let shapes;
  if (type === 'road') shapes = road(links);
  else if (type === 'house') shapes = housePicture(people);
  else shapes = PICTURES[type]();
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${shapes}</svg>`;
}

// Patches in the ground, as [x, y] spots on a 100 by 100 tile seen from above.
// Crops are rows of plants, coal is round and dark, iron is pointed and rusty with a shine.
const PATCH_SPOTS = [[22, 30], [50, 22], [76, 32], [34, 56], [64, 54], [22, 78], [50, 80], [79, 76]];

const PATCHES = {
  crops: {
    soil: '#b58a55',
    draw: (x, y) => `
      <path stroke="#5f8f34" stroke-width="1.6" stroke-linecap="round" d="M${x} ${y + 4}v-8"/>
      <ellipse cx="${x}" cy="${y - 5}" rx="2" ry="3.4" fill="#f2cc4d"/>
      <path fill="none" stroke="#6fa53d" stroke-width="1.5" stroke-linecap="round" d="M${x - 3.5} ${y}l3.5 3 3.5-3"/>`,
  },
  coal: {
    soil: '#8d8a80',
    draw: (x, y) => `
      <circle cx="${x}" cy="${y}" r="4.6" fill="#2f3136"/>
      <circle cx="${x + 4.5}" cy="${y + 1.5}" r="3.2" fill="#43464d"/>
      <circle cx="${x - 1.5}" cy="${y - 1.6}" r="1.2" fill="#8f949e"/>`,
  },
  iron: {
    soil: '#c9ab8c',
    draw: (x, y) => `
      <path fill="#b4592c" d="M${x - 6} ${y + 4}l3-8 4-2 5 10z"/>
      <path fill="#8a3f1d" d="M${x + 1} ${y - 6}l5 10h-5z"/>
      <path fill="#fff" d="M${x - 2} ${y - 4}l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z"/>`,
  },
};

export function land(kind) {
  const { soil, draw } = PATCHES[kind];
  const spots = PATCH_SPOTS.map(([x, y]) => draw(x, y)).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="meadow-deco">
    <rect x="4" y="4" width="92" height="92" rx="16" fill="${soil}"/>${spots}</svg>`;
}

// The same patch laid on the diamond. The things in it stay upright.
export function landIso(kind) {
  const { soil, draw } = PATCHES[kind];
  const spots = PATCH_SPOTS
    .map(([x, y]) => [50 + (x - y) / 2, (x + y) / 4])
    .sort((a, b) => a[1] - b[1])
    .map(([x, y]) => draw(x, y)).join('');
  return `<svg viewBox="0 0 100 50" aria-hidden="true" class="meadow-deco">
    <polygon points="50,3 94,25 50,47 6,25" fill="${soil}" stroke="${soil}" stroke-width="3" stroke-linejoin="round"/>${spots}</svg>`;
}

// Two small peaks with a few pines. The same drawing stands on the flat and the 2.5D map.
function mountain() {
  return `
    <ellipse cx="20" cy="34.5" rx="18" ry="3.6" fill="#2c3327" opacity=".22"/>
    <path fill="#8f97a0" d="M15 34.5 27 12.5q1.2-1.6 2.4 0L38.5 34.5z"/>
    <path fill="#747c86" d="M28.4 11.7q.6.2 1 .8L38.5 34.5H30l-3-9z"/>
    <path fill="#a4abb2" d="M1.5 34.5 13.8 6.6q1.4-2 2.8 0L30 34.5z"/>
    <path fill="#858d97" d="M15.4 5.6q.7.2 1.2 1L30 34.5H18.5l2-9-4.5-7z"/>
    <path fill="#fff" d="M10.2 14.8 13.8 6.6q1.4-2 2.8 0l4 8.4-2.8-1.4-2.3 2.6-2.4-2.4z"/>
    <path fill="#fff" d="M24.8 16.6 27 12.5q1.2-1.6 2.4 0l1.8 4.3-2-.8-1.5 1.6-1.4-1.6z"/>
    <path class="snow-cap" fill="#f7fbff" d="M6.5 23.2 10.6 14l8.8-.6 5.6 11-4.4-2.6-3.6 3.4-4.4-3.8z"/>
    <path fill="none" stroke="#6b737d" stroke-width=".9" stroke-linecap="round" d="M8.5 27.5l3-4M12.5 31l2.5-3.5M32 28l1.5 3"/>
    <path fill="var(--pine-dark, #2f7d49)" d="M7 25.5l3.6 9.5H3.4zM33 26.5l3.4 8.5h-6.8z"/>
    <path fill="var(--pine-mid, #459d5c)" d="M12 28.5l2.8 7H9.2z"/>`;
}

export const mountainPicture = () => `<svg viewBox="0 0 40 40" aria-hidden="true">${mountain()}</svg>`;
export const mountainIso = () => `<svg class="iso-sprite" viewBox="0 0 40 40" aria-hidden="true">${mountain()}</svg>`;

// Drawn over a park, so its owner's color stays clear when the park withers.
export const parkEdge = () => `<svg viewBox="0 0 40 40" aria-hidden="true" class="park-edge">
    <rect x="3.5" y="3.5" width="33" height="33" rx="4.5" fill="none" stroke="var(--city)" stroke-width="1.6" stroke-dasharray="4 3"/>
    <path fill="var(--city)" d="M4.5 34.2h8v2a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1z"/></svg>`;

export const parkEdgeIso = () => `<svg viewBox="0 0 100 50" aria-hidden="true" class="park-edge">
    <polygon points="50,4.5 91,25 50,45.5 9,25" fill="none" stroke="var(--city)" stroke-width="2" stroke-dasharray="5 4"/></svg>`;

// Trees and flowers, each drawn upright from the spot [x, y] where it stands on a 100 by 100 tile.
const shade = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r / 3}" fill="#2c3327" opacity=".16"/>`;
const PETALS = ['#ff8fab', '#ffd95a', '#fff', '#b79af0', '#ff9a62'];

const PLANT_ART = {
  trees: {
    spots: [[34, 50], [70, 66], [32, 90]],
    draw: (x, y) => `${shade(x, y, 13)}
      <path stroke="#7a5436" stroke-width="4.5" stroke-linecap="round" d="M${x} ${y - 1}v-12"/>
      <circle cx="${x}" cy="${y - 23}" r="14" fill="var(--leaf-dark, #3a8745)"/>
      <circle cx="${x - 2.5}" cy="${y - 26}" r="10" fill="var(--leaf-mid, #52a858)"/>
      <circle cx="${x - 5}" cy="${y - 29}" r="4.4" fill="var(--leaf-light, #7bc670)"/>
      <path class="snow-cap" fill="#f7fbff" d="M${x - 12} ${y - 28}a13 11 0 0 1 24 0q-6-4-12-1-6 2-12 1z"/>`,
  },
  pines: {
    spots: [[66, 48], [32, 64], [70, 92]],
    draw: (x, y) => `${shade(x, y, 11)}
      <path stroke="#7a5436" stroke-width="4" stroke-linecap="round" d="M${x} ${y - 1}v-8"/>
      <path fill="var(--pine-dark, #2f7d49)" d="M${x} ${y - 32}l13 25h-26z"/>
      <path fill="var(--pine-mid, #459d5c)" d="M${x} ${y - 41}l10 21h-20z"/>
      <path class="snow-cap" fill="#f7fbff" d="M${x} ${y - 41}l6 12q-3 2-6 0t-6 0z"/>`,
  },
  flowers: {
    spots: [[24, 36], [56, 30], [80, 48], [40, 60], [66, 74], [22, 84], [48, 92], [84, 90]],
    draw: (x, y, i) => `
      <path fill="none" stroke="#5c9a45" stroke-width="2" stroke-linecap="round" d="M${x} ${y}v-9M${x} ${y - 1}l-4-4M${x} ${y - 1}l4-4"/>
      <path stroke="${PETALS[i % PETALS.length]}" stroke-width="5" stroke-linecap="round" d="M${x - 3} ${y - 14}h6M${x} ${y - 17}v6"/>
      <circle cx="${x}" cy="${y - 14}" r="2" fill="#e09a2b"/>`,
  },
};

// Every other tile is mirrored, so the plants look less alike. The farthest ones are drawn first.
function plantShapes(kind, index, place) {
  const { spots, draw } = PLANT_ART[kind];
  return spots.map(([x, y]) => place(index % 2 ? 100 - x : x, y))
    .sort((a, b) => a[1] - b[1])
    .map(([x, y], i) => draw(x, y, i + index)).join('');
}

export function plants(kind, index) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true" class="plants">${
    plantShapes(kind, index, (x, y) => [x, y])}</svg>`;
}

// The same plants standing on the diamond, which is the lower half of this picture.
export function plantsIso(kind, index) {
  return `<svg viewBox="0 -50 100 100" aria-hidden="true" class="plants">${
    plantShapes(kind, index, (x, y) => [50 + (x - y) / 2, (x + y) / 4])}</svg>`;
}

// Deterministic tiny grass details so empty land feels lively without randomness.
export function meadow(index) {
  const seed = (index * 37 + 13) % 19;
  if (seed === 0 || seed === 7) {
    const x = 8 + (index * 11) % 24;
    const y = 10 + (index * 17) % 20;
    return `<svg viewBox="0 0 40 40" aria-hidden="true" class="meadow-deco">
      <circle cx="${x}" cy="${y}" r="1.4" fill="#fffdf2" opacity=".75"/>
      <circle cx="${x}" cy="${y}" r=".6" fill="#f0c84b" opacity=".88"/>
    </svg>`;
  }
  if (seed === 3 || seed === 11 || seed === 15) {
    const x = 7 + (index * 13) % 26;
    const y = 12 + (index * 7) % 20;
    return `<svg viewBox="0 0 40 40" aria-hidden="true" class="meadow-deco">
      <path fill="none" stroke="var(--tuft-color, #7fb063)" stroke-width="1.3" stroke-linecap="round" opacity=".55"
        d="M${x} ${y + 3}l-1.5-3M${x + 2} ${y + 3}l.2-3.5M${x + 4} ${y + 3}l1.5-2.6"/>
    </svg>`;
  }
  if (seed === 5) {
    const x = 9 + (index * 19) % 22;
    const y = 11 + (index * 23) % 18;
    return `<svg viewBox="0 0 40 40" aria-hidden="true" class="meadow-deco">
      <circle cx="${x}" cy="${y}" r="1.2" fill="var(--petal-color, #f7a8b8)" opacity=".7"/>
      <circle cx="${x + 4}" cy="${y + 2}" r="1" fill="#ffe680" opacity=".72"/>
    </svg>`;
  }
  return '';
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
    <path fill="#98c47d" d="M0 86 Q105 64 210 80 T420 74 V124 H0z"/>
    <path fill="#a9cf8d" d="M0 90 Q120 76 240 88 T420 82 V124 H0z"/>
    <rect x="0" y="96" width="420" height="22" fill="#d9d1bc"/>
    <rect x="0" y="99" width="420" height="16" fill="#6d7382"/>
    <path stroke="#f7e7ae" stroke-width="2" stroke-dasharray="10 10" d="M0 107h420"/>
    <g transform="translate(24,52) scale(1.15)" data-player="0">${houseTownhouse()}</g>
    <g transform="translate(80,56) scale(1.05)" data-player="0">${park()}</g>
    <g transform="translate(132,54) scale(1.1)" data-player="0">${shop()}</g>
    <g transform="translate(242,50) scale(1.18)" data-player="1">${houseVilla()}</g>
    <g transform="translate(298,55) scale(1.08)" data-player="1">${shop()}</g>
    <g transform="translate(348,54) scale(1.1)" data-player="1">${factory()}</g>
  </svg>`;
}

// 2:1 isometric tabletop diorama geometry (single source of truth for art.js and main.js).
export const ISO = {
  tw: 100,
  th: 50,
  originX: 416,
  originY: 48,
  slabDepth: 36,
  viewW: 932,
  viewH: 556,
};

// Returns the SVG coordinates of the top vertex of tile (col, row), or fractional positions.
export function isoPoint(col, row) {
  return {
    x: ISO.originX + (col - row) * (ISO.tw / 2),
    y: ISO.originY + (col + row) * (ISO.th / 2),
  };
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
    <path fill="none" stroke="#ddd5c0" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#c4baa2" stroke-width="29" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#606675" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#737988" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" d="${arms}"/>
    <path fill="none" stroke="#f7e7ae" stroke-width="2.1" stroke-linecap="round" stroke-dasharray="5.5 6.5" d="${arms}"/>
  </svg>`;
}

// The river runs from the upper right to the lower left, so its banks are on the other two sides.
export function waterIso(index = 0) {
  const shift = (index * 7) % 10;
  return `<svg class="iso-ground-svg" viewBox="0 0 100 50" aria-hidden="true">
    <polygon points="50,0 100,25 50,50 0,25" fill="var(--river-bank, #7ab76e)"/>
    <polygon points="55,2.5 95,22.5 45,47.5 5,27.5" fill="var(--river-edge, #59b2d4)"/>
    <polygon points="59,4.5 91,20.5 41,45.5 9,29.5" fill="var(--river-fill, #70c7e6)"/>
    <path class="pond-glint" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".7"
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
    <ellipse cx="13.5" cy="30" rx="5.5" ry="2" fill="#2c3327" opacity=".18"/>
    <rect x="12" y="21.5" width="3" height="8.5" rx=".9" fill="#7a5436"/>
    <circle cx="13.5" cy="16.5" r="7.5" fill="var(--leaf-dark, #3a8745)"/>
    <circle cx="12" cy="14.5" r="5.3" fill="var(--leaf-mid, #52a858)"/>
    <circle cx="10.7" cy="13" r="2.3" fill="var(--leaf-light, #7bc670)"/>
    <path class="snow-cap" fill="#f7fbff" d="M7.6 15.2c1.3-3.7 4.4-5.7 7.4-5.2 2.4.4 4.2 2.4 5 4.8-1.9-1.2-3.6-.7-5.5-.3-2.2.4-4.5-.4-6.9.7z"/>
    <ellipse cx="26.5" cy="27" rx="4.2" ry="1.6" fill="#2c3327" opacity=".16"/>
    <rect x="25.2" y="19.5" width="2.6" height="7" rx=".7" fill="#7a5436"/>
    <path fill="var(--pine-dark, #2f7d49)" d="M26.5 9.5 32 21.5h-11z"/>
    <path fill="var(--pine-mid, #459d5c)" d="M26.5 9.5 30.2 17.5h-7.4z"/>
    <path class="snow-cap" fill="#f7fbff" d="M26.5 9.5 29.4 15.2c-1.2.5-2-.2-2.9.1-.9.4-1.7.5-2.8-.1z"/>
  </svg>`;
}

// Returns { ground, sprite } for isometric tiles so ground lies flush on the diamond
// and buildings/trees stand upright above the footprint.
export function isoPicture(type, links = [false, true, false, true], people = 4) {
  if (type === 'road') return { ground: roadIso(links), sprite: '' };
  if (type === 'park') return { ground: parkGroundIso(), sprite: parkTreesIso() };
  const shapes = type === 'house' ? housePicture(people) : PICTURES[type]();
  return {
    ground: '',
    sprite: `<svg class="iso-sprite" viewBox="0 0 40 40" aria-hidden="true">${shapes}</svg>`,
  };
}

// Deterministic tiny grass details centered inside the isometric diamond.
export function meadowIso(index) {
  const seed = (index * 37 + 13) % 19;
  if (seed === 0 || seed === 7) {
    const x = 32 + (index * 11) % 36;
    const y = 18 + (index * 7) % 15;
    return `<svg viewBox="0 0 100 50" aria-hidden="true" class="meadow-deco">
      <circle cx="${x}" cy="${y}" r="2.2" fill="#fffdf2" opacity=".78"/>
      <circle cx="${x}" cy="${y}" r="1" fill="#f0c84b" opacity=".9"/>
    </svg>`;
  }
  if (seed === 3 || seed === 11 || seed === 15) {
    const x = 30 + (index * 13) % 40;
    const y = 18 + (index * 9) % 16;
    return `<svg viewBox="0 0 100 50" aria-hidden="true" class="meadow-deco">
      <path fill="none" stroke="var(--tuft-color, #7fb063)" stroke-width="1.8" stroke-linecap="round" opacity=".58"
        d="M${x} ${y + 4}l-2.2-4.2M${x + 3} ${y + 4}l.3-4.8M${x + 6} ${y + 4}l2.1-3.6"/>
    </svg>`;
  }
  if (seed === 5) {
    const x = 32 + (index * 19) % 34;
    const y = 17 + (index * 11) % 15;
    return `<svg viewBox="0 0 100 50" aria-hidden="true" class="meadow-deco">
      <circle cx="${x}" cy="${y}" r="2" fill="var(--petal-color, #f7a8b8)" opacity=".75"/>
      <circle cx="${x + 6}" cy="${y + 2.5}" r="1.6" fill="#ffe680" opacity=".78"/>
    </svg>`;
  }
  return '';
}

