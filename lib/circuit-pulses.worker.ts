import { createPulseRenderer, type PulseState } from '@/lib/circuit-pulses-renderer';

/*
  Runs the circuit backdrop's pulse animation off the main thread (started by components/circuit-pulses.tsx).
  The page sends the OffscreenCanvas once, then a new PulseState whenever size, theme or motion preference changes.
*/

type Message = { type: 'init'; canvas: OffscreenCanvas } | { type: 'state'; state: PulseState };

let renderer: ReturnType<typeof createPulseRenderer> | null = null;

self.onmessage = (event: MessageEvent<Message>) => {
  const message = event.data;
  if (message.type === 'init') renderer = createPulseRenderer(message.canvas);
  else renderer?.update(message.state);
};
