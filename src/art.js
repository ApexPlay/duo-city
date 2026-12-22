// Tile pictures, drawn on a 40 by 40 grid. "var(--city)" is the owner's color.

const PICTURES = {
  house: `
    <path fill="#fffaf0" d="M9 19h22v15H9z"/>
    <path fill="var(--city)" d="M5 20 20 7l15 13z"/>
    <path fill="#7a5a3c" d="M17 25h6v9h-6z"/>
    <path fill="#9fd0e6" d="M11 23h4v4h-4zM25 23h4v4h-4z"/>`,
  shop: `
    <path fill="#fffaf0" d="M6 13h28v21H6z"/>
    <path fill="var(--city)" d="M4 9h32v8a4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0z"/>
    <path fill="#9fd0e6" d="M9 24h12v7H9z"/>
    <path fill="#7a5a3c" d="M24 24h7v10h-7z"/>`,
  factory: `
    <path fill="#8b8f9a" d="M26 6h6v18h-6z"/>
    <path fill="var(--city)" d="M26 6h6v4h-6z"/>
    <path fill="#c3c6ce" d="M5 34V21l8-6v6l8-6v6h14v13z"/>
    <path fill="var(--city)" d="M5 31h30v3H5z"/>
    <path fill="#ffe08a" d="M9 24h4v4H9zM17 24h4v4h-4zM25 24h4v4h-4z"/>`,
  park: `
    <path fill="#c9e6a8" d="M4 4h32v32H4z"/>
    <path fill="#7a5a3c" d="M13 20h3v9h-3zM26 24h3v8h-3z"/>
    <circle cx="14.5" cy="15" r="8" fill="#3f8a4b"/>
    <circle cx="27.5" cy="21" r="6" fill="#58a55c"/>
    <path fill="var(--city)" d="M6 31h12v2H6z"/>`,
  clear: `
    <path fill="none" stroke="#5b4a3a" stroke-width="4" stroke-linecap="round" d="M11 11l18 18M29 11 11 29"/>`,
};

const ROAD_ARMS = ['M20 20V0', 'M20 20H40', 'M20 20V40', 'M20 20H0'];

// links: which sides (up, right, down, left) touch another road.
function road(links) {
  const arms = ROAD_ARMS.filter((_, side) => links[side]).join('') || 'M20 20h.01';
  return `
    <path fill="none" stroke="#6d7280" stroke-width="24" stroke-linecap="round" d="${arms}"/>
    <path fill="none" stroke="#f6e7b4" stroke-width="2" stroke-dasharray="5 5" d="${arms}"/>`;
}

export function picture(type, links = [false, true, false, true]) {
  const shapes = type === 'road' ? road(links) : PICTURES[type];
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${shapes}</svg>`;
}
