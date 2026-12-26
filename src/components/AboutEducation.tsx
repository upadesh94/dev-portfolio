import { useRef, useState } from 'react';
import { motion, AnimatePresence, MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { PROFILE } from '../data/portfolioData';
import { AnimatedCounter } from './AnimatedCounter';
import { ScrambleText } from './ScrambleText';

function ScrubWord({
  word,
  progress,
  range,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const prefersReducedMotion = useReducedMotion();
  const opacity = useTransform(progress, range, [0.25, 1]);
  return (
    <motion.span
      style={prefersReducedMotion ? undefined : { opacity }}
      className="inline-block mr-[0.28em]"
    >
      {word}
    </motion.span>
  );
}

export function AboutEducation() {
  const bioRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [photoMode, setPhotoMode] = useState<'portrait' | 'hackathon'>('portrait');
  const { scrollYProgress } = useScroll({
    target: bioRef,
    offset: ['start 85%', 'end 50%'],
  });

  const shortWords = PROFILE.shortBio.split(' ');

  return (
    <section
      id="about"
      className="relative py-24 sm:py-28 px-4 sm:px-6 border-b border-[var(--border-hairline)]"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12"
        >
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-primary)] mb-3">
            <ScrambleText text="06 // BACKGROUND & ACADEMICS" />
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
            Engineering Profile &amp; Education
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start gap-4">
            <div
              className="relative w-full max-w-[300px] aspect-[3/4] select-none"
              style={{
                WebkitMaskImage:
                  'radial-gradient(ellipse 75% 86% at 50% 45%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.5) 76%, rgba(0,0,0,0) 98%)',
                maskImage:
                  'radial-gradient(ellipse 75% 86% at 50% 45%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.5) 76%, rgba(0,0,0,0) 98%)',
              }}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={photoMode}
                  src={photoMode === 'portrait' ? PROFILE.portraitImage : PROFILE.avatarImage}
                  alt={PROFILE.name}
                  loading="lazy"
                  decoding="async"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.28 }}
                  className={`w-full h-full object-cover ${
                    photoMode === 'portrait' ? 'object-[50%_20%]' : 'object-top'
                  }`}
                />
              </AnimatePresence>
            </div>

            <div
              role="group"
              aria-label="Profile photo mode"
              className="inline-flex p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[11px] font-mono"
            >
              <button
                type="button"
                aria-pressed={photoMode === 'portrait'}
                onClick={() => setPhotoMode('portrait')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  photoMode === 'portrait'
                    ? 'bg-[#2563EB] text-white font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Portrait
              </button>
              <button
                type="button"
                aria-pressed={photoMode === 'hackathon'}
                onClick={() => setPhotoMode('hackathon')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  photoMode === 'hackathon'
                    ? 'bg-[#2563EB] text-white font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Hackathon
              </button>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {PROFILE.name}
              </h3>
              <p className="text-xs font-mono text-[var(--text-muted)]">{PROFILE.location}</p>
            </div>
          </div>

          <div ref={bioRef} className="lg:col-span-8 space-y-10">
            <div className="space-y-4">
              <p className="text-[var(--text-primary)] text-lg sm:text-xl leading-[1.6] font-medium max-w-prose">
                {shortWords.map((word, idx) => {
                  const start = idx / shortWords.length;
                  const end = Math.min(1, start + 1.5 / shortWords.length);
                  return (
                    <ScrubWord
                      key={`${idx}-${word}`}
                      word={word}
                      progress={scrollYProgress}
                      range={[start, end]}
                    />
                  );
                })}
              </p>

              <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-prose leading-[1.6]">
                {PROFILE.extendedBio}
              </p>
            </div>

            <div className="pt-8 border-t border-[var(--border-hairline)] space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-[var(--accent-ai)] mb-1">Education</p>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {PROFILE.education.institution}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)]">{PROFILE.education.branch}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-3xl font-bold text-[var(--status-success)]">
                    <AnimatedCounter value={Number(PROFILE.education.cgpa)} decimals={2} />
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">CGPA / 10.0</p>
                </div>
              </div>

              <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <motion.div
                  initial={prefersReducedMotion ? false : { width: 0 }}
                  whileInView={{ width: `${Math.min(100, Number(PROFILE.education.cgpa) * 10)}%` }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 1.0, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--status-success)]"
                />
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-sm border-t border-[var(--border-hairline)]">
                <div>
                  <dt className="font-mono text-[11px] text-[var(--text-muted)]">Status</dt>
                  <dd className="text-[var(--text-primary)] font-medium mt-0.5">
                    {PROFILE.education.status}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-[var(--text-muted)]">Timeline</dt>
                  <dd className="text-[var(--text-primary)] font-mono mt-0.5">
                    {PROFILE.education.dates}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-[var(--text-muted)]">Batch</dt>
                  <dd className="text-[var(--text-primary)] font-mono mt-0.5">
                    {PROFILE.education.batch}
                  </dd>
                </div>
              </dl>

              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Career Objective &amp; Target Roles
                </p>
                <p className="text-sm text-[var(--text-secondary)] max-w-prose leading-[1.6]">
                  {PROFILE.careerObjective}
                </p>
                <div className="space-y-2.5 pt-1">
                  <div>
                    <p className="font-mono text-[11px] text-[var(--accent-primary)] mb-1.5 font-medium">
                      Primary Focus
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PROFILE.primaryRoles.map((role) => (
                        <span
                          key={role}
                          className="px-2.5 py-1 rounded-lg border border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 text-xs font-medium text-[var(--text-primary)]"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-[var(--text-muted)] mb-1.5">
                      Secondary Interests
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {PROFILE.secondaryRoles.map((role) => (
                        <span
                          key={role}
                          className="px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs text-[var(--text-secondary)]"
                        >
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
