// Rotating the 2.5D map. This is only a view setting: the game grid never changes. `turn` is how many
// quarter turns clockwise the camera has moved (0 to 3), and `n` is the side of the square map.
// Everything that maps a game position to the screen goes through these functions, so there is one place to get right.
// Directions are numbered like the road links: 0 up, 1 right, 2 down, 3 left (up is row - 1).

export const TURNS = 4;

const step = (turn) => ((turn % TURNS) + TURNS) % TURNS;

// A cell (row, col) of the game as the cell [row, col] it is drawn at after `turn` quarter turns.
export function rotateCell(row, col, turn, n) {
  let r = row;
  let c = col;
  for (let i = step(turn); i > 0; i--) [r, c] = [c, n - 1 - r];
  return [r, c];
}

// The game cell that is drawn at (row, col) after `turn` quarter turns. The opposite of rotateCell.
export function unrotateCell(row, col, turn, n) {
  return rotateCell(row, col, TURNS - step(turn), n);
}

// The same for a point in tile units (x is along the columns, y along the rows), so 0 to n at the map edges.
export function rotatePoint(x, y, turn, n) {
  let px = x;
  let py = y;
  for (let i = step(turn); i > 0; i--) [px, py] = [n - py, px];
  return [px, py];
}

export function unrotatePoint(x, y, turn, n) {
  return rotatePoint(x, y, TURNS - step(turn), n);
}

// A game direction (0 up, 1 right, 2 down, 3 left) as it points on the rotated map, and back.
export const rotateDir = (dir, turn) => (dir + step(turn)) % TURNS;
export const unrotateDir = (dir, turn) => (dir - step(turn) + TURNS) % TURNS;

// Four flags in game order (up, right, down, left), such as road links, put in the order they appear on the rotated map.
export function rotateLinks(links, turn) {
  const out = [];
  links.forEach((flag, dir) => { out[rotateDir(dir, turn)] = flag; });
  return out;
}

// The road a building turns to, chosen in the game's own directions so it is the same road at every turn:
// down first, then right, up and left. `near` is [up, right, down, left] for the roads that touch it.
// With no road it keeps facing down. The answer is a game direction; rotateDir puts it on the turned map.
export function roadSide(near) {
  return [2, 1, 0, 3].find((dir) => near[dir]) ?? 2;
}
