import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { TIMELINE_ITEMS } from '../data/portfolioData';
import { AnimatedGridBackground } from './AnimatedGridBackground';
import { ScrambleText } from './ScrambleText';
import { useTheme } from '../context/ThemeContext';

export function ExperienceTimeline({ gridSpeed = 1 }: { gridSpeed?: number }) {
  const { isDark } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 75%', 'end 75%'],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section
      id="experience"
      className="relative py-24 sm:py-28 px-4 sm:px-6 overflow-x-clip border-b border-[var(--border-hairline)]"
    >
      <AnimatedGridBackground pulseSpeed={gridSpeed} />

      <div
        ref={containerRef}
        className="relative z-10 mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
      >
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-primary)] mb-3">
              <ScrambleText text="04 // TIMELINE" />
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4">
              Experience &amp; Milestones
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-prose leading-[1.6]">
              Academic coursework at MIT CSN, sponsored institutional automation, hackathon
              prototypes, and hardware experimentation.
            </p>
          </div>

          <div className="hairline-card rounded-2xl p-5 space-y-3 hidden lg:block">
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
              <span>Scroll Progress</span>
              <span className="text-[var(--accent-primary)]">Synced</span>
            </div>
            <svg viewBox="0 0 240 100" className="w-full h-20 overflow-visible" fill="none">
              <path
                d="M12 18 C 80 18, 60 52, 120 52 C 180 52, 160 86, 228 86"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <motion.path
                d="M12 18 C 80 18, 60 52, 120 52 C 180 52, 160 86, 228 86"
                stroke="url(#timeline-palette-grad)"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ pathLength: scrollYProgress }}
              />
              <defs>
                <linearGradient id="timeline-palette-grad" x1="0" y1="0" x2="240" y2="100">
                  <stop offset="0%" stopColor="var(--accent-ai)" />
                  <stop offset="50%" stopColor="var(--accent-primary)" />
                  <stop offset="100%" stopColor="var(--status-success)" />
                </linearGradient>
              </defs>
              <circle cx="12" cy="18" r="4" fill="var(--accent-ai)" />
              <circle cx="120" cy="52" r="4" fill="var(--accent-primary)" />
              <circle cx="228" cy="86" r="4" fill="var(--status-success)" />
            </svg>
          </div>
        </div>

        <div className="lg:col-span-8 relative pl-7 sm:pl-10">
          <div className="absolute left-2.5 sm:left-3.5 top-2 bottom-2 w-[1px] bg-[var(--border-hairline)]" />

          <motion.div
            style={{ height: lineHeight }}
            className="absolute left-2.5 sm:left-3.5 top-2 w-[2px] bg-gradient-to-b from-[var(--accent-ai)] via-[var(--accent-primary)] to-[var(--status-success)] origin-top"
          />

          <div className="divide-y divide-[var(--border-hairline)]">
            {TIMELINE_ITEMS.map((item, idx) => {
              const itemColor = isDark ? item.accent : item.lightAccent;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                  className="relative py-8 first:pt-2 last:pb-2"
                >
                  <span
                    className="absolute -left-[25px] sm:-left-[33px] top-10 first:top-4 h-3 w-3 rounded-full ring-4 ring-[var(--bg-page)]"
                    style={{ backgroundColor: itemColor }}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-xs">
                    <span
                      className="px-2 py-0.5 rounded-md border"
                      style={{
                        color: itemColor,
                        borderColor: `${itemColor}44`,
                        backgroundColor: `${itemColor}14`,
                      }}
                    >
                      {item.type}
                    </span>
                    <span className="text-[var(--text-muted)]">{item.period}</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)] mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs font-mono text-[var(--text-muted)] mb-3">
                    {item.organization}
                  </p>
                  <p className="text-sm text-[var(--text-secondary)] max-w-prose leading-[1.6] mb-4">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[11px] font-mono text-[var(--text-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
