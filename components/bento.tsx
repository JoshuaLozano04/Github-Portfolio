'use client';

import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { Gamepad2, Globe, Monitor, Smartphone, Sparkles } from 'lucide-react';
import type { Project, ProjectCategory } from '@/data/portfolio';
import { ImageCarousel } from '@/components/image-carousel';

/*
  Presentational primitives for the minimal bento layout.
  Tiles are the only glass surfaces; everything inside them stays flat and quiet.
*/

export const pageWidth = 'mx-auto w-[min(1200px,calc(100%-32px))]';

export function BentoGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12 ${className}`}>{children}</div>;
}

type TileProps = {
  children: ReactNode;
  className?: string;
  /** Position in the page-load stagger. */
  index?: number;
  href?: string;
  labelledBy?: string;
};

export function Tile({ children, className = '', index = 0, href, labelledBy }: TileProps) {
  const classes = `glass tile-in rounded-tile p-6 ${className}`;
  const style = { '--i': index } as CSSProperties;

  if (href) {
    return (
      <a href={href} className={`${classes} block transition-colors duration-200 hover:border-accent/40`} style={style}>
        {children}
      </a>
    );
  }

  return (
    <section className={classes} style={style} aria-labelledby={labelledBy}>
      {children}
    </section>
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

export function PageTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h1 id={id} className="w-display text-[clamp(2.25rem,6vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
      {children}
    </h1>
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

export function StackGroups({ groups, layout = 'stacked' }: { groups: StackGroup[]; layout?: 'stacked' | 'columns' }) {
  return (
    <div className={layout === 'columns' ? 'grid gap-6 md:grid-cols-3' : 'grid gap-5'}>
      {groups.map((group) => (
        <div key={group.title}>
          <h3 className="text-sm text-fg-muted">{group.title}</h3>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {group.items.map(({ label, Icon }) => (
              <li key={label}>
                <Chip icon={<Icon aria-hidden="true" className="h-3.5 w-3.5 text-fg-muted" />}>{label}</Chip>
              </li>
            ))}
          </ul>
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

/* Screenshots (carousel or single image), or a quiet placeholder for projects without any. */
export function ProjectMedia({ project, still = false }: { project: Project; still?: boolean }) {
  const images = Array.isArray(project.image) ? project.image : typeof project.image === 'string' ? [project.image] : [];

  let content: ReactNode;
  if (images.length > 1 && !still) {
    content = <ImageCarousel images={images} title={project.title} />;
  } else if (images.length > 0) {
    content = (
      <div className="aspect-[16/9] p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[0]} alt={`${project.title} preview`} loading="lazy" className="h-full w-full object-contain" />
      </div>
    );
  } else {
    const Icon = categoryIcons[project.category];
    content = (
      <div className="grid aspect-[16/9] place-items-center bg-accent/[0.06]">
        <div className="grid justify-items-center gap-2 text-center">
          <Icon aria-hidden="true" className="h-7 w-7 text-accent" />
          <span className="text-sm text-fg-muted">{project.year} project</span>
        </div>
      </div>
    );
  }

  return <div className="overflow-hidden rounded-inner border border-stroke bg-canvas/50">{content}</div>;
}

function ProjectMeta({ project, showYear = true }: { project: Project; showYear?: boolean }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
      <span className="rounded-full bg-accent/15 px-2.5 py-0.5 font-medium text-accent">{project.category}</span>
      {showYear ? <span>{project.year}</span> : null}
      <span>{project.role}</span>
    </p>
  );
}

function StackLine({ tech }: { tech: string[] }) {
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

/* Equal tile used on the Projects page. */
export function ProjectTile({ project, index }: { project: Project; index: number }) {
  return (
    <article className="glass tile-in flex flex-col gap-4 rounded-tile p-4" style={{ '--i': index } as CSSProperties}>
      <ProjectMedia project={project} />
      <div className="flex flex-1 flex-col gap-3 px-1 pb-1">
        <h3 className="text-lg font-semibold leading-snug tracking-[-0.01em]">{project.title}</h3>
        <ProjectMeta project={project} showYear={false} />
        <p className="text-fg-muted">{project.summary}</p>
        <div className="mt-auto pt-1">
          <StackLine tech={project.tech} />
        </div>
      </div>
    </article>
  );
}

/* Large home tile for the newest project. */
export function FeaturedProjectTile({ project, index, className = '' }: { project: Project; index: number; className?: string }) {
  return (
    <article className={`glass tile-in grid gap-5 rounded-tile p-4 md:p-5 ${className}`} style={{ '--i': index } as CSSProperties}>
      <ProjectMedia project={project} />
      <div className="grid gap-3 px-1 pb-1">
        <h3 className="text-xl font-semibold tracking-[-0.01em]">{project.title}</h3>
        <ProjectMeta project={project} />
        <p className="max-w-[62ch] text-fg-muted">{project.summary}</p>
        <StackLine tech={project.tech} />
      </div>
    </article>
  );
}

/* Small home tile: a still thumbnail and the key facts, linking to the full list. */
export function CompactProjectTile({ project, index, className = '' }: { project: Project; index: number; className?: string }) {
  return (
    <Tile href="/projects" index={index} className={`grid content-start gap-4 !p-4 ${className}`}>
      <ProjectMedia project={project} still />
      <div className="grid gap-2 px-1 pb-1">
        <h3 className="font-semibold leading-snug">{project.title}</h3>
        <ProjectMeta project={project} />
      </div>
    </Tile>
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
  const styles =
    variant === 'primary'
      ? 'bg-accent-gradient text-white hover:brightness-110'
      : 'glass text-fg hover:border-accent/40';

  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2.5 text-[0.95rem] font-medium transition duration-150 ${styles}`}
    >
      {icon ? <span className="shrink-0 [&>svg]:h-4 [&>svg]:w-4">{icon}</span> : null}
      <span>{label}</span>
    </a>
  );
}
