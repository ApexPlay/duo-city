// Game speed: how many times faster than normal the month timer runs. It only changes
// how fast real time is turned into game time; rules and saves never see it.

export const SPEEDS = [1, 2, 3];
export const SPEED_KEY = 'metrocity-speed';

// Turns a stored or typed value into a valid speed; anything else is normal speed.
export function parseSpeed(value) {
  const speed = Number(value);
  return SPEEDS.includes(speed) ? speed : 1;
}
