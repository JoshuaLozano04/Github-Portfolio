'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { premiumEase } from '@/lib/motion';
import { useTabPanelActive } from '@/lib/tab-panel';

const TRANSITION_SECONDS = 0.5;
const MIN_GAP_MS = 220;

export function ImageCarousel({ images, title, interval = 5200 }: { images: string[]; title: string; interval?: number }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const lastActionAt = useRef(0);
  const rootRef = useRef<HTMLDivElement>(null);
  // Autoplay only while someone can see the carousel: on screen and in the visible tab panel.
  const inView = useInView(rootRef, { amount: 0.3 });
  const panelActive = useTabPanelActive();
  const autoplay = inView && panelActive && !isPaused;

  const imageCount = images.length;
  const animationLockMs = Math.round(TRANSITION_SECONDS * 1000);

  const goToSlide = useCallback(
    (nextIndex: number) => {
      if (imageCount <= 1) return;

      const now = Date.now();
      if (isAnimating || now - lastActionAt.current < MIN_GAP_MS) return;

      const normalizedIndex = (nextIndex + imageCount) % imageCount;
      if (normalizedIndex === activeIndex) return;

      const movingForward =
        (activeIndex === imageCount - 1 && normalizedIndex === 0) ||
        (normalizedIndex > activeIndex && !(activeIndex === 0 && normalizedIndex === imageCount - 1));

      lastActionAt.current = now;
      setIsAnimating(true);
      setDirection(movingForward ? 1 : -1);
      setActiveIndex(normalizedIndex);
    },
    [activeIndex, imageCount, isAnimating]
  );

  const goToNext = useCallback(() => goToSlide(activeIndex + 1), [activeIndex, goToSlide]);
  const goToPrevious = useCallback(() => goToSlide(activeIndex - 1), [activeIndex, goToSlide]);

  useEffect(() => {
    if (!isAnimating) return;
    const unlock = setTimeout(() => setIsAnimating(false), animationLockMs);
    return () => clearTimeout(unlock);
  }, [animationLockMs, isAnimating]);

  useEffect(() => {
    if (imageCount <= 1 || !autoplay || isAnimating) return;

    const timer = setInterval(() => {
      const now = Date.now();
      if (now - lastActionAt.current < MIN_GAP_MS) return;

      lastActionAt.current = now;
      setDirection(1);
      setIsAnimating(true);
      setActiveIndex((current) => (current + 1) % imageCount);
    }, interval);

    return () => clearInterval(timer);
  }, [autoplay, imageCount, interval, isAnimating]);

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carousel"
      aria-label={`${title} screenshots`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={`${images[activeIndex]}-${activeIndex}`}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 32 : -32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -32 : 32 }}
            transition={{ duration: TRANSITION_SECONDS, ease: premiumEase }}
            drag={imageCount > 1 ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.06}
            dragMomentum={false}
            onDragEnd={(_, info) => {
              if (isAnimating) return;
              const swipe = Math.abs(info.offset.x) + Math.abs(info.velocity.x) * 0.24;
              if (swipe < 110) return;
              if (info.offset.x < 0) {
                goToNext();
                return;
              }
              goToPrevious();
            }}
            className="absolute inset-0 p-2"
            style={{ touchAction: 'pan-y' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[activeIndex]}
              alt={`${title} preview ${activeIndex + 1}`}
              className="h-full w-full object-contain"
              decoding="async"
              draggable={false}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {imageCount > 1 && (
        <div className="flex items-center justify-between gap-3 border-t border-stroke px-2 py-1">
          <div className="flex items-center">
            {images.map((src, slideIndex) => {
              const isActive = slideIndex === activeIndex;
              return (
                <button
                  key={`${src}-${slideIndex}`}
                  type="button"
                  aria-label={`Show screenshot ${slideIndex + 1}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => goToSlide(slideIndex)}
                  disabled={isAnimating}
                  className="grid h-8 w-6 place-items-center"
                >
                  <span className={`block h-2 rounded-full transition-all duration-200 ${isActive ? 'w-4 bg-accent' : 'w-2 bg-fg/30 hover:bg-fg/60'}`} />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1">
            <span className="mr-2 text-sm tabular-nums text-fg-muted">
              {activeIndex + 1} of {imageCount}
            </span>
            <button
              type="button"
              aria-label="Previous screenshot"
              onClick={goToPrevious}
              disabled={isAnimating}
              className="grid h-10 w-10 place-items-center rounded-full text-fg-muted transition-colors hover:bg-fg/10 hover:text-fg"
            >
              <ChevronLeft aria-hidden="true" className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next screenshot"
              onClick={goToNext}
              disabled={isAnimating}
              className="grid h-10 w-10 place-items-center rounded-full text-fg-muted transition-colors hover:bg-fg/10 hover:text-fg"
            >
              <ChevronRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
