import { BOARD_HEIGHT, BOARD_WIDTH, chips, traces, type Trace } from '@/lib/circuit-layout';

/*
  Draws the moving part of the circuit backdrop (components/circuit-pulses.tsx) and runs its frame loop.
  Kept free of the DOM so the same code runs in a Web Worker on an OffscreenCanvas
  (lib/circuit-pulses.worker.ts) or, where that is unsupported, on the page's own canvas.

  Each pulse is a short dash that travels along its trace and then rests (timings in lib/circuit-layout.ts).
  The via at the end flashes as the dash arrives, and the chip cores breathe.
*/

type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/* What the page tells the renderer: canvas size in CSS pixels, theme accent as RGB channels, and whether to move. */
export type PulseState = { width: number; height: number; pixelRatio: number; accent: string; animate: boolean };

const PULSE_LENGTH = 40;
const BREATHE_SECONDS = 5;
const FLASH_RISE = 0.25;
const FLASH_FADE = 0.8;

type PulsingTrace = Trace & { pulse: NonNullable<Trace['pulse']> };
const pulses = traces.filter((trace): trace is PulsingTrace => trace.pulse !== null);

/* Seconds into the pulse's current cycle. */
const cycleTime = ({ pulse }: PulsingTrace, seconds: number) => (seconds + pulse.offset) % pulse.period;

const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
const easeInOut = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/* Adds the part of a trace between two distances along it to the current path. */
function addTraceSection(context: Context2D, trace: Trace, from: number, to: number) {
  const { points, distances } = trace;
  const pointAt = (segment: number, distance: number) => {
    const t = (distance - distances[segment - 1]) / (distances[segment] - distances[segment - 1]);
    return [lerp(points[segment - 1][0], points[segment][0], t), lerp(points[segment - 1][1], points[segment][1], t)] as const;
  };
  let started = false;
  for (let segment = 1; segment < points.length; segment++) {
    if (distances[segment] < from) continue;
    if (distances[segment - 1] > to) break;
    if (!started) {
      context.moveTo(...pointAt(segment, Math.max(from, distances[segment - 1])));
      started = true;
    }
    context.lineTo(...pointAt(segment, Math.min(to, distances[segment])));
  }
}

/* The arrival flash, as [opacity, scale], `since` seconds after the dash's head reaches the via. */
function arrivalAt(since: number): [number, number] {
  if (since < 0 || since >= FLASH_RISE + FLASH_FADE) return [0, 1];
  if (since < FLASH_RISE) {
    const t = easeOut(since / FLASH_RISE);
    return [t, lerp(0.6, 1.3, t)];
  }
  const t = easeOut((since - FLASH_RISE) / FLASH_FADE);
  return [1 - t, lerp(1.3, 1.8, t)];
}

function drawFrame(context: Context2D, accent: string, seconds: number, animate: boolean) {
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, context.canvas.width, context.canvas.height);
  context.restore();

  // Chip cores: still at their dimmest when motion is reduced.
  context.fillStyle = `rgb(${accent} / 0.14)`;
  context.strokeStyle = `rgb(${accent} / 0.4)`;
  context.lineWidth = 1;
  chips.forEach((chip, index) => {
    const phase = animate ? (((seconds + index * 1.3) / BREATHE_SECONDS) % 1) : 0;
    const inset = Math.min(14, Math.min(chip.w, chip.h) * 0.25);
    context.globalAlpha = lerp(0.4, 1, easeInOut(phase < 0.5 ? phase * 2 : 2 - phase * 2));
    context.beginPath();
    context.roundRect(chip.x + inset, chip.y + inset, chip.w - inset * 2, chip.h - inset * 2, 3);
    context.fill();
    context.stroke();
  });
  context.globalAlpha = 1;
  if (!animate) return;

  // All dashes go into one path so they are stroked in a single call.
  context.beginPath();
  for (const trace of pulses) {
    const time = cycleTime(trace, seconds);
    if (time >= trace.pulse.travel) continue;
    const head = (time / trace.pulse.travel) * (trace.length + PULSE_LENGTH);
    const tail = Math.max(0, head - PULSE_LENGTH);
    if (tail < trace.length) addTraceSection(context, trace, tail, Math.min(head, trace.length));
  }
  context.strokeStyle = `rgb(${accent} / 0.9)`;
  context.lineWidth = 2;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke();

  context.fillStyle = `rgb(${accent} / 0.5)`;
  for (const trace of pulses) {
    const arrival = (trace.pulse.travel * trace.length) / (trace.length + PULSE_LENGTH);
    const [opacity, scale] = arrivalAt(cycleTime(trace, seconds) - arrival);
    if (opacity <= 0) continue;
    context.globalAlpha = opacity;
    context.beginPath();
    context.arc(trace.end[0], trace.end[1], 7 * scale, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

// Workers in some browsers lack requestAnimationFrame; a 60fps timer stands in there.
const requestFrame: (callback: (time: number) => void) => number =
  typeof requestAnimationFrame === 'function'
    ? (callback) => requestAnimationFrame(callback)
    : (callback) => setTimeout(() => callback(performance.now()), 1000 / 60) as unknown as number;
const cancelFrame: (id: number) => void =
  typeof cancelAnimationFrame === 'function' ? (id) => cancelAnimationFrame(id) : (id) => clearTimeout(id);

/* Owns one canvas: apply a new PulseState with update(), and stop the loop with dispose(). */
export function createPulseRenderer(canvas: HTMLCanvasElement | OffscreenCanvas) {
  const context = canvas.getContext('2d') as Context2D | null;
  let state: PulseState | null = null;
  let frameId = 0;

  const tick = (time: number) => {
    if (!context || !state) return;
    drawFrame(context, state.accent, time / 1000, true);
    frameId = requestFrame(tick);
  };

  const update = (next: PulseState) => {
    if (!context) return;
    const pixelWidth = Math.round(next.width * next.pixelRatio);
    const pixelHeight = Math.round(next.height * next.pixelRatio);
    // Resizing a canvas reallocates and clears it, so only do it when the size really changed.
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    // Match the board SVG's viewBox with preserveAspectRatio="xMidYMid slice", at device resolution.
    const scale = Math.max(next.width / BOARD_WIDTH, next.height / BOARD_HEIGHT) * next.pixelRatio;
    context.setTransform(scale, 0, 0, scale, (pixelWidth - BOARD_WIDTH * scale) / 2, (pixelHeight - BOARD_HEIGHT * scale) / 2);

    state = next;
    cancelFrame(frameId);
    // With reduced motion the board is a still picture, redrawn only when something changes.
    if (next.animate) frameId = requestFrame(tick);
    else drawFrame(context, next.accent, 0, false);
  };

  const dispose = () => {
    cancelFrame(frameId);
    state = null;
  };

  return { update, dispose };
}
