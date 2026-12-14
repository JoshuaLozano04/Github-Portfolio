'use client';

import { useRef } from 'react';
import type { ComponentType, KeyboardEvent, ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';
import { Gamepad2, Globe, Monitor, Smartphone, Sparkles } from 'lucide-react';
import type { Project, ProjectCategory } from '@/data/portfolio';
import { ImageCarousel } from '@/components/image-carousel';
import { premiumEase } from '@/lib/motion';
import { TabPanelActiveContext } from '@/lib/tab-panel';

/*
  Presentational primitives for the bento layout.
  Tiles are the only glass surfaces. They animate in every time their section comes into view
  (viewport `once: false`), so each section lock replays its entrance.

  Performance rule for these animations: animate only `opacity` and a whole `transform` string.
  framer-motion hands exactly those to the browser's compositor, so they stay smooth while the page
  scrolls. Shorthand values such as `y` and `scale` are stepped by JavaScript on the main thread
  every frame, and they stuttered whenever a section entrance overlapped a scroll.
*/

export const pageWidth = 'mx-auto w-[min(1200px,calc(100%-32px))]';

/* How much of an element must be visible before it plays its entrance. */
const REVEAL_VIEWPORT = { amount: 0.25 } as const;

// Scale is left out on purpose: scaling a blurred glass tile changes the blurred area on every frame.
const tileVariants: Variants = {
  hidden: { opacity: 0, transform: 'translateY(28px)' },
  visible: (index: number = 0) => ({
    opacity: 1,
    transform: 'translateY(0px)',
    transition: { duration: 0.65, delay: index * 0.08, ease: premiumEase }
  })
};

/** Motion props that make an element replay its entrance whenever it scrolls into view. */
export function revealProps(index = 0) {
  return { variants: tileVariants, custom: index, initial: 'hidden', whileInView: 'visible', viewport: REVEAL_VIEWPORT } as const;
}

export function BentoGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12 ${className}`}>{children}</div>;
}

type TileProps = {
  children: ReactNode;
  className?: string;
  /** Position in the section's entrance stagger. */
  index?: number;
  labelledBy?: string;
};

export function Tile({ children, className = '', index = 0, labelledBy }: TileProps) {
  return (
    <motion.section className={`glass spotlight rounded-tile p-6 ${className}`} aria-labelledby={labelledBy} {...revealProps(index)}>
      {children}
    </motion.section>
  );
}

/* Small sentence-case caption at the top of a tile. */
export function TileLabel({ id, children, as: Tag = 'h2' }: { id?: string; children: ReactNode; as?: 'h2' | 'h3' | 'p' }) {
  return (
    <Tag id={id} className="text-sm font-medium text-fg-muted">
      {children}
    </Tag>
  );
}

type StackIcon = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>;

export type StackGroup = {
  title: string;
  items: { label: string; Icon: StackIcon }[];
};

export function Chip({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-stroke bg-glass-strong px-3 py-1 text-sm">
      {icon}
      {children}
    </span>
  );
}

const chipListVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.035, delayChildren: 0.15 } }
};

const chipVariants: Variants = {
  hidden: { opacity: 0, transform: 'translateY(10px) scale(0.85)' },
  visible: { opacity: 1, transform: 'translateY(0px) scale(1)', transition: { duration: 0.45, ease: premiumEase } }
};

/* Skill groups side by side as compact chips that pop in one by one when the list comes into view. */
export function SkillGroups({ groups }: { groups: StackGroup[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {groups.map((group) => (
        <div key={group.title}>
          <h3 className="text-sm font-medium text-fg-muted">{group.title}</h3>
          <motion.ul className="mt-3 flex flex-wrap gap-2" variants={chipListVariants} initial="hidden" whileInView="visible" viewport={REVEAL_VIEWPORT}>
            {group.items.map(({ label, Icon }) => (
              <motion.li key={label} variants={chipVariants}>
                <Chip icon={<Icon aria-hidden="true" className="h-3.5 w-3.5 text-accent" />}>{label}</Chip>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      ))}
    </div>
  );
}

const categoryIcons: Record<ProjectCategory, ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>> = {
  AI: Sparkles,
  Web: Globe,
  Mobile: Smartphone,
  Desktop: Monitor,
  Game: Gamepad2
};

/*
  Screenshots (carousel or single image), or a gently floating category icon for projects without any.
  The float is a CSS animation (float-icon in globals.css) so it runs on the compositor, not every frame in JS.
*/
export function ProjectMedia({ project }: { project: Project }) {
  const images = Array.isArray(project.image) ? project.image : typeof project.image === 'string' ? [project.image] : [];

  let content: ReactNode;
  if (images.length > 1) {
    content = <ImageCarousel images={images} title={project.title} />;
  } else if (images.length > 0) {
    content = (
      <div className="aspect-[16/9] p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[0]} alt={`${project.title} preview`} loading="lazy" decoding="async" className="h-full w-full object-contain" />
      </div>
    );
  } else {
    const Icon = categoryIcons[project.category];
    content = (
      <div className="grid aspect-[16/9] place-items-center bg-accent/[0.06]">
        <div className="grid justify-items-center gap-2 text-center">
          <span
            aria-hidden="true"
            className="grid h-14 w-14 animate-[float-icon_4s_ease-in-out_infinite] place-items-center rounded-2xl bg-accent/15 text-accent"
          >
            <Icon className="h-7 w-7" />
          </span>
          <span className="text-sm text-fg-muted">{project.year} project</span>
        </div>
      </div>
    );
  }

  return <div className="overflow-hidden rounded-inner border border-stroke bg-canvas/50">{content}</div>;
}

function ProjectMeta({ project }: { project: Project }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
      <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-medium text-accent">{project.category}</span>
      <span>{project.role}</span>
    </p>
  );
}

export function StackLine({ tech }: { tech: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Tech stack">
      {tech.map((item) => (
        <li key={item}>
          <Chip>{item}</Chip>
        </li>
      ))}
    </ul>
  );
}

/* The entrance runs on a wrapper and the hover lift is a CSS transition on the tile, so the two transforms never fight. */
export function ProjectTile({ project, index }: { project: Project; index: number }) {
  return (
    <motion.div className="grid" {...revealProps(index)}>
      <article className="glass spotlight flex flex-col gap-3 rounded-tile p-3.5 transition-[transform,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-accent/30">
        <ProjectMedia project={project} />
        <div className="flex flex-1 flex-col gap-2.5 px-1 pb-1">
          <h4 className="text-lg font-semibold leading-snug tracking-[-0.01em]">{project.title}</h4>
          <ProjectMeta project={project} />
          <p className="text-[0.95rem] leading-relaxed text-fg-muted">{project.summary}</p>
          <div className="mt-auto pt-1">
            <StackLine tech={project.tech} />
          </div>
        </div>
      </article>
    </motion.div>
  );
}

type LinkButtonProps = {
  href: string;
  label: string;
  icon?: ReactNode;
  variant?: 'primary' | 'glass';
  external?: boolean;
};

export function LinkButton({ href, label, icon, variant = 'glass', external = false }: LinkButtonProps) {
  // Link buttons always sit inside a tile or panel that already blurs the backdrop, so they skip a blur of their own.
  const styles =
    variant === 'primary'
      ? 'bg-accent-gradient text-white shadow-[0_8px_24px_-8px_rgba(37,99,235,0.55)] hover:brightness-110'
      : 'glass-flat text-fg hover:border-accent/40';

  return (
    <motion.a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-[0.95rem] font-medium transition-[filter,border-color] duration-150 ${styles}`}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
    >
      {icon ? <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{icon}</span> : null}
      <span>{label}</span>
    </motion.a>
  );
}

