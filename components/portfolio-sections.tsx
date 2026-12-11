'use client';

import { useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { GraduationCap, Mail, MapPin, Search } from 'lucide-react';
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
import {
  BentoGrid,
  CompactProjectTile,
  FeaturedProjectTile,
  LinkButton,
  PageTitle,
  ProjectTile,
  StackGroups,
  Tile,
  TileLabel,
  pageWidth,
  type StackGroup
} from '@/components/bento';
import { GitHubContributions } from '@/components/github-contributions';
import type { Project } from '@/data/portfolio';

const GITHUB_USERNAME = 'JoshuaLozano04';

const categories: Array<Project['category'] | 'All'> = ['All', 'Web', 'Mobile', 'Desktop', 'Game', 'AI'];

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

const aboutOverview = [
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

function useEducation() {
  const { copy } = usePortfolio();
  const items = copy.skills.find((skill) => skill.title === 'Education')?.items ?? [];
  const [school = '', degree = '', major = '', years = ''] = items;
  return { school, degree, major, years };
}

/* A heading row that sits between bento rows (not a tile). */
function GridHeading({ id, title, action }: { id: string; title: string; action?: ReactNode }) {
  return (
    <div className="col-span-full flex flex-wrap items-end justify-between gap-3 pt-10">
      <h2 id={id} className="text-2xl font-semibold tracking-[-0.02em] md:text-[1.75rem]">
        {title}
      </h2>
      {action}
    </div>
  );
}

const staggerStyle = (index: number) => ({ '--i': index }) as CSSProperties;

/* ───────────────────────────── Home ───────────────────────────── */

export function HomePage() {
  const { copy } = usePortfolio();
  const education = useEducation();
  const [featured, ...others] = copy.projects.slice(0, 3);

  return (
    <main className={`${pageWidth} pb-24 pt-10 md:pt-14`}>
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

        {/* Two short fact tiles stacked beside the taller skills tile, so neither has to stretch. */}
        <div className="grid gap-4 md:col-span-6 md:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2">
          <FactTile index={2} icon={<MapPin aria-hidden="true" />} label="Based in">
            <p className="text-lg font-semibold leading-snug">{copy.hero.location}</p>
          </FactTile>

          <FactTile index={3} icon={<GraduationCap aria-hidden="true" />} label="Studying">
            <p className="text-lg font-semibold leading-snug">{education.school}</p>
            <p className="mt-1 text-sm text-fg-muted">
              {education.degree}, {education.years}
            </p>
          </FactTile>
        </div>

        <Tile index={4} labelledBy="stack-title" className="md:col-span-6 lg:col-span-8">
          <TileLabel id="stack-title">{copy.hero.toolsTitle}</TileLabel>
          <div className="mt-4">
            <StackGroups groups={stackGroups} />
          </div>
        </Tile>

        <GridHeading
          id="featured-title"
          title={copy.featured}
          action={
            <a href="/projects" className="text-sm font-medium text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
              See all projects
            </a>
          }
        />

        {featured ? <FeaturedProjectTile project={featured} index={5} className="md:col-span-6 lg:col-span-8" /> : null}
        <div className="grid gap-4 md:col-span-6 md:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2">
          {others.map((project, index) => (
            <CompactProjectTile key={`${project.title}-${project.year}`} project={project} index={6 + index} />
          ))}
        </div>

        <Tile index={8} labelledBy="github-title" className="md:col-span-6 lg:col-span-8">
          <TileLabel id="github-title">GitHub activity</TileLabel>
          <div className="mt-4">
            <GitHubContributions username={GITHUB_USERNAME} />
          </div>
        </Tile>

        <Tile index={9} labelledBy="cta-title" className="flex flex-col justify-between gap-6 md:col-span-6 lg:col-span-4">
          <div>
            <h2 id="cta-title" className="text-2xl font-semibold tracking-[-0.02em]">
              {copy.hero.ctaTitle}
            </h2>
            <p className="mt-3 text-fg-muted">{copy.hero.ctaDescription}</p>
          </div>
          <div>
            <LinkButton href="mailto:melchizedek.lozano@gmail.com" label={copy.hero.ctaButton} icon={<Mail aria-hidden="true" />} variant="primary" />
          </div>
        </Tile>
      </BentoGrid>
    </main>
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

/* ─────────────────────────── Projects ─────────────────────────── */

export function ProjectsPage() {
  const { copy } = usePortfolio();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | Project['category']>('All');

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return copy.projects.filter((project) => {
      const searchable = [project.title, project.summary, project.role, project.category, project.year, project.tech.join(' ')].join(' ').toLowerCase();
      const matchesSearch = !query || searchable.includes(query);
      const matchesCategory = activeCategory === 'All' || project.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [activeCategory, copy.projects, search]);

  // Projects are already sorted newest first (data/portfolio.ts), so consecutive grouping is enough.
  const projectsByYear = useMemo(() => {
    const groups: { year: string; projects: Project[] }[] = [];
    for (const project of filteredProjects) {
      const current = groups[groups.length - 1];
      if (current && current.year === project.year) {
        current.projects.push(project);
      } else {
        groups.push({ year: project.year, projects: [project] });
      }
    }
    return groups;
  }, [filteredProjects]);

  const clearFilters = () => {
    setSearch('');
    setActiveCategory('All');
  };

  let tileIndex = 0;

  return (
    <main className={`${pageWidth} grid gap-10 pb-24 pt-10 md:pt-14`}>
      <header className="grid gap-6">
        <PageTitle>{copy.hero.projectsTitle}</PageTitle>

        <div className="glass grid gap-4 rounded-tile p-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="grid gap-2">
            <label htmlFor="project-search" className="text-sm font-medium text-fg-muted">
              Search projects
            </label>
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
              <input
                id="project-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Title, stack or role"
                className={`${fieldClass} !rounded-full pl-10`}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <span id="category-label" className="text-sm font-medium text-fg-muted">
              Category
            </span>
            <div role="group" aria-labelledby="category-label" className="flex flex-wrap gap-1 rounded-[22px] border border-stroke bg-glass-strong p-1 sm:w-fit sm:rounded-full">
              {categories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`min-h-10 rounded-full px-4 text-[0.95rem] font-medium transition-colors duration-150 ${isActive ? 'bg-fg text-canvas' : 'text-fg-muted hover:text-fg'}`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-sm text-fg-muted" aria-live="polite">
          Showing {filteredProjects.length} of {copy.projects.length} projects
        </p>
      </header>

      {projectsByYear.length === 0 ? (
        <div className="glass grid justify-items-start gap-3 rounded-tile p-8">
          <p className="text-xl font-semibold">No projects match.</p>
          <p className="text-fg-muted">Clear the search or pick another category.</p>
          <button type="button" onClick={clearFilters} className="glass mt-2 min-h-11 rounded-full px-5 font-medium transition-colors hover:border-accent/40">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-12">
          {projectsByYear.map((group) => (
            <section key={group.year} aria-labelledby={`year-${group.year}`} className="grid gap-5">
              <h2 id={`year-${group.year}`} className="flex items-baseline gap-3 text-2xl font-semibold tracking-[-0.02em]">
                {group.year}
                <span className="text-sm font-normal text-fg-muted">
                  {group.projects.length} {group.projects.length === 1 ? 'project' : 'projects'}
                </span>
              </h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {group.projects.map((project) => (
                  <ProjectTile key={`${project.title}-${project.year}`} project={project} index={tileIndex++} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}

/* ───────────────────────────── About ──────────────────────────── */

export function AboutPage() {
  const education = useEducation();

  return (
    <main className={`${pageWidth} pb-24 pt-10 md:pt-14`}>
      <BentoGrid>
        <Tile index={0} labelledBy="about-title" className="p-7 md:col-span-6 md:p-9 lg:col-span-8 lg:p-10">
          <h1 id="about-title" className="w-display max-w-[18ch] text-[clamp(2rem,4.4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em]">
            Building modern and scalable digital experiences.
          </h1>
          <div className="mt-6 grid max-w-[64ch] gap-4 text-[1.0625rem] leading-relaxed">
            <p>
              I’m a full stack developer who enjoys building web applications, backend systems, and AI-powered projects. I focus on writing clean code, solving practical problems, and creating experiences that are simple to use, maintain, and scale.
            </p>
            <p className="text-fg-muted">
              Outside development, I also work with video editing and digital content, which has helped me develop a stronger eye for presentation and communication.
            </p>
          </div>
        </Tile>

        <Tile index={1} labelledBy="overview-title" className="md:col-span-6 lg:col-span-4">
          <TileLabel id="overview-title">Quick overview</TileLabel>
          <dl className="mt-3 divide-y divide-stroke">
            {aboutOverview.map((item) => (
              <div key={item.title} className="py-3 first:pt-1 last:pb-0">
                <dt className="font-semibold">{item.title}</dt>
                <dd className="mt-0.5 text-sm text-fg-muted">{item.description}</dd>
              </div>
            ))}
          </dl>
        </Tile>

        <Tile index={2} labelledBy="tools-title" className="md:col-span-6 lg:col-span-12">
          <h2 id="tools-title" className="text-xl font-semibold tracking-[-0.01em]">
            Programming Languages and Tools
          </h2>
          <p className="mt-1 text-fg-muted">Technologies I use across web, backend, mobile, and AI projects.</p>
          <div className="mt-6">
            <StackGroups groups={stackGroups} layout="columns" />
          </div>
        </Tile>

        <Tile index={3} labelledBy="github-title" className="md:col-span-6 lg:col-span-8">
          <h2 id="github-title" className="text-xl font-semibold tracking-[-0.01em]">
            Contributions and stats
          </h2>
          <div className="mt-4">
            <GitHubContributions username={GITHUB_USERNAME} />
          </div>
        </Tile>

        <Tile index={4} labelledBy="education-title" className="md:col-span-6 lg:col-span-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/15 text-accent">
              <GraduationCap aria-hidden="true" className="h-[18px] w-[18px]" />
            </span>
            <h2 id="education-title" className="text-xl font-semibold tracking-[-0.01em]">
              Education
            </h2>
          </div>
          <dl className="mt-5 grid gap-4">
            <EducationRow label="School" value={education.school} />
            <EducationRow label="Degree" value={education.degree} />
            <EducationRow label="Specialization" value={education.major} />
            <EducationRow label="Years" value={education.years} />
          </dl>
        </Tile>

        <GridHeading id="strengths-title" title="How I work" />
        <p className="col-span-full -mt-2 text-fg-muted">The qualities I bring to projects, collaboration, and continuous learning.</p>

        {strengths.map((strength, index) => (
          <div key={strength.title} className="glass tile-in rounded-tile p-6 md:col-span-3 lg:col-span-3" style={staggerStyle(5 + index)}>
            <h3 className="font-semibold">{strength.title}</h3>
            <p className="mt-2 text-fg-muted">{strength.description}</p>
          </div>
        ))}
      </BentoGrid>
    </main>
  );
}

function EducationRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-fg-muted">{label}</dt>
      <dd className="font-medium leading-snug">{value}</dd>
    </div>
  );
}

/* ─────────────────────────── Contacts ─────────────────────────── */

export function ContactsPage() {
  const { copy } = usePortfolio();

  return (
    <main className={`${pageWidth} grid gap-8 pb-24 pt-10 md:pt-14`}>
      <header className="grid gap-3">
        <PageTitle>{copy.hero.contactsTitle}</PageTitle>
        {copy.hero.contactsDescription ? <p className="max-w-[62ch] text-fg-muted">{copy.hero.contactsDescription}</p> : null}
      </header>

      <BentoGrid>
        <Tile index={0} labelledBy="contact-form-title" className="md:col-span-6 lg:col-span-8">
          <h2 id="contact-form-title" className="sr-only">
            Send a message
          </h2>
          <ContactForm submitLabel={copy.hero.submitButton} />
        </Tile>

        <Tile index={1} labelledBy="direct-contact-title" className="md:col-span-6 lg:col-span-4">
          <h2 id="direct-contact-title" className="text-xl font-semibold tracking-[-0.01em]">
            {copy.hero.contactSideTitle}
          </h2>
          <p className="mt-2 text-fg-muted">{copy.hero.contactSideCopy}</p>
          <ul className="mt-6 flex flex-wrap gap-2.5">
            {contactLinks.map((link) => (
              <li key={link.label}>
                <LinkButton {...link} />
              </li>
            ))}
          </ul>
          {copy.hero.contactNote ? <p className="mt-6 text-fg-muted">{copy.hero.contactNote}</p> : null}
        </Tile>
      </BentoGrid>
    </main>
  );
}

// Inputs use a stronger border than tile hairlines so their edges meet non-text contrast guidance.
const fieldClass =
  'min-h-11 w-full rounded-inner border border-fg-muted/50 bg-glass-strong px-4 py-2.5 text-fg placeholder:text-fg-muted/80 transition-colors focus:border-accent';

function ContactForm({ submitLabel }: { submitLabel: string }) {
  return (
    <form
      className="grid gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        const checkbox = event.currentTarget.querySelector<HTMLInputElement>('#captcha-check');
        if (!checkbox?.checked) {
          alert('Please confirm the anti-bot check.');
          return;
        }
        alert('Message ready to send. Connect this form to your backend or email service.');
        event.currentTarget.reset();
      }}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <Field id="contact-name" label="Name">
          <input id="contact-name" name="name" type="text" autoComplete="name" className={fieldClass} required />
        </Field>
        <Field id="contact-email" label="Email">
          <input id="contact-email" name="email" type="email" autoComplete="email" className={fieldClass} required />
        </Field>
      </div>
      <Field id="contact-subject" label="Subject">
        <input id="contact-subject" name="subject" type="text" className={fieldClass} required />
      </Field>
      <Field id="contact-message" label="Message">
        <textarea id="contact-message" name="message" className={`${fieldClass} min-h-44 resize-y`} required />
      </Field>
      <label className="flex min-h-11 items-center gap-3 text-fg-muted">
        <input id="captcha-check" type="checkbox" className="h-5 w-5 accent-[rgb(var(--accent))]" required />
        I am not a bot
      </label>
      <div>
        <button type="submit" className="bg-accent-gradient min-h-11 rounded-full px-6 py-2.5 font-medium text-white transition duration-150 hover:brightness-110">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="text-sm font-medium text-fg-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
