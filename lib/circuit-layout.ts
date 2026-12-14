/*
  Geometry for the circuit-board backdrop: dense bundles of parallel traces that jog at 45°, ending in vias,
  running out of chips and filling the space between them. Generated once at module load from a fixed seed,
  so the server-rendered board (app/circuit-board.svg) and the client's pulse canvas (components/circuit-pulses.tsx)
  always agree. The drawing is BOARD_WIDTH×BOARD_HEIGHT and scaled to cover the screen.

  Routing works on a grid. Traces move node to node in eight directions and claim every node they pass,
  so no two traces touch; diagonal steps also claim their midpoint, so diagonals never cross.
  A bus is a group of lanes side by side that follow the same plan, which keeps them parallel.
*/

export type Point = [number, number];
type Cell = [number, number];
type Direction = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export const BOARD_WIDTH = 1600;
export const BOARD_HEIGHT = 900;
export const GRID = 16;

const COLUMNS = BOARD_WIDTH / GRID;
const ROWS = Math.ceil(BOARD_HEIGHT / GRID);
// Traces may run a node past the edge so they leave the screen instead of stopping short of it.
const BOUNDS = { minI: -1, maxI: COLUMNS + 1, minJ: -1, maxJ: ROWS + 1 };
const SEED = 20261214;