type Tab = { id: string; label: string };

type TabsProps = {
  /** Prefix for the tab/panel ids and the sliding indicator's layout id; must be unique on the page. */
  idPrefix: string;
  label: string;
  tabs: Tab[];
  activeId: string;
  onChange: (id: string) => void;
};

/* Segmented tabs with a sliding indicator. Follows the ARIA tabs pattern (arrow keys move between tabs). */
export function SegmentedTabs({ idPrefix, label, tabs, activeId, onChange }: TabsProps) {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    onChange(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-full border border-stroke bg-glass-strong p-1">
      {tabs.map((tab, index) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.id}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`relative min-h-9 rounded-full px-4 text-[0.95rem] font-medium transition-colors duration-200 ${active ? 'text-canvas' : 'text-fg-muted hover:text-fg'}`}
          >
            {active ? (
              <motion.span
                layoutId={`${idPrefix}-indicator`}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-fg"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            ) : null}
            <span className="relative">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/*
  Panels for SegmentedTabs. Every panel is rendered in the same grid cell, so the block is always as tall
  as its tallest panel and switching tabs never changes the layout height; the active panel fades and
  slides in while the others are hidden and made inert.
  Once a panel has faded out it also turns visibility: hidden (after a delay matching the fade), so the
  browser stops painting it and the glass tiles inside it stop blurring the backdrop.
*/
export function StackedTabPanels({ idPrefix, activeId, panels }: { idPrefix: string; activeId: string; panels: { id: string; content: ReactNode }[] }) {
  const activeIndex = panels.findIndex((panel) => panel.id === activeId);

  return (
    <div className="grid [grid-template-areas:'stack']">
      {panels.map((panel, index) => {
        const active = index === activeIndex;
        return (
          <motion.div
            key={panel.id}
            role="tabpanel"
            id={`${idPrefix}-panel-${panel.id}`}
            aria-labelledby={`${idPrefix}-tab-${panel.id}`}
            aria-hidden={!active}
            inert={!active}
            className={`transition-[visibility] duration-0 [grid-area:stack] ${active ? 'visible' : 'pointer-events-none invisible delay-[350ms]'}`}
            initial={false}
            animate={{ opacity: active ? 1 : 0, transform: `translateX(${active ? 0 : index < activeIndex ? -32 : 32}px)` }}
            transition={{ duration: 0.35, ease: premiumEase }}
          >
            <TabPanelActiveContext.Provider value={active}>{panel.content}</TabPanelActiveContext.Provider>
          </motion.div>
        );
      })}
    </div>
  );
}
