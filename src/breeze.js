// A mild breeze: a handful of drifting leaves, petals or flecks in one overlay layer.
// This file only decides what to draw; styles.css moves it with transform-only animations.

export const BREEZE_COUNT = 8;

const KINDS = { spring: 'petal', summer: 'leaf-green', autumn: 'leaf', winter: 'fleck' };

// The pieces of the breeze for a season. Pure, so the same season always gives the same layout.
export function breezeParticles(season, count = BREEZE_COUNT) {
  const kind = KINDS[season] || KINDS.summer;
  return Array.from({ length: count }, (_, i) => ({
    kind,
    top: Math.round(((i * 37 + 11) % 90) + 3), // percent down the screen
    dur: 22 + ((i * 5) % 9) * 2, // slow: 22 to 38 seconds across
    delay: -Math.round(((i * 13) % count) * (30 / count)), // start spread out along the way
    size: 8 + (i % 3) * 2, // px
    bob: 8 + ((i * 3) % 5) * 3, // px of up and down wobble
  }));
}

// Whether the wind should be showing or sounding: only in a started game, in a visible tab.
export function breezeOn({ inGame, hidden, far = false }) {
  return Boolean(inGame) && !hidden && !far;
}

// Gain of the wind sound (very quiet); zero whenever it should be silent.
export function windGain({ muted, inGame, hidden }) {
  return !muted && inGame && !hidden ? 0.04 : 0;
}

export function breezeHtml(season) {
  if (season === 'winter') {
    return Array.from({ length: 16 }, (_, i) => {
      const dur = 15 + ((i * 7) % 10);
      return `<i class="bz fleck" style="left:${(i * 37 + 5) % 100}%;--bz-s:${3 + (i % 3)}px;--bz-b:${14 + ((i * 5) % 4) * 6}px;animation-duration:${dur}s;animation-delay:-${((i * 11) % 16) * dur / 16}s"></i>`;
    }).join('');
  }
  return breezeParticles(season).map((p) => (
    `<i class="bz ${p.kind}" style="top:${p.top}%;--bz-s:${p.size}px;--bz-b:${p.bob}px;animation-duration:${p.dur}s;animation-delay:${p.delay}s"></i>`
  )).join('') + '<u class="bz-streak" style="top:30%"></u><u class="bz-streak" style="top:68%"></u>';
}
