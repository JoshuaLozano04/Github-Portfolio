'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, useSpring } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { ChevronDown, GraduationCap, Mail, MapPin } from 'lucide-react';
import { FaAws, FaGithub, FaJava, FaLinkedinIn } from 'react-icons/fa6';
import {
  SiCss,
  SiDjango,
  SiDocker,
  SiFigma,
  SiFlutter,
  SiGit,
  SiGithub,
  SiHtml5,
  SiKotlin,
  SiLaravel,
  SiMongodb,
  SiMysql,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPython,
  SiTypescript,
  SiVercel
} from 'react-icons/si';
import { usePortfolio } from '@/components/portfolio-shell';
import { BentoGrid, LinkButton, ProjectTile, SegmentedTabs, SkillGroups, StackLine, StackedTabPanels, Tile, TileLabel, pageWidth, revealProps, type StackGroup } from '@/components/bento';
import { GitHubContributions } from '@/components/github-contributions';
import type { Experience, Project } from '@/data/portfolio';
import { SECTION_IDS } from '@/lib/sections';

const GITHUB_USERNAME = 'JoshuaLozano04';


const contactLinks: { href: string; label: string; icon: ReactNode; external: boolean }[] = [
  { href: 'mailto:melchizedek.lozano@gmail.com', label: 'Email', icon: <Mail aria-hidden="true" />, external: false },
  { href: 'https://www.linkedin.com/in/joshua-lozano', label: 'LinkedIn', icon: <FaLinkedinIn aria-hidden="true" />, external: true },
  { href: 'https://github.com/JoshuaLozano04', label: 'GitHub', icon: <FaGithub aria-hidden="true" />, external: true }
];

const stackGroups: StackGroup[] = [
  {
    title: 'Programming Languages',
    items: [
      { label: 'Java', Icon: FaJava },
      { label: 'Python', Icon: SiPython },
      { label: 'TypeScript', Icon: SiTypescript },
      { label: 'Kotlin', Icon: SiKotlin },
      { label: 'PHP', Icon: SiPhp },
      { label: 'HTML', Icon: SiHtml5 },
      { label: 'CSS', Icon: SiCss }
    ]
  },
  {
    title: 'Frameworks & Technologies',
    items: [
      { label: 'Flutter', Icon: SiFlutter },
      { label: 'Node.js', Icon: SiNodedotjs },
      { label: 'Django', Icon: SiDjango },
      { label: 'Laravel', Icon: SiLaravel },
      { label: 'PostgreSQL', Icon: SiPostgresql },
      { label: 'MySQL', Icon: SiMysql },
      { label: 'MongoDB', Icon: SiMongodb }
    ]
  },
  {
    title: 'Tools & Platforms',
    items: [
      { label: 'AWS', Icon: FaAws },
      { label: 'Git', Icon: SiGit },
      { label: 'GitHub', Icon: SiGithub },
      { label: 'Docker', Icon: SiDocker },
      { label: 'Vercel', Icon: SiVercel },
      { label: 'Figma', Icon: SiFigma }
    ]
  }
];

const focusAreas = [
  { title: 'Full Stack Development', description: 'Building complete web applications from frontend to backend.' },
  { title: 'AI Applications', description: 'Exploring practical AI solutions and intelligent systems.' },
  { title: 'Video Editing', description: 'Creating digital content with a focus on presentation and storytelling.' }
];

const strengths = [
  { title: 'Leadership', description: 'Experienced in coordinating teams, organizing tasks, and helping projects stay on track.' },
  { title: 'Problem Solving', description: 'Comfortable breaking down challenges and finding practical, efficient solutions.' },
  { title: 'Adaptability', description: 'Quick to learn new technologies, workflows, and tools when projects require them.' },
  { title: 'Communication', description: 'Able to collaborate effectively, share ideas clearly, and work well within a team.' }
];

const staggerStyle = (index: number) => ({ '--i': index }) as CSSProperties;

