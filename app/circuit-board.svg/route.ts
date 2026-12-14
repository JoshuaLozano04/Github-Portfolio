import { BOARD_HEIGHT, BOARD_WIDTH, chips, pads, rings, traces, type Chip } from '@/lib/circuit-layout';

/*
  The static circuit board as one SVG file, built at compile time from lib/circuit-layout.ts.
  It is used as a CSS mask (.circuit-board in globals.css), so its strokes are plain white and the theme's
  --circuit color shows through them. Serving it as a file keeps ~1,000 shapes out of every page's HTML.
*/

export const dynamic = 'force-static';

const VIA_RADIUS = 4.5;

/* A full circle as path commands, so all circles share one <path> element. */
const circle = ([x, y]: [number, number], r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

/* Short pin stubs along every side of a chip, one per grid node. */
function chipPins({ x, y, w, h }: Chip) {
  let d = '';
  for (let px = x + 16; px < x + w; px += 16) d += `M${px} ${y}V${y - 7}M${px} ${y + h}V${y + h + 7}`;
  for (let py = y + 16; py < y + h; py += 16) d += `M${x} ${py}H${x - 7}M${x + w} ${py}H${x + w + 7}`;
  return d;
}

function renderBoard() {
  const tracePaths = traces.map(({ points }) => 'M' + points.map(([x, y]) => `${x} ${y}`).join('L')).join('');
  const vias = traces
    .flatMap((trace) => (trace.startVia ? [circle(trace.start, VIA_RADIUS), circle(trace.end, VIA_RADIUS)] : [circle(trace.end, VIA_RADIUS)]))
    .join('');
  const ringPaths = rings.map((center) => circle(center, 18) + circle(center, 9)).join('');
  const chipShapes = chips
    .map((chip) => `<rect x="${chip.x}" y="${chip.y}" width="${chip.w}" height="${chip.h}" rx="6"/><path d="${chipPins(chip)}"/>`)
    .join('');
  const padShapes = pads.map(([x, y]) => `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5"/>`).join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${BOARD_WIDTH}" height="${BOARD_HEIGHT}" viewBox="0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}" ` +
    `fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${tracePaths}"/><path d="${vias}"/><path d="${ringPaths}"/>${chipShapes}${padShapes}</svg>`
  );
}

export function GET() {
  return new Response(renderBoard(), {
    headers: { 'Content-Type': 'image/svg+xml' }
  });
}
