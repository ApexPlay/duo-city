// Renders a small accessible inline SVG growth chart for the end-of-game dialog.

export function growthChart(series, names, mode) {
  if (!series.length || series[0].length < 2) return '';
  const w = 260;
  const h = 88;
  const pad = { top: 10, right: 10, bottom: 18, left: 10 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const maxVal = Math.max(10, ...series.flat());
  const count = series[0].length;
  const xAt = (i) => pad.left + (i / (count - 1)) * plotW;
  const yAt = (v) => pad.top + plotH - (v / maxVal) * plotH;
  const colors = ['var(--blue)', 'var(--red)'];

  const lines = series.map((pts, player) => {
    const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)} ${yAt(v).toFixed(1)}`).join(' ');
    const dash = player === 1 ? ' stroke-dasharray="5 3"' : '';
    const last = pts[pts.length - 1];
    return `
      <path d="${d}" fill="none" stroke="${colors[player]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"${dash}/>
      <circle cx="${xAt(pts.length - 1).toFixed(1)}" cy="${yAt(last).toFixed(1)}" r="3.4" fill="${colors[player]}" stroke="#fff" stroke-width="1.2"/>`;
  }).join('');

  const summary = mode === 'duo'
    ? `Score growth: ${names[0]} ended at ${series[0].at(-1)}, ${names[1]} ended at ${series[1].at(-1)}`
    : `Score growth from ${series[0][0]} to ${series[0].at(-1)} points`;

  return `
    <div class="growth-chart">
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${summary}">
        <line x1="${pad.left}" y1="${pad.top + plotH}" x2="${w - pad.right}" y2="${pad.top + plotH}" stroke="var(--line)" stroke-width="1.4"/>
        <line x1="${pad.left}" y1="${pad.top}" x2="${w - pad.right}" y2="${pad.top}" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 3"/>
        ${lines}
        <text x="${pad.left}" y="${h - 4}" font-size="9" fill="var(--soft)">Start</text>
        <text x="${w - pad.right}" y="${h - 4}" font-size="9" fill="var(--soft)" text-anchor="end">End</text>
      </svg>
    </div>`;
}
