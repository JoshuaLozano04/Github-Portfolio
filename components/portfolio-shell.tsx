"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ArrowUp, Moon, Sun } from 'lucide-react';
import type { LocaleCopy } from "@/data/portfolio";
import { useTheme } from '@/components/theme-provider';
import { SECTION_IDS } from '@/lib/sections';

type PortfolioShellProps = {
  copy: LocaleCopy;
  children: React.ReactNode;
};

type PortfolioContextValue = {
  theme: "midnight" | "ink";
  toggleTheme: () => void;
  copy: LocaleCopy;
};

/* A full-screen section as read from the DOM (see SnapSection in portfolio-sections.tsx). */
type SnapSectionInfo = { id: string; nav: string | null };

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
}

export function PortfolioShell({ copy, children }: PortfolioShellProps) {
  const { theme, toggleTheme } = useTheme();
  const [sections, setSections] = useState<SnapSectionInfo[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    document.documentElement.lang = "en";
  }, []);

  /*
    Track which full-screen section is in view: it drives the nav highlight and the scroll-to-top button.
    The active section is the one crossing a thin band 40% down the screen. An IntersectionObserver reports
    that off the main thread; measuring every section on each scroll frame forced a layout mid-scroll.
    Sections are at least a screen tall, so the last one always reaches the band at the bottom of the page.
  */
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-snap-section]'));
    setSections(elements.map((element) => ({ id: element.id, nav: element.dataset.nav ?? null })));

    const crossingBand = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = elements.indexOf(entry.target as HTMLElement);
          if (entry.isIntersecting) crossingBand.add(index);
          else crossingBand.delete(index);
        });
        if (crossingBand.size > 0) setActiveIndex(Math.max(...crossingBand));
      },
      { rootMargin: '-40% 0px -59% 0px' }
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  // Cursor spotlight: one listener feeds --mx/--my to whichever .spotlight tile is under a mouse pointer,
  // at most once per frame, since each update restyles and repaints the tile.
  useEffect(() => {
    let frameId = 0;
    let latest: PointerEvent | null = null;

    const update = () => {
      frameId = 0;
      const event = latest;
      if (!event) return;
      const tile = event.target instanceof Element ? event.target.closest<HTMLElement>('.spotlight') : null;
      if (!tile) return;
      const bounds = tile.getBoundingClientRect();
      tile.style.setProperty('--mx', `${event.clientX - bounds.left}px`);
      tile.style.setProperty('--my', `${event.clientY - bounds.top}px`);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      latest = event;
      if (!frameId) frameId = requestAnimationFrame(update);
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  const value = useMemo<PortfolioContextValue>(() => ({ theme, toggleTheme, copy }), [copy, theme, toggleTheme]);
  const activeNav = sections[activeIndex]?.nav ?? null;
  const showScrollTop = sections.length > 0 && activeIndex === sections.length - 1;

  return (
    <MotionConfig reducedMotion="user">
      <PortfolioContext.Provider value={value}>
        <div className="relative min-h-screen overflow-x-clip">
          <a href="#main" className="sr-only z-50 rounded-full bg-accent px-4 py-2 font-medium text-canvas focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Skip to content
          </a>
          <PortfolioHeader activeNav={activeNav} />
          <div id="main">{children}</div>
          <AnimatePresence initial={false}>
            {showScrollTop && (
              <motion.button
                key="scroll-top"
                type="button"
                aria-label="Scroll to top of page"
                onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
                className="glass fixed bottom-5 right-5 z-40 grid h-11 w-11 place-items-center rounded-full text-fg transition-colors hover:border-accent/40"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.25 }}
              >
                <ArrowUp aria-hidden="true" className="h-4 w-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </PortfolioContext.Provider>
    </MotionConfig>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within PortfolioShell');
  }
  return context;
}

/*
  A floating glass pill linking to the page's sections; the highlight slides to the section in view.
  Fixed rather than sticky so it never takes space from the full-screen sections.
*/
function PortfolioHeader({ activeNav }: { activeNav: string | null }) {
  const { theme, toggleTheme, copy } = usePortfolio();
  const { mounted } = useTheme();

  const links = [
    { id: SECTION_IDS.about, label: copy.nav.about },
    { id: SECTION_IDS.projects, label: copy.nav.projects },
    { id: SECTION_IDS.contact, label: copy.nav.contact }
  ];

  const themeLabel = theme === 'midnight' ? 'Switch to light mode' : 'Switch to dark mode';
  const ThemeIcon = !mounted || theme === 'midnight' ? Sun : Moon;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center px-4 pt-4">
      <div className="glass pointer-events-auto flex items-center gap-1 rounded-full p-1">
        <nav aria-label="Main">
          <ul className="flex items-center gap-1">
            {links.map((link) => {
              const active = activeNav === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`/#${link.id}`}
                    aria-current={active ? 'location' : undefined}
                    className={`relative inline-flex min-h-10 items-center rounded-full px-3 text-[0.95rem] font-medium transition-colors duration-150 sm:px-4 ${
                      active ? 'text-fg' : 'text-fg-muted hover:text-fg'
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-glass-strong shadow-[inset_0_0_0_1px_var(--stroke)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    ) : null}
                    <span className="relative">{link.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-stroke" />
        <motion.button
          type="button"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
          className="grid h-10 w-10 place-items-center rounded-full text-fg-muted transition-colors hover:text-fg"
          whileTap={{ rotate: 90, scale: 0.9 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={theme}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ThemeIcon aria-hidden="true" className="h-[18px] w-[18px]" />
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>
    </header>
  );
}
