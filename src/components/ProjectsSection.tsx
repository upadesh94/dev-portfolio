import { MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ExternalLink,
  X,
  CheckCircle2,
  LayoutGrid,
  List,
  ArrowUpRight,
  ArrowRight,
  GitBranch,
  AlertCircle,
} from 'lucide-react';
import { PROJECTS, ProjectItem } from '../data/portfolioData';
import { ScrambleText } from './ScrambleText';
import { PhoneMockup678 } from './PhoneMockup678';

const CATEGORIES = ['All', 'AI & Data', 'Web & Full-Stack', 'Mobile', 'IoT & Systems'] as const;

const CATEGORY_COLOR_VAR: Record<ProjectItem['category'], string> = {
  'AI & Data': 'var(--accent-ai)',
  'Web & Full-Stack': 'var(--accent-web)',
  Mobile: 'var(--accent-mobile)',
  'IoT & Systems': 'var(--accent-iot)',
};

const STATUS_CLASSES: Record<ProjectItem['status'], string> = {
  Implemented:
    'text-[var(--status-success)] border-[var(--status-success)]/35 bg-[var(--status-success)]/10',
  'Active Exploration':
    'text-[var(--accent-ai)] border-[var(--accent-ai)]/35 bg-[var(--accent-ai)]/10',
  Prototype:
    'text-[var(--accent-web)] border-[var(--accent-web)]/35 bg-[var(--accent-web)]/10',
  'In Development':
    'text-[var(--accent-iot)] border-[var(--accent-iot)]/35 bg-[var(--accent-iot)]/10',
  'Academic Project':
    'text-[var(--accent-primary)] border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10',
  Concept:
    'text-[var(--text-muted)] border-[var(--border-hairline)] bg-[var(--bg-subtle)]',
};

interface SpotlightCardProps {
  project: ProjectItem;
  index: number;
  onSelect: (project: ProjectItem) => void;
}

function ParallaxPhoneThumb({ src, alt }: { src: string; alt: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start end', 'end start'],
  });
  const thumbParallaxY = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  return (
    <div
      ref={wrapRef}
      className="relative h-48 rounded-xl overflow-hidden bg-[var(--bg-subtle)] border border-[var(--border-hairline)] flex items-center justify-center py-3 px-4"
    >
      <motion.div
        style={{ y: thumbParallaxY }}
        className="h-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
      >
        <PhoneMockup678 src={src} alt={alt} size="sm" className="h-full" />
      </motion.div>
    </div>
  );
}

