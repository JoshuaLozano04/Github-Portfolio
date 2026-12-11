'use client';

import { useMemo } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { GraduationCap, Mail, MapPin } from 'lucide-react';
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
import { BentoGrid, LinkButton, ProjectTile, StackGroups, Tile, TileLabel, pageWidth, type StackGroup } from '@/components/bento';
import { GitHubContributions } from '@/components/github-contributions';
import type { Project } from '@/data/portfolio';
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
  { title: 'Video Editing', description: 'Creating digital content with a focus on presentation and storytelling.' },
  { title: 'Student Developer', description: 'BS Information Technology majoring in Systems Development.' }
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
    <h2 id={id} className="text-2xl font-semibold tracking-[-0.02em] md:text-[1.75rem]">
      {children}
    </h2>
  );
}

/* The whole portfolio: hero, about, projects, then GitHub activity and contact. */
export function HomePage() {
  return (
    <main className={`${pageWidth} grid gap-20 pb-24 pt-10 md:gap-24 md:pt-14`}>
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <ActivityAndContactSection />
    </main>
  );
}

function HeroSection() {
  const { copy } = usePortfolio();

  return (
    <BentoGrid>
      <Tile index={0} labelledBy="hero-title" className="flex flex-col justify-between gap-10 p-7 md:col-span-4 md:p-9 lg:col-span-8 lg:p-10">
        <div>
          <p className="text-fg-muted">Full Stack Developer</p>
          <h1 id="hero-title" className="w-display mt-2 text-[clamp(2.25rem,5.4vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
            {copy.hero.title}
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
      </Tile>

      <div className="glass tile-in overflow-hidden rounded-tile p-2 md:col-span-2 lg:col-span-4" style={staggerStyle(1)}>
        {/*
          The studio portrait has a flat grey backdrop. A soft-light indigo wash pulls it toward the
          site palette, and in dark mode the dark suit fades into the tile so the photo has no hard bottom edge.
        */}
        <div className="relative h-full overflow-hidden rounded-[14px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/profile.jpg"
            alt="Portrait of Melchizedek Joshua Lozano"
            className="aspect-[4/3] h-full w-full object-cover object-[center_20%] md:aspect-auto"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(160deg,rgba(99,102,241,0.35),rgba(124,58,237,0.15)_60%,transparent)] mix-blend-soft-light" />
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-canvas/80 to-transparent dark:block" />
        </div>
      </div>
    </BentoGrid>
  );
}

function AboutSection() {
  const { copy } = usePortfolio();
  const education = useEducation();

  return (
    <section id={SECTION_IDS.about} aria-labelledby="about-heading" className="grid scroll-mt-24 gap-5">
      <SectionHeading id="about-heading">{copy.nav.about}</SectionHeading>
      <BentoGrid>
        <Tile index={2} labelledBy="about-title" className="p-7 md:col-span-6 md:p-9 lg:col-span-8">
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
          <FactTile index={3} icon={<MapPin aria-hidden="true" />} label="Based in">
            <p className="text-lg font-semibold leading-snug">{copy.hero.location}</p>
          </FactTile>
          <FactTile index={4} icon={<GraduationCap aria-hidden="true" />} label="Studying">
            <p className="text-lg font-semibold leading-snug">{education.school}</p>
            <p className="mt-1 text-sm text-fg-muted">
              {education.degree}, {education.major}
            </p>
            <p className="text-sm text-fg-muted">{education.years}</p>
          </FactTile>
        </div>

        <ListTile index={5} id="focus-title" title="Quick overview" items={focusAreas} className="md:col-span-3 lg:col-span-6" />
        <ListTile index={6} id="strengths-title" title="How I work" items={strengths} className="md:col-span-3 lg:col-span-6" />

        <Tile index={7} labelledBy="skills-title" className="md:col-span-6 lg:col-span-12">
          <h3 id="skills-title" className="text-xl font-semibold tracking-[-0.01em]">
            {copy.hero.toolsTitle}
          </h3>
          <p className="mt-1 text-fg-muted">{copy.hero.toolsDescription}</p>
          <div className="mt-6">
            <StackGroups groups={stackGroups} layout="columns" />
          </div>
        </Tile>
      </BentoGrid>
    </section>
  );
}

/* Small fact tile: icon beside a label and value, vertically centered. */
function FactTile({ index, icon, label, children }: { index: number; icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="glass tile-in flex items-center gap-4 rounded-tile p-6" style={staggerStyle(index)}>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-accent/15 text-accent [&>svg]:h-[18px] [&>svg]:w-[18px]">{icon}</span>
      <div>
        <p className="text-sm text-fg-muted">{label}</p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}

/* A titled 2×2 list of short items, used for focus areas and working strengths. */
function ListTile({ index, id, title, items, className }: { index: number; id: string; title: string; items: { title: string; description: string }[]; className: string }) {
  return (
    <Tile index={index} labelledBy={id} className={className}>
      <TileLabel id={id} as="h3">
        {title}
      </TileLabel>
      <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {items.map((item) => (
          <div key={item.title}>
            <dt className="font-semibold">{item.title}</dt>
            <dd className="mt-0.5 text-sm leading-relaxed text-fg-muted">{item.description}</dd>
          </div>
        ))}
      </dl>
    </Tile>
  );
}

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

  return (
    <section id={SECTION_IDS.projects} aria-labelledby="projects-heading" className="grid scroll-mt-24 gap-8">
      <SectionHeading id="projects-heading">{copy.nav.projects}</SectionHeading>
      {projectsByYear.map((group) => (
        <section key={group.year} aria-labelledby={`year-${group.year}`} className="grid gap-4">
          <h3 id={`year-${group.year}`} className="flex items-baseline gap-3 text-lg font-semibold">
            {group.year}{' '}
            <span className="text-sm font-normal text-fg-muted">
              {group.projects.length} {group.projects.length === 1 ? 'project' : 'projects'}
            </span>
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            {group.projects.map((project, index) => (
              <ProjectTile key={`${project.title}-${project.year}`} project={project} index={index} />
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}

function ActivityAndContactSection() {
  const { copy } = usePortfolio();

  return (
    <BentoGrid>
      <Tile labelledBy="github-title" className="md:col-span-6 lg:col-span-8">
        <TileLabel id="github-title">GitHub activity</TileLabel>
        <div className="mt-4">
          <GitHubContributions username={GITHUB_USERNAME} />
        </div>
      </Tile>

      <section
        id={SECTION_IDS.contact}
        aria-labelledby="contact-title"
        className="glass tile-in flex scroll-mt-24 flex-col justify-between gap-6 rounded-tile p-6 md:col-span-6 lg:col-span-4"
      >
        <div>
          <h2 id="contact-title" className="text-2xl font-semibold tracking-[-0.02em]">
            {copy.hero.ctaTitle}
          </h2>
          <p className="mt-3 text-fg-muted">{copy.hero.ctaDescription}</p>
        </div>
        <ul className="flex flex-wrap gap-2.5">
          {contactLinks.map((link, index) => (
            <li key={link.label}>
              <LinkButton {...link} label={index === 0 ? copy.hero.ctaButton : link.label} variant={index === 0 ? 'primary' : 'glass'} />
            </li>
          ))}
        </ul>
      </section>
    </BentoGrid>
  );
}
