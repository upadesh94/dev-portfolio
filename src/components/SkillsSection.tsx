import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ABILITY_PILLARS, PROJECTS } from '../data/portfolioData';
import { AnimatedGridBackground } from './AnimatedGridBackground';
import { ScrambleText } from './ScrambleText';
import { AnimatedCounter } from './AnimatedCounter';
import { useTheme } from '../context/ThemeContext';

const AbilityOrbit3D = lazy(() =>
  import('./AbilityOrbit3D').then((m) => ({ default: m.AbilityOrbit3D }))
);
const PhysicsSkillPit = lazy(() =>
  import('./PhysicsSkillPit').then((m) => ({ default: m.PhysicsSkillPit }))
);

const PILLAR_TO_PROJECT_CATEGORY: Record<string, string> = {
  'ai-ds': 'AI & Data',
  'web-cloud': 'Web & Full-Stack',
  mobile: 'Mobile',
  'iot-security': 'IoT & Systems',
};

interface SkillsSectionProps {
  orbitSpeed?: number;
  gridSpeed?: number;
}

export function SkillsSection({ orbitSpeed = 1, gridSpeed = 1 }: SkillsSectionProps) {
  const { isDark } = useTheme();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [shouldLoadHeavy, setShouldLoadHeavy] = useState(false);
  const [activeId, setActiveId] = useState<string>(ABILITY_PILLARS[0].id);

  // Defer downloading & compiling Three.js / Matter.js until user scrolls near #abilities
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldLoadHeavy) return;
    if (!('IntersectionObserver' in window)) {
      setShouldLoadHeavy(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadHeavy(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadHeavy]);
  const activePillar =
    ABILITY_PILLARS.find((p) => p.id === activeId) ?? ABILITY_PILLARS[0];

  const activeColor = isDark ? activePillar.accentColor : activePillar.lightAccentColor;

  const totalSkillsCount = useMemo(
    () => ABILITY_PILLARS.reduce((sum, p) => sum + p.skills.length, 0),
    []
  );

  const coreSkills = useMemo(
    () => activePillar.skills.filter((s) => s.highlight),
    [activePillar]
  );

  const supportingSkills = useMemo(
    () => activePillar.skills.filter((s) => !s.highlight),
    [activePillar]
  );

  const matchingProjects = useMemo(() => {
    const targetCategory = PILLAR_TO_PROJECT_CATEGORY[activePillar.id];
    return PROJECTS.filter((p) => p.category === targetCategory);
  }, [activePillar.id]);

  const sharePercent = Math.round((activePillar.skills.length / totalSkillsCount) * 100);
  const ringCircumference = 2 * Math.PI * 20;

  return (
    <section
      ref={sectionRef}
      id="abilities"
      className="relative py-24 sm:py-28 px-4 sm:px-6 overflow-hidden border-b border-[var(--border-hairline)]"
    >
      <AnimatedGridBackground pulseSpeed={gridSpeed} />
      <div className="relative z-10 mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-primary)] mb-3">
              <ScrambleText text="02 // CAPABILITIES" />
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              Technical Capabilities
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)] max-w-[44ch] leading-[1.6]">
            Select any domain node in the 3D viewport or index below to inspect core technologies
            and linked builds.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 h-[460px] sm:h-[540px] w-full relative">
            {shouldLoadHeavy ? (
              <Suspense
                fallback={
                  <div className="w-full h-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 animate-pulse flex items-center justify-center">
                    <span className="font-mono text-xs text-[var(--text-muted)]">Loading 3D viewport…</span>
                  </div>
                }
              >
                <AbilityOrbit3D activeId={activeId} onSelect={setActiveId} orbitSpeed={orbitSpeed} />
              </Suspense>
            ) : (
              <div className="w-full h-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 flex items-center justify-center">
                <span className="font-mono text-xs text-[var(--text-muted)]">3D Viewport Ready</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
              {ABILITY_PILLARS.map((pillar, idx) => {
                const isActive = pillar.id === activeId;
                const pillarColor = isDark ? pillar.accentColor : pillar.lightAccentColor;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActiveId(pillar.id)}
                    className="relative text-left p-3 rounded-xl transition-colors cursor-pointer"
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-pillar-bg"
                        transition={{ type: 'spring', stiffness: 400, damping: 35, mass: 1 }}
                        style={{ borderColor: pillarColor }}
                        className="absolute inset-0 bg-[var(--bg-surface)] border rounded-xl"
                      />
                    )}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className="font-mono text-[10px] font-semibold block"
                          style={{ color: pillarColor }}
                        >
                          0{idx + 1}
                        </span>
                        <span className="font-display text-sm font-semibold text-[var(--text-primary)] truncate block">
                          {pillar.shortTitle}
                        </span>
                      </div>
                      <span
                        className="text-xs font-mono font-semibold"
                        style={{ color: isActive ? pillarColor : 'var(--text-muted)' }}
                      >
                        {pillar.skills.length}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <motion.div
              key={activePillar.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-6 pt-2"
            >
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
                <div className="space-y-2">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                    {activePillar.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] max-w-prose leading-[1.6]">
                    {activePillar.description}
                  </p>
                </div>

                <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                  <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.14"
                      strokeWidth="3"
                    />
                    <motion.circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke={activeColor}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      initial={{ strokeDashoffset: ringCircumference }}
                      animate={{
                        strokeDashoffset:
                          ringCircumference - (ringCircumference * sharePercent) / 100,
                      }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                  <span className="absolute text-[11px] font-mono font-bold text-[var(--text-primary)]">
                    <AnimatedCounter value={activePillar.skills.length} />
                  </span>
                </div>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-3">
                  Core Stack
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {coreSkills.map((skill) => (
                    <div
                      key={skill.name}
                      className="px-3.5 py-2.5 rounded-xl hairline-card flex items-center justify-between gap-2"
                    >
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {skill.name}
                      </span>
                      <span
                        className="text-[10px] font-mono font-semibold"
                        style={{ color: activeColor }}
                      >
                        {skill.category}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Supporting &amp; Exploratory
                </p>
                <div className="flex flex-wrap gap-2">
                  {supportingSkills.map((skill) => (
                    <span
                      key={skill.name}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs text-[var(--text-secondary)]"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)]">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                  Applied In
                </p>
                <div className="flex flex-wrap gap-2">
                  {matchingProjects.map((proj) => (
                    <a
                      key={proj.id}
                      href="#projects"
                      className="group/proj inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
                    >
                      {proj.title}
                      <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover/proj:translate-x-[3px]" />
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Matter.js 2D Physics Tech Stack Playground (Spec Section 2.13) */}
        <div className="mt-12">
          {shouldLoadHeavy ? (
            <Suspense
              fallback={
                <div className="w-full h-[260px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/40 animate-pulse" />
              }
            >
              <PhysicsSkillPit />
            </Suspense>
          ) : (
            <div className="w-full h-[260px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/30" />
          )}
        </div>
      </div>
    </section>
  );
}