function SpotlightProjectCard({ project, index, onSelect }: SpotlightCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const domainColor = CATEGORY_COLOR_VAR[project.category];

  const spotlight = useMotionTemplate`radial-gradient(320px circle at ${mouseX}px ${mouseY}px, rgba(59, 130, 246, 0.08), transparent 75%)`;
  const borderSpotlight = useMotionTemplate`radial-gradient(280px circle at ${mouseX}px ${mouseY}px, rgba(59, 130, 246, 0.35), transparent 60%)`;

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  // Keep filter transitions snappy so newly filtered cards never show a blank grid
  const staggerDelay = prefersReducedMotion ? 0 : Math.min((index % 3) * 0.03, 0.09);

  return (
    <motion.article
      layout="position"
      data-cursor="VIEW CASE"
      tabIndex={0}
      initial={prefersReducedMotion ? false : { opacity: 0.72, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.22, delay: staggerDelay, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onClick={() => onSelect(project)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(project);
        }
      }}
      className="relative rounded-2xl p-[1px] cursor-pointer group overflow-hidden border border-[var(--border-hairline)]"
    >
      <motion.div
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{ background: borderSpotlight }}
      />
      <div className="relative rounded-[15px] p-5 h-full flex flex-col justify-between gap-5 bg-[var(--bg-surface)] overflow-hidden">
      <motion.div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        style={{ background: spotlight }}
      />

      <div className="relative z-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className={`px-2 py-0.5 rounded-md border shrink-0 ${STATUS_CLASSES[project.status]}`}>
              {project.status}
            </span>
            {project.flagship && (
              <span className="px-2 py-0.5 rounded-md border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] font-semibold shrink-0">
                Flagship
              </span>
            )}
          </div>
          <span style={{ color: domainColor }} className="font-medium truncate">
            {project.category}
          </span>
        </div>

        {project.image ? (
          <ParallaxPhoneThumb src={project.image} alt={`${project.title} preview`} />
        ) : (
          <div className="relative h-48 rounded-xl overflow-hidden bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-4 flex flex-col justify-between">
            <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-70" />
            <div className="relative z-10 flex items-center justify-between text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                <GitBranch className="w-3.5 h-3.5" style={{ color: domainColor }} />
                System Pipeline
              </span>
              <span style={{ color: domainColor }} className="font-medium">
                {project.caseStudy?.architecture.length ?? 0} stages
              </span>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-2 my-auto py-2">
              {(project.caseStudy?.architecture ?? project.technologies.slice(0, 4)).map((step, i) => (
                <div
                  key={step}
                  className="px-2.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/90 flex items-center gap-2 min-w-0"
                >
                  <span
                    className="font-mono text-[11px] font-bold shrink-0"
                    style={{ color: domainColor }}
                  >
                    0{i + 1}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--text-primary)] truncate">
                    {step}
                  </span>
                </div>
              ))}
            </div>

            <p className="relative z-10 text-[11px] font-mono text-[var(--text-muted)]">
              Architecture overview · Click for case study
            </p>
          </div>
        )}

        <div>
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors duration-200 mb-1">
            {project.title}
          </h3>
          {project.subtitle && (
            <p className="text-xs font-mono text-[var(--text-muted)] mb-2">{project.subtitle}</p>
          )}
          <p className="text-sm text-[var(--text-secondary)] leading-[1.6] line-clamp-3">
            {project.summary}
          </p>
        </div>
      </div>

      <div className="relative z-10 space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[11px] font-mono text-[var(--text-muted)]"
            >
              {tech}
            </span>
          ))}
          {project.technologies.length > 4 && (
            <span className="px-1.5 py-0.5 text-[11px] font-mono text-[var(--text-muted)]">
              +{project.technologies.length - 4}
            </span>
          )}
        </div>

        <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs font-mono">
          <span className="text-[var(--accent-primary)] font-medium">
            {project.flagship ? 'Case Study →' : 'Details →'}
          </span>
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="group/link flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              Repo
              <ExternalLink className="w-3 h-3 transition-transform duration-200 group-hover/link:translate-x-[3px] group-hover/link:-translate-y-[3px]" />
            </a>
          )}
        </div>
      </div>
      </div>
    </motion.article>
  );
}

