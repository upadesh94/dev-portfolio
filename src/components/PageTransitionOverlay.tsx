import { motion, AnimatePresence } from 'motion/react';

interface PageTransitionOverlayProps {
  transitionLabel: string | null;
}

/**
 * Non-blocking section navigation indicator.
 * Briefly surfaces the destination section pill without covering the viewport
 * or interrupting access to page content.
 */
export function PageTransitionOverlay({ transitionLabel }: PageTransitionOverlayProps) {
  return (
    <AnimatePresence>
      {transitionLabel && (
        <motion.div
          key={transitionLabel}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.96 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-[90] px-4 py-1.5 rounded-full liquid-glass-pill flex items-center gap-2 shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]" />
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Section
          </span>
          <span className="font-display text-xs font-semibold text-[var(--text-primary)]">
            {transitionLabel}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
