'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import type { GitHubContributionData } from '@/lib/github-card';

type GitHubProfile = {
  public_repos: number;
  followers: number;
  following: number;
};

const DEFAULT_PROFILE: GitHubProfile = { public_repos: 5, followers: 1, following: 1 };

// Accent opacity steps per contribution level, so the calendar follows the active theme.
const LEVEL_CLASSES = ['bg-fg/[0.07]', 'bg-accent/30', 'bg-accent/55', 'bg-accent/80', 'bg-accent'];

// GitHub's calendar rows run Sunday (0) to Saturday (6).
const WEEKDAY_LABELS = [
  { row: 1, label: 'Mon' },
  { row: 3, label: 'Wed' },
  { row: 5, label: 'Fri' }
];

type LoadState = { status: 'loading' } | { status: 'ready'; data: GitHubContributionData } | { status: 'failed' };

export function GitHubContributions({ username }: { username: string }) {
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/github-contributions?username=${encodeURIComponent(username)}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        const data = (await response.json()) as GitHubContributionData;
        setState({ status: 'ready', data });
      })
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'failed' });
      });

    return () => controller.abort();
  }, [username]);

  const profileUrl = `https://github.com/${username}`;

  if (state.status === 'failed') {
    return <ProfileFallback username={username} profileUrl={profileUrl} />;
  }

  const data = state.status === 'ready' ? state.data : null;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="text-fg-muted">
          {data ? (
            <>
              <CountUp value={data.totalContributions} className="text-2xl font-semibold tabular-nums tracking-[-0.02em] text-fg" /> contributions in the last year
            </>
          ) : (
            'Loading contribution activity'
          )}
        </p>
        <a href={profileUrl} target="_blank" rel="noreferrer" className="text-sm font-medium text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
          github.com/{username}
        </a>
      </div>

      <div className="overflow-x-auto pb-1" tabIndex={0} aria-label="Contribution calendar, scrollable">
        {data ? <CalendarGrid data={data} /> : <CalendarSkeleton />}
      </div>

      <div className="flex items-center justify-end gap-1.5 text-xs text-fg-muted" aria-hidden="true">
        <span>Less</span>
        {LEVEL_CLASSES.map((levelClass) => (
          <span key={levelClass} className={`h-2.5 w-2.5 rounded-[3px] ${levelClass}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

/*
  Fills in left to right, week by week, each time it scrolls into view.
  The whole grid is revealed by one clip-path transition rather than ~370 cells each animating on their own:
  per-cell transitions gave every cell its own compositor layer for the length of the entrance.
  The 2rem weekday-label column stays visible throughout.
*/
function CalendarGrid({ data }: { data: GitHubContributionData }) {
  const columnCount = useMemo(() => Math.max(...data.days.map((day) => day.col)) + 1, [data.days]);
  const reduceMotion = useReducedMotion();
  const [inView, setInView] = useState(false);
  const filled = inView || reduceMotion;

  // Built once per data set, so toggling the reveal on scroll does not re-render every cell.
  const cells = useMemo(
    () =>
      data.days.map((day) => (
        <span
          key={day.date}
          title={`${day.date}: level ${day.level}`}
          className={`aspect-square rounded-[3px] ${LEVEL_CLASSES[day.level] ?? LEVEL_CLASSES[0]}`}
          style={{ gridRow: day.row + 2, gridColumn: day.col + 2 }}
        />
      )),
    [data.days]
  );

  return (
    // The viewport is watched on this unclipped wrapper: watching the clipped grid itself would see only its
    // visible 2rem column, so it would never count as in view and the reveal would never start.
    <motion.div
      onViewportEnter={() => setInView(true)}
      onViewportLeave={() => setInView(false)}
      viewport={{ amount: 0.3 }}
      role="img"
      aria-label={`${data.totalContributions} GitHub contributions in the last year`}
      className="min-w-[640px]"
    >
      <div
        className={`grid gap-[3px] ${filled ? 'transition-[clip-path] duration-[900ms] ease-out' : ''}`}
        style={{
          gridTemplateColumns: `2rem repeat(${columnCount}, minmax(0, 1fr))`,
          gridTemplateRows: 'auto repeat(7, auto)',
          clipPath: filled ? 'inset(0 0 0 0)' : 'inset(0 calc(100% - 2rem) 0 0)'
        }}
      >
        {data.monthLabels.map((month) => (
          <span
            key={`${month.name}-${month.colIndex}`}
            className="truncate text-xs text-fg-muted"
            style={{ gridRow: 1, gridColumn: `${month.colIndex + 2} / span ${Math.max(month.colspan, 1)}` }}
          >
            {month.colspan >= 2 ? month.name : ''}
          </span>
        ))}

        {WEEKDAY_LABELS.map(({ row, label }) => (
          <span key={label} className="self-center text-xs leading-none text-fg-muted" style={{ gridRow: row + 2, gridColumn: 1 }}>
            {label}
          </span>
        ))}

        {cells}
      </div>
    </motion.div>
  );
}

/*
  Counts up from zero whenever it comes into view; GitHub's total arrives as text such as "1,204".
  Each step writes the text directly instead of setting React state, so counting does not re-render every frame.
*/
function CountUp({ value, className }: { value: string; className: string }) {
  const target = Number(value.replace(/[^\d]/g, '')) || 0;
  const reduceMotion = useReducedMotion();
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Update the text node React rendered (rather than replacing it), so React's own updates still land.
    const textNode = ref.current?.firstChild;
    if (!textNode) return;
    const show = (count: number) => {
      textNode.nodeValue = Math.round(count).toLocaleString('en-US');
    };
    if (reduceMotion || !inView) {
      show(target);
      return;
    }
    const controls = animate(0, target, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: show });
    return () => controls.stop();
  }, [inView, reduceMotion, target]);

  return (
    <motion.span ref={ref} className={className} onViewportEnter={() => setInView(true)} onViewportLeave={() => setInView(false)}>
      {target.toLocaleString('en-US')}
    </motion.span>
  );
}

/* Same footprint as the real grid so the page doesn't jump when data arrives. */
function CalendarSkeleton() {
  return (
    <div aria-hidden="true" className="grid min-w-[640px] gap-[3px]" style={{ gridTemplateColumns: '2rem repeat(53, minmax(0, 1fr))' }}>
      <span className="col-span-full h-4" />
      {Array.from({ length: 7 * 53 }, (_, index) => (
        <span key={index} className={`aspect-square rounded-[3px] bg-fg/[0.05] ${index % 53 === 0 ? 'col-start-2' : ''}`} />
      ))}
    </div>
  );
}

function ProfileFallback({ username, profileUrl }: { username: string; profileUrl: string }) {
  const [profile, setProfile] = useState<GitHubProfile>(DEFAULT_PROFILE);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`https://api.github.com/users/${username}`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then(async (response) => {
        if (response.ok) setProfile((await response.json()) as GitHubProfile);
      })
      .catch(() => {
        // Keep the defaults if GitHub is unreachable or rate limited.
      });

    return () => controller.abort();
  }, [username]);

  const metrics = [
    { label: 'Public repos', value: profile.public_repos },
    { label: 'Followers', value: profile.followers },
    { label: 'Following', value: profile.following }
  ];

  return (
    <div className="grid gap-4">
      <p className="text-fg-muted">
        The contribution calendar didn&apos;t load. Profile totals are shown instead, or open{' '}
        <a href={profileUrl} target="_blank" rel="noreferrer" className="font-medium text-accent underline decoration-1 underline-offset-4">
          github.com/{username}
        </a>
        .
      </p>
      <dl className="grid gap-3 sm:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-inner border border-stroke bg-glass-strong px-4 py-3">
            <dt className="text-sm text-fg-muted">{metric.label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{metric.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