const DIRECTIONS: Direction[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const STEP: Record<Direction, Cell> = {
  N: [0, -1],
  NE: [1, -1],
  E: [1, 0],
  SE: [1, 1],
  S: [0, 1],
  SW: [-1, 1],
  W: [-1, 0],
  NW: [-1, -1]
};

/* Turns a direction by 45° steps (positive is clockwise). */
const rotate = (direction: Direction, eighths: number) => DIRECTIONS[(DIRECTIONS.indexOf(direction) + eighths + 8) % 8];

// Chips, rings and pad grids in grid cells. Chips leave room around them for their pins.
const CHIP_CELLS = [
  { i: 6, j: 5, w: 8, h: 6 },
  { i: 84, j: 6, w: 8, h: 8 },
  { i: 6, j: 42, w: 7, h: 7 },
  { i: 83, j: 43, w: 9, h: 6 },
  { i: 45, j: 24, w: 10, h: 8 },
  { i: 30, j: 12, w: 3, h: 3 },
  { i: 66, j: 14, w: 3, h: 3 },
  { i: 24, j: 31, w: 4, h: 3 },
  { i: 71, j: 35, w: 3, h: 3 },
  { i: 57, j: 46, w: 4, h: 4 },
  { i: 35, j: 46, w: 3, h: 3 }
];
const RING_CELLS: Cell[] = [
  [40, 38],
  [64, 7],
  [16, 22]
];
const PAD_GRID = { i: 75, j: 22, columns: 3, rows: 2 };

/* Deterministic pseudo-random numbers (mulberry32), so every render produces the same board. */
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const toPoint = ([i, j]: Cell): Point => [i * GRID, j * GRID];

/* Keeps only a lane's end points and corners. */
function corners(cells: Cell[]): Point[] {
  const heading = (from: Cell, to: Cell) => `${Math.sign(to[0] - from[0])},${Math.sign(to[1] - from[1])}`;
  const kept = cells.filter(
    (cell, index) => index === 0 || index === cells.length - 1 || heading(cells[index - 1], cell) !== heading(cell, cells[index + 1])
  );
  return kept.map(toPoint);
}

function generateBoard() {
  const random = createRandom(SEED);
  const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));

  const claimedNodes = new Set<string>();
  const claimedDiagonals = new Set<string>();
  const nodeKey = (i: number, j: number) => `${i},${j}`;
  const isFree = (i: number, j: number) =>
    i >= BOUNDS.minI && i <= BOUNDS.maxI && j >= BOUNDS.minJ && j <= BOUNDS.maxJ && !claimedNodes.has(nodeKey(i, j));
  const claimArea = (i0: number, j0: number, i1: number, j1: number) => {
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) claimedNodes.add(nodeKey(i, j));
  };

  const lanes: { cells: Cell[]; startVia: boolean }[] = [];

  /* Straight runs along the base direction, with short 45° jogs to one side and back. */
  function planRoute(base: Direction, steps: number, leadIn: number) {
    const plan: Direction[] = [];
    let direction = base;
    let remaining = leadIn;
    let side = random() < 0.5 ? 1 : -1;
    while (plan.length < steps) {
      plan.push(direction);
      if (--remaining > 0) continue;
      if (direction === base) {
        direction = rotate(base, side);
        remaining = between(2, 5);
      } else {
        direction = base;
        remaining = between(3, 12);
        if (random() < 0.5) side = -side;
      }
    }
    return plan;
  }

  /* Follows the plan from `start` until it ends or the next node is taken. Claims nothing. */
  function walk(start: Cell, plan: Direction[]) {
    const cells: Cell[] = [start];
    const diagonals: string[] = [];
    if (!isFree(...start)) return { cells: [], diagonals };
    const visited = new Set([nodeKey(...start)]);
    let [i, j] = start;
    for (const direction of plan) {
      const [dx, dy] = STEP[direction];
      const next = nodeKey(i + dx, j + dy);
      if (!isFree(i + dx, j + dy) || visited.has(next)) break;
      if (dx !== 0 && dy !== 0) {
        const midpoint = `${2 * i + dx},${2 * j + dy}`;
        if (claimedDiagonals.has(midpoint)) break;
        diagonals.push(midpoint);
      }
      i += dx;
      j += dy;
      visited.add(next);
      cells.push([i, j]);
    }
    return { cells, diagonals };
  }

  /*
    Routes lanes side by side. Each lane stops where it is blocked, and lanes end a few steps apart
    so their vias are staggered. `anchors` are chip pins the lanes start from, drawn but not claimed.
  */
  function routeBus(starts: Cell[], base: Direction, steps: number, options: { anchors?: Cell[]; minSteps: number }) {
    const plan = planRoute(base, steps, between(2, 6));
    starts.forEach((start, index) => {
      const { cells, diagonals } = walk(start, plan.slice(0, steps - between(0, 3)));
      if (cells.length - 1 < options.minSteps) return;
      cells.forEach(([i, j]) => claimedNodes.add(nodeKey(i, j)));
      diagonals.forEach((midpoint) => claimedDiagonals.add(midpoint));
      const anchor = options.anchors?.[index];
      lanes.push({ cells: anchor ? [anchor, ...cells] : cells, startVia: !anchor });
    });
  }

  // Chips, rings and the pad grid claim their space (plus a one-node margin) before any routing.
  for (const { i, j, w, h } of CHIP_CELLS) claimArea(i - 1, j - 1, i + w + 1, j + h + 1);
  for (const [i, j] of RING_CELLS) claimArea(i - 2, j - 2, i + 2, j + 2);
  claimArea(PAD_GRID.i - 1, PAD_GRID.j - 1, PAD_GRID.i + PAD_GRID.columns * 2, PAD_GRID.j + PAD_GRID.rows * 2);

  // Buses leave each side of each chip from a run of its pins.
  for (const { i, j, w, h } of CHIP_CELLS) {
    const large = w >= 7;
    const sides: { direction: Direction; pins: Cell[] }[] = [
      { direction: 'N', pins: Array.from({ length: w - 1 }, (_, k): Cell => [i + 1 + k, j]) },
      { direction: 'S', pins: Array.from({ length: w - 1 }, (_, k): Cell => [i + 1 + k, j + h]) },
      { direction: 'W', pins: Array.from({ length: h - 1 }, (_, k): Cell => [i, j + 1 + k]) },
      { direction: 'E', pins: Array.from({ length: h - 1 }, (_, k): Cell => [i + w, j + 1 + k]) }
    ];
    for (const { direction, pins } of sides) {
      const busCount = large ? between(1, 2) : random() < 0.7 ? 1 : 0;
      for (let bus = 0; bus < busCount; bus++) {
        const laneCount = between(Math.min(2, pins.length), Math.min(5, pins.length));
        const first = between(0, pins.length - laneCount);
        const anchors = pins.slice(first, first + laneCount);
        const [dx, dy] = STEP[direction];
        const starts = anchors.map(([pi, pj]): Cell => [pi + dx * 2, pj + dy * 2]);
        routeBus(starts, direction, between(12, 45), { anchors, minSteps: 2 });
      }
    }
  }

  // Free-standing buses fill the rest of the board.
  const orthogonal: Direction[] = ['N', 'E', 'S', 'W'];
  for (let attempt = 0; attempt < 1600; attempt++) {
    const base = orthogonal[between(0, 3)];
    const [px, py] = STEP[rotate(base, 2)];
    const origin: Cell = [between(BOUNDS.minI, BOUNDS.maxI), between(BOUNDS.minJ, BOUNDS.maxJ)];
    const laneCount = [1, 1, 2, 2, 3, 3, 4, 5][between(0, 7)];
    const starts = Array.from({ length: laneCount }, (_, k): Cell => [origin[0] + px * k, origin[1] + py * k]);
    routeBus(starts, base, between(6, 36), { minSteps: 3 });
  }

  const traces = lanes.map(({ cells, startVia }) => {
    const points = corners(cells);
    const distances = points.map(() => 0);
    for (let k = 1; k < points.length; k++) {
      distances[k] = distances[k - 1] + Math.hypot(points[k][0] - points[k - 1][0], points[k][1] - points[k - 1][1]);
    }
    return {
      points,
      distances,
      length: distances[distances.length - 1],
      start: points[0],
      end: points[points.length - 1],
      startVia,
      pulse: null as null | { travel: number; period: number; offset: number }
    };
  });

  /*
    A share of the longer traces carry pulses. All pulses move at the same speed; each rests a different
    time between runs and starts at its own point in the cycle, so they arrive in scattered bursts.
  */
  const PULSE_SPEED = 170;
  const candidates = traces.filter((trace) => trace.length >= 180);
  for (const trace of candidates) {
    if (random() > 0.32) continue;
    const travel = (trace.length + 40) / PULSE_SPEED;
    const period = travel + 1.2 + random() * 4;
    trace.pulse = { travel, period, offset: random() * period };
  }

  return {
    traces,
    chips: CHIP_CELLS.map(({ i, j, w, h }) => ({ x: i * GRID, y: j * GRID, w: w * GRID, h: h * GRID })),
    rings: RING_CELLS.map(toPoint),
    pads: Array.from({ length: PAD_GRID.columns * PAD_GRID.rows }, (_, k): Point =>
      toPoint([PAD_GRID.i + (k % PAD_GRID.columns) * 2, PAD_GRID.j + Math.floor(k / PAD_GRID.columns) * 2])
    )
  };
}

export const { traces, chips, rings, pads } = generateBoard();

export type Trace = (typeof traces)[number];
export type Chip = (typeof chips)[number];