export function ProjectsSection() {
  const prefersReducedMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'archive'>('grid');
  const [hoveredArchiveId, setHoveredArchiveId] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeProject]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return PROJECTS;
    return PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section
      id="projects"
      className="relative py-24 sm:py-28 px-4 sm:px-6 border-b border-[var(--border-hairline)]"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-primary)] mb-3">
              <ScrambleText text="03 // SELECTED WORK" />
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              Projects &amp; Prototypes
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap gap-1 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              {CATEGORIES.map((category) => {
                const active = category === selectedCategory;
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(category)}
                    className="relative px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                  >
                    {active && (
                      <motion.span
                        layoutId="active-project-filter"
                        transition={{ type: 'spring', stiffness: 400, damping: 35, mass: 1 }}
                        className="absolute inset-0 rounded-lg bg-[#2563EB]"
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        active
                          ? 'text-white font-semibold'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {category}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('archive')}
                aria-label="Archive list view"
                aria-pressed={viewMode === 'archive'}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'archive'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {filteredProjects.length === 0 ? (
          <div className="hairline-card rounded-2xl p-8 text-center space-y-2">
            <p className="font-display text-base font-semibold text-[var(--text-primary)]">
              No projects in {selectedCategory}
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="text-xs font-mono text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              Show all projects
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((project, index) => (
              <SpotlightProjectCard
                key={project.id}
                project={project}
                index={index}
                onSelect={setActiveProject}
              />
            ))}
          </div>
        ) : (
          <div
            onMouseLeave={() => setHoveredArchiveId(null)}
            className="border-t border-b border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
          >
            {filteredProjects.map((project, idx) => {
              const dimmed = hoveredArchiveId !== null && hoveredArchiveId !== project.id;
              return (
                <motion.div
                  key={project.id}
                  tabIndex={0}
                  onMouseEnter={() => setHoveredArchiveId(project.id)}
                  onClick={() => setActiveProject(project)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveProject(project);
                    }
                  }}
                  animate={{ opacity: dimmed ? 0.4 : 1 }}
                  transition={{ duration: 0.2 }}
                  className="py-5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs text-[var(--accent-primary)]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                          {project.title}
                        </h3>
                        {project.flagship && (
                          <span className="px-2 py-0.5 rounded-md border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] text-[11px] font-mono font-semibold">
                            Flagship
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-[var(--text-muted)] line-clamp-1">
                        {project.technologies.slice(0, 4).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-mono ${STATUS_CLASSES[project.status]}`}
                    >
                      {project.status}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-[var(--accent-primary)]" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activeProject.title}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: 'spring', stiffness: 400, damping: 35, mass: 1 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full ${
                activeProject.image ? 'max-w-4xl' : 'max-w-3xl'
              } bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto`}
            >
              <div className="flex items-start justify-between gap-4 mb-6 pb-4 border-b border-[var(--border-hairline)]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-md border text-[11px] font-mono ${STATUS_CLASSES[activeProject.status]}`}
                    >
                      {activeProject.status} · {activeProject.category}
                    </span>
                    {activeProject.flagship && (
                      <span className="inline-block px-2.5 py-0.5 rounded-md border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] text-[11px] font-mono font-semibold">
                        Flagship Case Study
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                    {activeProject.title}
                  </h3>
                  {activeProject.subtitle && (
                    <p className="text-sm font-mono text-[var(--text-muted)] mt-1">
                      {activeProject.subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div
                className={`grid gap-7 ${
                  activeProject.image ? 'grid-cols-1 md:grid-cols-12 items-start' : 'grid-cols-1'
                }`}
              >
                {activeProject.image && (
                  <div className="md:col-span-5 flex justify-center">
                    <PhoneMockup678
                      src={activeProject.image}
                      alt={activeProject.title}
                      size="md"
                    />
                  </div>
                )}

                <div className={activeProject.image ? 'md:col-span-7 space-y-5' : 'space-y-5'}>
                  <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-prose leading-[1.6]">
                    {activeProject.summary}
                  </p>

                  {activeProject.caseStudy && (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 p-3.5 space-y-1.5">
                          <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-primary)] font-semibold">
                            Problem
                          </h4>
                          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-[1.55]">
                            {activeProject.caseStudy.problem}
                          </p>
                        </div>
                        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 p-3.5 space-y-1.5">
                          <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--status-success)] font-semibold">
                            Solution
                          </h4>
                          <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-[1.55]">
                            {activeProject.caseStudy.solution}
                          </p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                          Architecture / Data Flow
                        </h4>
                        <div className="flex flex-wrap items-center gap-2">
                          {activeProject.caseStudy.architecture.map((node, idx, arr) => (
                            <div key={node} className="inline-flex items-center gap-2">
                              <span className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-mono text-[var(--text-primary)]">
                                {node}
                              </span>
                              {idx < arr.length - 1 && (
                                <ArrowRight className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                      Key Highlights
                    </h4>
                    <ul className="space-y-2">
                      {activeProject.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[var(--status-success)] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeProject.caseStudy?.decisions && activeProject.caseStudy.decisions.length > 0 && (
                    <div>
                      <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2">
                        Engineering Decisions
                      </h4>
                      <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-secondary)] list-disc list-inside">
                        {activeProject.caseStudy.decisions.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeProject.caseStudy && (
                    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 p-3.5 space-y-2">
                      <p className="text-xs text-[var(--text-secondary)] leading-[1.55]">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-primary)] font-semibold mr-2">
                          Scope / Status:
                        </span>
                        {activeProject.caseStudy.resultsOrScope}
                      </p>
                      <p className="flex items-start gap-2 text-xs text-[var(--text-muted)] leading-[1.55]">
                        <AlertCircle className="w-3.5 h-3.5 text-[var(--accent-iot)] shrink-0 mt-0.5" />
                        <span>
                          <span className="font-semibold text-[var(--text-primary)]">Limitations: </span>
                          {activeProject.caseStudy.limitations}
                        </span>
                      </p>
                    </div>
                  )}

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                      Stack
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {activeProject.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-mono text-[var(--text-primary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {activeProject.note && (
                    <p className="text-xs text-[var(--text-muted)] border-l-2 border-[var(--accent-primary)] pl-3">
                      {activeProject.note}
                    </p>
                  )}

                  {activeProject.repoUrl && (
                    <a
                      href={activeProject.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="ui-btn-primary px-5 py-2.5 text-sm"
                    >
                      GitHub Repository <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
