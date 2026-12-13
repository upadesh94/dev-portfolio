import { motion, AnimatePresence } from 'motion/react';

interface PageTransitionOverlayProps {
  transitionLabel: string | null;
}

export function PageTransitionOverlay({ transitionLabel }: PageTransitionOverlayProps) {
  return (
    <AnimatePresence>
      {transitionLabel && (
        <motion.div
          key={transitionLabel}
          initial={{ y: '100%' }}
          animate={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-0 z-[90] bg-[var(--bg-page)] flex flex-col items-center justify-center gap-2 text-[var(--text-primary)] border-y border-[var(--border-hairline)]"
        >
          <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-[var(--accent-primary)]">
            Section
          </span>
          <span className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em]">
            {transitionLabel}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
