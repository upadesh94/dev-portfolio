import { motion, useScroll, useVelocity, useTransform, useSpring } from 'motion/react';
import { MARQUEE_ROW_ONE, MARQUEE_ROW_TWO } from '../data/portfolioData';

export function TechMarquee() {
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 40, stiffness: 250 });
  const skewX = useTransform(smoothVelocity, [-1800, 0, 1800], [-3, 0, 3]);

  return (
    <section
      data-assemble="marquee"
      aria-label="Technology Index"
      className="relative py-8 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] overflow-hidden marquee-group"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[var(--bg-page)] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[var(--bg-page)] to-transparent z-10" />

      <motion.div style={{ skewX }} className="space-y-3">
        <div className="flex w-max animate-marquee-left">
          {[...MARQUEE_ROW_ONE, ...MARQUEE_ROW_ONE].map((item, idx) => (
            <span
              key={`r1-${idx}-${item}`}
              className="mx-4 text-xs font-mono text-[var(--text-primary)] whitespace-nowrap flex items-center gap-2.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
              {item}
            </span>
          ))}
        </div>

        <div className="flex w-max animate-marquee-right">
          {[...MARQUEE_ROW_TWO, ...MARQUEE_ROW_TWO].map((item, idx) => (
            <span
              key={`r2-${idx}-${item}`}
              className="mx-4 text-xs font-mono text-[var(--text-muted)] whitespace-nowrap flex items-center gap-2.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-mobile)]" />
              {item}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
