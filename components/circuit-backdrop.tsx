import { CircuitPulses } from '@/components/circuit-pulses';

/*
  Decorative circuit-board backdrop fixed behind every section (geometry in lib/circuit-layout.ts).
  The board never changes, so it is a static SVG file (app/circuit-board.svg) used as a mask over the
  theme's --circuit color and painted once on its own layer. The moving light pulses are drawn on a canvas
  above it (see CircuitPulses for why). Purely visual, so hidden from assistive technology.
*/
export function CircuitBackdrop() {
  return (
    <div aria-hidden="true" className="circuit">
      <div className="circuit-board" />
      <CircuitPulses />
    </div>
  );
}
