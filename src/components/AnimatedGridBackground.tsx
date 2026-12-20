import { motion } from 'motion/react';

interface AnimatedGridBackgroundProps {
  pulseSpeed?: number;
}

/**
 * Spec Section 2.10 Background Animations:
 * Radial edge-masked 1px architectural grid, slow 20s sinusoidal ambient mesh layers,
 * and restrained hairline light pulses.
 */
export function AnimatedGridBackground({ pulseSpeed = 1 }: AnimatedGridBackgroundProps) {
  const horizDuration = 8 / Math.max(0.25, pulseSpeed);
  const vertDuration = 9.5 / Math.max(0.25, pulseSpeed);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Smooth radial-gradient ambient orbs (zero expensive CSS blur filter on mobile GPUs) */}
      <div
        className="animate-aurora absolute -top-28 -left-28 w-[420px] h-[420px] rounded-full opacity-[0.12] dark:opacity-[0.16] will-change-transform"
        style={{
          background: 'radial-gradient(circle, var(--accent-ai) 0%, transparent 68%)',
        }}
      />
      <div
        style={{
          animationDelay: '-10s',
          background: 'radial-gradient(circle, var(--accent-primary) 0%, transparent 68%)',
        }}
        className="animate-aurora absolute -bottom-28 -right-28 w-[420px] h-[420px] rounded-full opacity-[0.12] dark:opacity-[0.16] will-change-transform"
      />

      <div className="absolute inset-0 bg-grid-pattern opacity-100" />

      {[24, 72].map((topPercent, idx) => (
        <motion.div
          key={`h-${topPercent}`}
          initial={{ x: '-20%' }}
          animate={{ x: '120%' }}
          transition={{
            duration: horizDuration + idx * 1.5,
            repeat: Infinity,
            ease: 'linear',
            delay: idx * 2,
          }}
          style={{ top: `${topPercent}%` }}
          className="absolute left-0 w-48 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-ai)]/55 to-transparent"
        />
      ))}

      {[28, 76].map((leftPercent, idx) => (
        <motion.div
          key={`v-${leftPercent}`}
          initial={{ y: '-20%' }}
          animate={{ y: '120%' }}
          transition={{
            duration: vertDuration + idx * 1.5,
            repeat: Infinity,
            ease: 'linear',
            delay: idx * 2.2,
          }}
          style={{ left: `${leftPercent}%` }}
          className="absolute top-0 h-44 w-[1px] bg-gradient-to-b from-transparent via-[var(--accent-primary)]/45 to-transparent"
        />
      ))}
    </div>
  );
}
