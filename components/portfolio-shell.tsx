"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { ArrowUp, Moon, Sun } from 'lucide-react';
import type { LocaleCopy } from "@/data/portfolio";
import { useTheme } from '@/components/theme-provider';

type PortfolioShellProps = {
  copy: LocaleCopy;
  children: React.ReactNode;
};

type PortfolioContextValue = {
  theme: "midnight" | "ink";
  toggleTheme: () => void;
  copy: LocaleCopy;
};

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioShell({ copy, children }: PortfolioShellProps) {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    document.documentElement.lang = "en";
  }, []);

  useEffect(() => {
    const update = () => {
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 280;
      setShowScrollTop(nearBottom && window.scrollY > window.innerHeight);
    };

    let frameId = 0;
    const handleScroll = () => {
      cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [pathname]);

  const value = useMemo<PortfolioContextValue>(() => ({ theme, toggleTheme, copy }), [copy, theme, toggleTheme]);

  return (
    <MotionConfig reducedMotion="user">
      <PortfolioContext.Provider value={value}>
        <div className="relative min-h-screen overflow-x-clip">
          <a href="#main" className="sr-only z-50 rounded-full bg-accent px-4 py-2 font-medium text-canvas focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
            Skip to content
          </a>
          <PortfolioHeader pathname={pathname} />
          <div id="main">{children}</div>
          <AnimatePresence initial={false}>
            {showScrollTop && (
              <motion.button
                key="scroll-top"
                type="button"
                aria-label="Scroll to top of page"
                onClick={() => {
                  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                }}
                className="glass fixed bottom-5 right-5 z-40 grid h-11 w-11 place-items-center rounded-full text-fg transition-colors hover:border-accent/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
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

/* A single floating glass pill. Three short links fit even at 320px, so there is no mobile menu. */
function PortfolioHeader({ pathname }: { pathname: string }) {
  const { theme, toggleTheme, copy } = usePortfolio();
  const { mounted } = useTheme();

  const links = [
    { href: '/', label: copy.nav.home, active: pathname === '/' },
    { href: '/projects', label: copy.nav.projects, active: pathname.startsWith('/projects') },
    { href: '/about', label: copy.nav.about, active: pathname.startsWith('/about') }
  ];

  const themeLabel = theme === 'midnight' ? 'Switch to light mode' : 'Switch to dark mode';
  const ThemeIcon = !mounted || theme === 'midnight' ? Sun : Moon;

  return (
    <header className="pointer-events-none sticky top-0 z-30 flex justify-center px-4 pt-4">
      <div className="glass pointer-events-auto flex items-center gap-1 rounded-full p-1">
        <nav aria-label="Main">
          <ul className="flex items-center gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={link.active ? 'page' : undefined}
                  className={`inline-flex min-h-10 items-center rounded-full px-3 text-[0.95rem] font-medium sm:px-4 transition-colors duration-150 ${
                    link.active ? 'bg-glass-strong text-fg shadow-[inset_0_0_0_1px_var(--stroke)]' : 'text-fg-muted hover:text-fg'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <span aria-hidden="true" className="mx-0.5 h-5 w-px bg-stroke" />
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={themeLabel}
          title={themeLabel}
          className="grid h-10 w-10 place-items-center rounded-full text-fg-muted transition-colors hover:text-fg"
        >
          <ThemeIcon aria-hidden="true" className="h-[18px] w-[18px]" />
        </button>
      </div>
    </header>
  );
}
