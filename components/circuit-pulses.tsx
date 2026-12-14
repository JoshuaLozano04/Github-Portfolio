'use client';

import { useEffect, useRef } from 'react';
import { createPulseRenderer, type PulseState } from '@/lib/circuit-pulses-renderer';

/*
  The moving part of the circuit backdrop, drawn on a canvas (drawing code in lib/circuit-pulses-renderer.ts).

  Why a canvas and not animated SVG: SVG stroke and child animations cannot run on the compositor, so the
  browser re-rasterized the whole full-screen SVG every frame. That stole the frame budget from scrolling,
  and because the glass tiles blur whatever is behind them, it forced every tile to re-blur as well.

  Why a Web Worker: on the main thread, the animation shared each frame with everything a section change
  starts (React updates, viewport observers, entrance animations), so it stuttered right when the page moved.
  With an OffscreenCanvas the worker draws and presents frames on its own, whatever the page is doing, and the
  page gets that time back. Browsers without OffscreenCanvas fall back to drawing on the main thread.
  The animation never pauses for scrolling: a frozen backdrop on every section change looked broken.

  The canvas is created here rather than rendered by React because control of a canvas can be handed to a
  worker only once, and React's development mode mounts every effect twice.
*/

// A full-screen canvas at 2x or 3x is a large texture to redraw every frame, for faint 2px lines under a blur.
const MAX_PIXEL_RATIO = 1.5;

type Renderer = { update: (state: PulseState) => void; dispose: () => void };

/* Starts the renderer in a worker when the browser can, otherwise on this thread. */
function startRenderer(canvas: HTMLCanvasElement): Renderer {
  if (typeof Worker !== 'undefined' && 'transferControlToOffscreen' in canvas) {
    try {
      const worker = new Worker(new URL('../lib/circuit-pulses.worker.ts', import.meta.url));
      const offscreen = canvas.transferControlToOffscreen();
      worker.postMessage({ type: 'init', canvas: offscreen }, [offscreen]);
      return {
        update: (state) => worker.postMessage({ type: 'state', state }),
        dispose: () => worker.terminate()
      };
    } catch {
      // The worker could not start; draw on this thread instead.
    }
  }
  return createPulseRenderer(canvas);
}

export function CircuitPulses() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%';
    host.appendChild(canvas);

    const root = document.documentElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const renderer = startRenderer(canvas);
    let sent: PulseState | null = null;

    // Reads everything the drawing depends on and sends it to the renderer, but only when something changed.
    const sync = () => {
      const next: PulseState = {
        width: host.clientWidth,
        height: host.clientHeight,
        pixelRatio: Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO),
        accent: getComputedStyle(root).getPropertyValue('--accent').trim(),
        animate: !reducedMotion.matches
      };
      if (sent && (Object.keys(next) as (keyof PulseState)[]).every((key) => next[key] === sent?.[key])) return;
      sent = next;
      renderer.update(next);
    };

    const themeObserver = new MutationObserver(sync);

    sync();
    window.addEventListener('resize', sync);
    reducedMotion.addEventListener('change', sync);
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });

    return () => {
      renderer.dispose();
      canvas.remove();
      window.removeEventListener('resize', sync);
      reducedMotion.removeEventListener('change', sync);
      themeObserver.disconnect();
    };
  }, []);

  return <div ref={hostRef} />;
}