function useEducation() {
  const { copy } = usePortfolio();
  const items = copy.skills.find((skill) => skill.title === 'Education')?.items ?? [];
  const [school = '', degree = '', major = '', years = ''] = items;
  return { school, degree, major, years };
}

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <motion.h2 id={id} className="mb-5 text-2xl font-semibold tracking-[-0.02em] md:text-[1.75rem]" {...revealProps(0)}>
      {children}
    </motion.h2>
  );
}

type SnapSectionProps = {
  id: string;
  /** Which nav link this section belongs to (several sections can share one). */
  nav?: (typeof SECTION_IDS)[keyof typeof SECTION_IDS];
  labelledBy: string;
  className?: string;
  children: ReactNode;
};

/* One full-screen stop. On tablet/desktop the page locks onto each of these (see .snap-section in globals.css). */
function SnapSection({ id, nav, labelledBy, className = '', children }: SnapSectionProps) {
  return (
    <section
      id={id}
      data-snap-section=""
      data-nav={nav}
      aria-labelledby={labelledBy}
      className={`snap-section flex min-h-[100svh] flex-col justify-center pb-10 pt-[5.25rem] ${className}`}
    >
      <div className={pageWidth}>{children}</div>
    </section>
  );
}

/* The whole portfolio as a stack of full-screen sections. */
export function HomePage() {
  return (
    <main>
      <HeroSection />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}

/* ───────────────────────────── Hero ───────────────────────────── */

// Phrases typed out above the name in the hero (the first is the one screen readers announce).
const rolePhrases = ['Full Stack Developer', 'AI Applications', 'Video Editing', 'System Development'];

function HeroSection() {
  const { copy } = usePortfolio();
  const words = copy.hero.title.split(' ');

  return (
    <SnapSection id="top" labelledBy="hero-title" className="relative">
      <BentoGrid>
        {/* The hero animates with CSS (tile-in, word-mask) so it is visible before JavaScript loads. */}
        <div
          className="glass spotlight tile-in flex flex-col justify-between gap-10 rounded-tile p-7 md:col-span-4 md:p-9 lg:col-span-8 lg:p-10"
          style={staggerStyle(0)}
        >
          <div>
            <RoleCycler phrases={rolePhrases} />
            <h1 id="hero-title" className="w-display mt-2 text-[clamp(2.25rem,5.4vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
              {words.map((word, index) => (
                <span key={`${word}-${index}`}>
                  <span className="word-mask">
                    <span style={{ '--w': index } as CSSProperties}>{word}</span>
                  </span>
                  {index < words.length - 1 ? ' ' : null}
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-[60ch] text-[1.0625rem] leading-relaxed text-fg-muted">{copy.hero.summary}</p>
          </div>
          <ul className="flex flex-wrap gap-2.5">
            {contactLinks.map((link, index) => (
              <li key={link.label}>
                <LinkButton {...link} variant={index === 0 ? 'primary' : 'glass'} />
              </li>
            ))}
          </ul>
        </div>

        <div className="glass tile-in rounded-tile p-2 md:col-span-2 lg:col-span-4" style={staggerStyle(1)}>
          <TiltCard className="relative h-full overflow-hidden rounded-[14px]">
            {/*
              Two versions of the same studio portrait, one per theme. The original's dark grey backdrop
              suits dark mode, where a soft-light blue wash pulls it toward the site palette and the dark
              suit fades into the tile so the photo has no hard bottom edge. Light mode uses a copy with the
              backdrop replaced by a light blue-grey gradient (profile-light.jpg), which needs no filters.
            */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/profile-light.jpg"
              alt="Portrait of Melchizedek Joshua Lozano"
              className="aspect-[4/3] h-full w-full object-cover object-[center_20%] dark:hidden md:aspect-auto"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/profile.jpg"
              alt="Portrait of Melchizedek Joshua Lozano"
              className="hidden aspect-[4/3] h-full w-full object-cover object-[center_20%] dark:block md:aspect-auto"
            />
            <span aria-hidden="true" className="absolute inset-0 hidden bg-[linear-gradient(160deg,rgba(37,99,235,0.3),rgba(30,58,138,0.15)_60%,transparent)] mix-blend-soft-light dark:block" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-canvas/80 to-transparent dark:block" />
          </TiltCard>
        </div>
      </BentoGrid>

      <a
        href={`#${SECTION_IDS.about}`}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-sm text-fg-muted transition-colors hover:text-fg md:flex"
      >
        <span>Scroll</span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 animate-[scroll-cue_1.8s_ease-in-out_infinite]" />
      </a>
    </SnapSection>
  );
}

/*
  Types out each phrase, pauses, deletes it, then moves to the next. Screen readers get the first phrase only.
  Pauses while the hero is off screen, so it is not re-rendering and repainting text nobody sees.
*/
function RoleCycler({ phrases }: { phrases: string[] }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [length, setLength] = useState(phrases[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (reduceMotion || !inView) return;

    const phrase = phrases[phraseIndex];
    const fullyTyped = !deleting && length === phrase.length;
    const fullyDeleted = deleting && length === 0;
    const delay = fullyTyped ? 2200 : fullyDeleted ? 300 : deleting ? 35 : 75;

    const timer = setTimeout(() => {
      if (fullyTyped) {
        setDeleting(true);
      } else if (fullyDeleted) {
        setDeleting(false);
        setPhraseIndex((current) => (current + 1) % phrases.length);
      } else {
        setLength((current) => current + (deleting ? -1 : 1));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [deleting, inView, length, phraseIndex, phrases, reduceMotion]);

  return (
    <p ref={ref} className="min-h-[1.6em] text-fg-muted">
      <span className="sr-only">{phrases[0]}</span>
      <span aria-hidden="true">
        {phrases[phraseIndex].slice(0, length)}
        <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] bg-accent motion-safe:animate-[caret-blink_1s_steps(1)_infinite]" />
      </span>
    </p>
  );
}

/* Tilts its content toward the mouse with a spring; does nothing for touch or reduced motion. */
function TiltCard({ className, children }: { className: string; children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const rotateX = useSpring(0, { stiffness: 180, damping: 18 });
  const rotateY = useSpring(0, { stiffness: 180, damping: 18 });

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={(event) => {
        if (reduceMotion || event.pointerType !== 'mouse') return;
        const bounds = event.currentTarget.getBoundingClientRect();
        rotateY.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 12);
        rotateX.set(-((event.clientY - bounds.top) / bounds.height - 0.5) * 12);
      }}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ───────────────────────────── About ──────────────────────────── */

function AboutSection() {
  const { copy } = usePortfolio();
  const education = useEducation();

  return (
    <SnapSection id={SECTION_IDS.about} nav={SECTION_IDS.about} labelledBy="about-heading">
      <SectionHeading id="about-heading">{copy.nav.about}</SectionHeading>
      <BentoGrid>
        <Tile index={1} labelledBy="about-title" className="p-7 md:col-span-6 md:p-9 lg:col-span-8">
          <h3 id="about-title" className="w-display max-w-[20ch] text-[clamp(1.75rem,3.4vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
            Building modern and scalable digital experiences.
          </h3>
          <div className="mt-5 grid max-w-[64ch] gap-4 text-[1.0625rem] leading-relaxed">
            <p>
              I’m a full stack developer who enjoys building web applications, backend systems, and AI-powered projects. I focus on writing clean code, solving practical problems, and creating experiences that are simple to use, maintain, and scale.
            </p>
            <p className="text-fg-muted">
              Outside development, I also work with video editing and digital content, which has helped me develop a stronger eye for presentation and communication.
            </p>
          </div>
        </Tile>

        {/* Two short fact tiles stacked beside the intro, so neither has to stretch. */}
        <div className="grid gap-4 md:col-span-6 md:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2">
          <FactTile index={2} icon={<MapPin aria-hidden="true" />} label="Based in">
            <p className="text-lg font-semibold leading-snug">{copy.hero.location}</p>
          </FactTile>
          <FactTile index={3} icon={<GraduationCap aria-hidden="true" />} label="Studying">
            <p className="text-lg font-semibold leading-snug">{education.school}</p>
            <p className="mt-1 text-sm text-fg-muted">
              {education.degree}, {education.major}
            </p>
            <p className="text-sm text-fg-muted">{education.years}</p>
          </FactTile>
        </div>

        <OverviewTile />
      </BentoGrid>
    </SnapSection>
  );
}

/* Small fact tile: icon beside a label and value, vertically centered. */
function FactTile({ index, icon, label, children }: { index: number; icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <motion.div className="glass spotlight flex items-center gap-4 rounded-tile p-6" {...revealProps(index)}>
      <motion.span
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent/15 text-accent [&>svg]:h-[18px] [&>svg]:w-[18px]"
        whileHover={{ rotate: [0, -12, 12, 0], transition: { duration: 0.5 } }}
      >
        {icon}
      </motion.span>
      <div>
        <p className="text-sm text-fg-muted">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </motion.div>
  );
}

/* Focus areas, working strengths and work experience share one tile; tabs swap between them,
   so adding experience does not make the About screen taller. */
function OverviewTile() {
  const { copy } = usePortfolio();
  const overviewTabs = [
    { id: 'focus', label: 'Quick overview', content: <DescriptionGrid items={focusAreas} /> },
    { id: 'strengths', label: 'How I work', content: <DescriptionGrid items={strengths} /> },
    { id: 'experience', label: 'Experience', content: <ExperienceList jobs={copy.experience} /> }
  ];
  const [activeId, setActiveId] = useState(overviewTabs[0].id);

  return (
    <Tile index={4} className="md:col-span-6 lg:col-span-12">
      <SegmentedTabs idPrefix="overview" label="About details" tabs={overviewTabs} activeId={activeId} onChange={setActiveId} />
      <div className="mt-5">
        <StackedTabPanels idPrefix="overview" activeId={activeId} panels={overviewTabs.map(({ id, content }) => ({ id, content }))} />
      </div>
    </Tile>
  );
}

function DescriptionGrid({ items }: { items: { title: string; description: string }[] }) {
  // One column per item on wide screens (three or four), so a short list fills the row instead of leaving a gap.
  const columns = items.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-4';
  return (
    <dl className={`grid gap-x-8 gap-y-5 ${columns}`}>
      {items.map((item) => (
        <div key={item.title}>
          <dt className="font-semibold">{item.title}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-fg-muted">{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}

/*
  Each job as: logo and company on top, then a connector line down to the role and its dates on one line.
  Kept compact on purpose: every overview tab is as tall as the tallest one, so a tall entry here
  would leave empty space under the other tabs.
*/
function ExperienceList({ jobs }: { jobs: Experience[] }) {
  return (
    <ul className="grid gap-y-5">
      {jobs.map((job) => (
        // Each job is one full-width row: the entry on the left, what the work was on the right.
        <li key={`${job.company}-${job.role}`} className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg bg-accent/15 text-sm font-semibold text-accent">
                {job.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={job.logo} alt="" className="h-full w-full bg-white object-contain p-0.5" />
                ) : (
                  <span aria-hidden="true">{job.company.charAt(0)}</span>
                )}
              </span>
              <p className="font-semibold">{job.company}</p>
            </div>
            {/* The line sits under the logo's center (h-9 → 18px) and bends right into the role. */}
            <div className="ml-[17px] flex items-end">
              <span aria-hidden="true" className="mb-[0.7rem] h-5 w-4 shrink-0 rounded-bl-md border-b-2 border-l-2 border-accent/40" />
              <p className="pl-3 pt-1.5">
                <span className="font-medium">{job.role}</span>
                {job.start ? (
                  <span className="text-sm text-fg-muted">
                    {' · '}
                    {job.start} – {job.end ?? 'Present'}
                  </span>
                ) : null}
              </p>
            </div>
          </div>
          {job.summary || job.tools?.length ? (
            <div className="grid content-start gap-3">
              {job.summary ? <p className="text-sm leading-relaxed text-fg-muted">{job.summary}</p> : null}
              {job.tools?.length ? <StackLine tech={job.tools} /> : null}
            </div>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/* Skills and GitHub activity share one screen: both show what I can do. */
function SkillsSection() {
  const { copy } = usePortfolio();

  return (
    <SnapSection id="skills" nav={SECTION_IDS.about} labelledBy="skills-title">
      <BentoGrid>
        <Tile index={0} labelledBy="skills-title" className="p-7 md:col-span-6 md:p-8 lg:col-span-12">
          <h2 id="skills-title" className="text-2xl font-semibold tracking-[-0.02em] md:text-[1.75rem]">
            {copy.hero.toolsTitle}
          </h2>
          <p className="mt-1 text-fg-muted">{copy.hero.toolsDescription}</p>
          <div className="mt-6">
            <SkillGroups groups={stackGroups} />
          </div>
        </Tile>

        <Tile index={1} labelledBy="github-title" className="p-7 md:col-span-6 md:p-8 lg:col-span-12">
          <TileLabel id="github-title">GitHub activity</TileLabel>
          <div className="mt-4">
            <GitHubContributions username={GITHUB_USERNAME} />
          </div>
        </Tile>
      </BentoGrid>
    </SnapSection>
  );
}

/* ─────────────────────────── Projects ─────────────────────────── */

/* All projects in one section; year tabs swap which two are shown. */
function ProjectsSection() {
  const { copy } = usePortfolio();

  // Projects are already sorted newest first (data/portfolio.ts), so consecutive grouping is enough.
  const projectsByYear = useMemo(() => {
    const groups: { year: string; projects: Project[] }[] = [];
    for (const project of copy.projects) {
      const current = groups[groups.length - 1];
      if (current && current.year === project.year) {
        current.projects.push(project);
      } else {
        groups.push({ year: project.year, projects: [project] });
      }
    }
    return groups;
  }, [copy.projects]);

  const [activeYear, setActiveYear] = useState(projectsByYear[0]?.year ?? '');
  const activeGroup = projectsByYear.find((group) => group.year === activeYear) ?? projectsByYear[0];

  return (
    <SnapSection id={SECTION_IDS.projects} nav={SECTION_IDS.projects} labelledBy="projects-heading">
      <motion.div className="mb-3 flex flex-wrap items-center justify-between gap-4" {...revealProps(0)}>
        <h2 id="projects-heading" className="text-2xl font-semibold tracking-[-0.02em] md:text-[1.75rem]">
          {copy.nav.projects}
        </h2>
        <SegmentedTabs
          idPrefix="projects"
          label="Project year"
          tabs={projectsByYear.map((group) => ({ id: group.year, label: group.year }))}
          activeId={activeGroup?.year ?? ''}
          onChange={setActiveYear}
        />
      </motion.div>
      <StackedTabPanels
        idPrefix="projects"
        activeId={activeGroup?.year ?? ''}
        panels={projectsByYear.map((group) => ({
          id: group.year,
          content: (
            <div className="grid h-full gap-4 md:grid-cols-2">
              {group.projects.map((project, index) => (
                <ProjectTile key={`${project.title}-${project.year}`} project={project} index={index + 1} />
              ))}
            </div>
          )
        }))}
      />
    </SnapSection>
  );
}

/* ─────────────────────────── Contact ──────────────────────────── */

/* The closing screen: one centered call to action inside a slowly rotating glow border. */
function ContactSection() {
  const { copy } = usePortfolio();

  return (
    <SnapSection id={SECTION_IDS.contact} nav={SECTION_IDS.contact} labelledBy="contact-title">
      <motion.div className="glow-ring mx-auto max-w-3xl" {...revealProps(0)}>
        <div className="spotlight rounded-[19px] bg-canvas/95 px-6 py-14 text-center md:px-14 md:py-20">
          <h2 id="contact-title" className="w-display text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            {copy.hero.ctaTitle}
          </h2>
          <p className="mx-auto mt-5 max-w-[52ch] text-lg leading-relaxed text-fg-muted">{copy.hero.ctaDescription}</p>
          <ul className="mt-9 flex flex-wrap justify-center gap-3">
            {contactLinks.map((link, index) => (
              <li key={link.label}>
                <LinkButton {...link} label={index === 0 ? copy.hero.ctaButton : link.label} variant={index === 0 ? 'primary' : 'glass'} />
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </SnapSection>
  );
}
