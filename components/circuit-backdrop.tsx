import type { CSSProperties } from 'react';

/*
  Decorative circuit-board backdrop fixed behind every section: chips joined by bundles of traces that
  bend at 45°, ending in vias. Light pulses travel along some traces, and the via at the end flashes as
  each pulse arrives. Everything is computed here at render time from the layout below (no client JS);
  colors and motion live in globals.css (.circuit*). Purely visual, so hidden from assistive technology.
*/

type Point = [number, number];
type Direction = 'N' | 'S' | 'E' | 'W' | 'NE' | 'NW' | 'SE' | 'SW';

const STEP: Record<Direction, Point> = {
  N: [0, -1],
  S: [0, 1],
  E: [1, 0],
  W: [-1, 0],
  NE: [1, -1],
  NW: [-1, -1],
  SE: [1, 1],
  SW: [-1, 1]
};

// The drawing is 1600×900 and scaled to cover the screen.
const chips = [
  { x: 100, y: 90, w: 130, h: 90 },
  { x: 1370, y: 110, w: 120, h: 120 },
  { x: 90, y: 690, w: 120, h: 110 },
  { x: 1350, y: 700, w: 150, h: 100 },
  { x: 720, y: 390, w: 160, h: 120 }
];

/*
  Each bus is a bundle of parallel traces leaving a chip edge. `start` is the bundle's center on the edge;
  each segment is a direction and a distance (for diagonals, the distance along each axis).
*/
const buses: { start: Point; count: number; segments: [Direction, number][] }[] = [
  { start: [230, 135], count: 4, segments: [['E', 160], ['SE', 70], ['E', 220], ['NE', 45], ['E', 30]] },
  { start: [165, 180], count: 3, segments: [['S', 140], ['SE', 60], ['S', 160], ['SW', 45]] },
  { start: [1370, 170], count: 4, segments: [['W', 140], ['SW', 70], ['W', 200], ['SW', 35]] },
  { start: [1430, 230], count: 3, segments: [['S', 120], ['SW', 50], ['S', 140]] },
  { start: [210, 745], count: 4, segments: [['E', 150], ['NE', 80], ['E', 200]] },
  { start: [150, 690], count: 3, segments: [['N', 120], ['NE', 50], ['N', 110]] },
  { start: [1350, 750], count: 4, segments: [['W', 170], ['NW', 65], ['W', 220], ['SW', 35]] },
  { start: [1425, 700], count: 3, segments: [['N', 110], ['NW', 55], ['N', 120]] },
  { start: [720, 450], count: 3, segments: [['W', 120], ['NW', 65], ['W', 110], ['N', 60]] },
  { start: [880, 450], count: 3, segments: [['E', 120], ['SE', 65], ['E', 130], ['S', 60]] },
  { start: [800, 390], count: 4, segments: [['N', 90], ['NE', 50], ['N', 120]] },
  { start: [800, 510], count: 4, segments: [['S', 90], ['SW', 50], ['S', 130]] }
];

const TRACE_GAP = 14;

const unit = ([x, y]: Point): Point => {
  const length = Math.hypot(x, y);
  return [x / length, y / length];
};

/* Shifts a polyline sideways by `distance`, mitering the corners so parallel traces stay evenly spaced. */
function offsetPolyline(points: Point[], distance: number): Point[] {
  const normals = points.slice(1).map((point, i) => {
    const [dx, dy] = unit([point[0] - points[i][0], point[1] - points[i][1]]);
    return [-dy, dx] as Point;
  });
  return points.map(([x, y], i) => {
    const before = normals[Math.max(0, i - 1)];
    const after = normals[Math.min(normals.length - 1, i)];
    const miter = unit([before[0] + after[0], before[1] + after[1]]);
    const scale = distance / (miter[0] * after[0] + miter[1] * after[1]);
    return [x + miter[0] * scale, y + miter[1] * scale];
  });
}

const round = (value: number) => Math.round(value * 10) / 10;

// Every trace, flattened, with the length its pulse travels.
const traces = buses.flatMap((bus, busIndex) => {
  const centerLine: Point[] = [bus.start];
  for (const [direction, distance] of bus.segments) {
    const [x, y] = centerLine[centerLine.length - 1];
    centerLine.push([x + STEP[direction][0] * distance, y + STEP[direction][1] * distance]);
  }
  return Array.from({ length: bus.count }, (_, i) => {
    const points = offsetPolyline(centerLine, (i - (bus.count - 1) / 2) * TRACE_GAP);
    const length = points.slice(1).reduce((sum, point, j) => sum + Math.hypot(point[0] - points[j][0], point[1] - points[j][1]), 0);
    return {
      d: 'M' + points.map(([x, y]) => `${round(x)} ${round(y)}`).join(' L'),
      start: points[0],
      end: points[points.length - 1],
      length: Math.round(length),
      // Roughly half the traces carry pulses, spread across buses; timings are fixed so the server render is stable.
      pulse: (busIndex + i) % 2 === 0,
      duration: 3.2 + ((busIndex * 7 + i * 3) % 9) * 0.45,
      delay: -(((busIndex * 5 + i * 11) % 13) * 0.6)
    };
  });
});

/* Short pin stubs along every side of a chip, every 12px. */
function chipPins({ x, y, w, h }: (typeof chips)[number]) {
  let d = '';
  for (let px = x + 10; px <= x + w - 10; px += 12) d += `M${px} ${y} V${y - 7} M${px} ${y + h} V${y + h + 7} `;
  for (let py = y + 10; py <= y + h - 10; py += 12) d += `M${x} ${py} H${x - 7} M${x + w} ${py} H${x + w + 7} `;
  return d.trim();
}

export function CircuitBackdrop() {
  return (
    <svg aria-hidden="true" className="circuit" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <g className="circuit-board" fill="none">
        {traces.map((trace, index) => (
          <path key={`trace-${index}`} d={trace.d} />
        ))}
        {chips.map((chip, index) => (
          <g key={`chip-${index}`}>
            <path d={chipPins(chip)} />
            <rect x={chip.x} y={chip.y} width={chip.w} height={chip.h} rx="6" />
          </g>
        ))}
        {traces.map((trace, index) => (
          <g key={`ends-${index}`}>
            <rect x={trace.start[0] - 3} y={trace.start[1] - 3} width="6" height="6" />
            <circle cx={trace.end[0]} cy={trace.end[1]} r="4.5" />
          </g>
        ))}
      </g>

      {/* Chip cores breathe slowly, each on its own offset. */}
      {chips.map((chip, index) => (
        <rect
          key={`core-${index}`}
          className="circuit-core"
          x={chip.x + 14}
          y={chip.y + 14}
          width={chip.w - 28}
          height={chip.h - 28}
          rx="3"
          style={{ animationDelay: `${index * -1.3}s` }}
        />
      ))}

      {/* A pulse is a short dash on a copy of its trace; the via at the end flashes on the same clock as it arrives. */}
      {traces
        .filter((trace) => trace.pulse)
        .map((trace, index) => {
          const timing = {
            '--len': `${trace.length}px`,
            animationDuration: `${trace.duration}s`,
            animationDelay: `${trace.delay}s`
          } as CSSProperties;
          return (
            <g key={`pulse-${index}`}>
              <path className="circuit-pulse circuit-pulse--glow" d={trace.d} style={timing} />
              <path className="circuit-pulse" d={trace.d} style={timing} />
              <circle className="circuit-arrival" cx={trace.end[0]} cy={trace.end[1]} r="7" style={timing} />
            </g>
          );
        })}
    </svg>
  );
}
