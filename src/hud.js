// Short texts for the phone HUD, as pure functions. The layout itself is in styles.css.

export const DEMAND_NOTES = {
  high: 'High: build some soon.',
  fine: 'About right.',
  low: 'Low: enough for now.',
};

// The same 50 and 85 marks that are drawn on the demand bars.
export function demandMood(value) {
  if (value >= 85) return 'high';
  return value >= 50 ? 'fine' : 'low';
}

// What the folded demand button says to screen readers, e.g. "Homes low, Shops high, Factories about right".
export function demandHint({ homes, shops, factories }) {
  const words = { high: 'high', fine: 'about right', low: 'low' };
  return [['Homes', homes], ['Shops', shops], ['Factories', factories]]
    .map(([name, value]) => `${name} ${words[demandMood(value)]}`).join(', ');
}

// The timer next to the date, for when the full clock is folded away. Empty while there is nothing to count.
export function shortClock({ over, paused, held, seconds }) {
  if (over) return '';
  if (paused) return 'Paused';
  return held ? '' : `${seconds}s`;
}
