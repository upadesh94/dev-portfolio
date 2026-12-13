import { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useVelocity,
  useTransform,
  PanInfo,
} from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, Sliders, ExternalLink } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { ScrambleText } from './ScrambleText';
import { PhoneMockup678 } from './PhoneMockup678';

interface ShowcaseSliderProps {
  gridSpeed: number;
  onGridSpeedChange: (val: number) => void;
  orbitSpeed: number;
  onOrbitSpeedChange: (val: number) => void;
  shaderSpeed: number;
  onShaderSpeedChange: (val: number) => void;
}

export function ShowcaseSlider({
  gridSpeed,
  onGridSpeedChange,
  orbitSpeed,
  onOrbitSpeedChange,
  shaderSpeed,
  onShaderSpeedChange,
}: ShowcaseSliderProps) {
  const visualProjects = PROJECTS.filter((p) => Boolean(p.image));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);

  const dragX = useMotionValue(0);
  const dragVelocity = useVelocity(dragX);
  const skewX = useTransform(dragVelocity, [-1200, 0, 1200], [-3, 0, 3]);

  const paginate = (dir: number) => {
    setDirection(dir);
    setCurrentIndex((prev) => (prev + dir + visualProjects.length) % visualProjects.length);
  };

  useEffect(() => {
    if (!autoPlay || visualProjects.length === 0) return;
    const timer = setInterval(() => {
      paginate(1);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoPlay, visualProjects.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') paginate(1);
      if (e.key === 'ArrowLeft') paginate(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visualProjects.length]);

  const active = visualProjects[currentIndex];
  if (!active) return null;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -300) {
      paginate(1);
    } else if (info.offset.x > 60 || info.velocity.x > 300) {
      paginate(-1);
    }
    dragX.set(0);
  };

  const progressPct = ((currentIndex + 1) / visualProjects.length) * 100;

  return (
    <section
      id="showcase"
      className="relative py-24 sm:py-28 px-4 sm:px-6 border-b border-[var(--border-hairline)]"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-primary)] mb-3">
              <ScrambleText text="01 // INTERACTIVE SHOWCASE" />
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              App UI Showcase
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-[11px] font-mono text-[var(--text-muted)] mr-2">
              Drag or press ← / →
            </span>
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--text-primary)] flex items-center gap-1.5 cursor-pointer hover:border-[var(--accent-primary)] transition-colors"
            >
              {autoPlay ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[var(--accent-primary)]" /> Auto
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[var(--status-success)]" /> Paused
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Previous project slide"
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Next project slide"
              className="p-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        <div className="hairline-card rounded-2xl p-6 sm:p-10 overflow-hidden relative">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={active.id}
              custom={direction}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.22}
              style={{ x: dragX, skewX }}
              onDragEnd={handleDragEnd}
              initial={{ opacity: 0, x: direction > 0 ? 24 : -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -24 : 24 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center cursor-grab active:cursor-grabbing select-none"
            >
              <div className="lg:col-span-5 flex justify-center">
                {active.image && (
                  <PhoneMockup678 src={active.image} alt={active.title} size="lg" />
                )}
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-lg border ${
                      active.status === 'Implemented'
                        ? 'border-[var(--status-success)]/35 text-[var(--status-success)] bg-[var(--status-success)]/10'
                        : active.status === 'In Development'
                          ? 'border-[var(--accent-iot)]/35 text-[var(--accent-iot)] bg-[var(--accent-iot)]/10'
                          : 'border-[var(--accent-primary)]/35 text-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
                    }`}
                  >
                    {active.status}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    0{currentIndex + 1} / 0{visualProjects.length}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                    {active.title}
                  </h3>
                  {active.subtitle && (
                    <p className="text-sm font-mono text-[var(--accent-ai)] mt-1">
                      {active.subtitle}
                    </p>
                  )}
                </div>

                <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-prose leading-[1.6]">
                  {active.summary}
                </p>

                <div className="flex flex-wrap gap-2">
                  {active.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-mono text-[var(--text-primary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {active.repoUrl && (
                  <a
                    href={active.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent-primary)] text-white font-semibold text-sm hover:bg-[var(--accent-primary-hover)] transition-colors"
                  >
                    Repository <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 space-y-3">
            <div className="h-[2px] w-full bg-[var(--border-hairline)] rounded-full overflow-hidden">
              <motion.div
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="h-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-ai)]"
              />
            </div>

            <div className="flex items-center justify-center gap-2">
              {visualProjects.map((item, idx) => {
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDirection(idx > currentIndex ? 1 : -1);
                      setCurrentIndex(idx);
                    }}
                    aria-label={`Go to ${item.title}`}
                    className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                      isCurrent
                        ? 'w-7 bg-[var(--accent-primary)]'
                        : 'w-2 bg-[var(--text-muted)]/35 hover:bg-[var(--accent-primary)]/60'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-[var(--border-hairline)]">
          <div className="flex items-center gap-2 mb-4 text-xs font-mono text-[var(--text-muted)]">
            <Sliders className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Motion Parameters</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <label className="space-y-2 block">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[var(--text-muted)]">Shader Speed</span>
                <span className="text-[var(--accent-ai)]">{shaderSpeed.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.05}
                value={shaderSpeed}
                onChange={(e) => onShaderSpeedChange(Number(e.target.value))}
                className="w-full accent-[var(--accent-ai)] cursor-pointer"
              />
            </label>

            <label className="space-y-2 block">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[var(--text-muted)]">3D Orbit Speed</span>
                <span className="text-[var(--accent-primary)]">{orbitSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={3.0}
                step={0.2}
                value={orbitSpeed}
                onChange={(e) => onOrbitSpeedChange(Number(e.target.value))}
                className="w-full accent-[var(--accent-primary)] cursor-pointer"
              />
            </label>

            <label className="space-y-2 block">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-[var(--text-muted)]">Grid Pulse Speed</span>
                <span className="text-[var(--accent-mobile)]">{gridSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={3.0}
                step={0.2}
                value={gridSpeed}
                onChange={(e) => onGridSpeedChange(Number(e.target.value))}
                className="w-full accent-[var(--accent-mobile)] cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}
