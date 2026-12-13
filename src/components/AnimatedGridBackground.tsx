import { motion } from 'motion/react';

interface AnimatedGridBackgroundProps {
  pulseSpeed?: number;
}

export function AnimatedGridBackground({ pulseSpeed = 1 }: AnimatedGridBackgroundProps) {
  const horizDuration = 8 / Math.max(0.25, pulseSpeed);
  const vertDuration = 9.5 / Math.max(0.25, pulseSpeed);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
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
