import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/**
 * Responsive Mouse Effects (Spec Section 2.7):
 * 1. Viewport-wide radial pointer spotlight illuminating the canvas & 1px grid.
 * 2. Snappy rAF ring follower (lerp: 0.42 so it never lags behind the pointer).
 * 3. Offset contextual label pill ("VIEW CASE", "INSPECT", "DRAG") placed beside
 *    the pointer so clickable targets are never obscured.
 */
export function MouseEffects() {
  const { isDark } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const ringRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);

  const targetPos = useRef({ x: -400, y: -400 });
  const ringPos = useRef({ x: -400, y: -400 });
  const auraPos = useRef({ x: -400, y: -400 });
  const cursorLabelRef = useRef<string | null>(null);
  const isInteractiveRef = useRef(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    let rafId = 0;

    const tick = () => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      // Snappy ring tracking (0.42) + silky spotlight aura (0.16)
      const dxR = targetPos.current.x - ringPos.current.x;
      const dyR = targetPos.current.y - ringPos.current.y;
      const dxA = targetPos.current.x - auraPos.current.x;
      const dyA = targetPos.current.y - auraPos.current.y;

      const settled =
        Math.abs(dxR) < 0.15 &&
        Math.abs(dyR) < 0.15 &&
        Math.abs(dxA) < 0.15 &&
        Math.abs(dyA) < 0.15;

      if (settled) {
        ringPos.current.x = targetPos.current.x;
        ringPos.current.y = targetPos.current.y;
        auraPos.current.x = targetPos.current.x;
        auraPos.current.y = targetPos.current.y;
      } else {
        ringPos.current.x += dxR * 0.42;
        ringPos.current.y += dyR * 0.42;
        auraPos.current.x += dxA * 0.16;
        auraPos.current.y += dyA * 0.16;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (pillRef.current) {
        pillRef.current.style.transform = `translate3d(${ringPos.current.x + 18}px, ${ringPos.current.y + 18}px, 0)`;
      }
      if (auraRef.current) {
        auraRef.current.style.transform = `translate3d(${auraPos.current.x}px, ${auraPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      // Stop scheduling rAF while pointer is idle and followers have settled
      rafId = settled ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
      if (rafId === 0 && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleMove = (e: PointerEvent) => {
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      wake();

      const target = e.target as HTMLElement | null;
      const customCursorEl = target?.closest('[data-cursor]') as HTMLElement | null;
      const nextLabel = customCursorEl ? customCursorEl.getAttribute('data-cursor') : null;
      const nextInteractive = customCursorEl
        ? true
        : Boolean(target?.closest('a, button, input, [role="button"], [role="slider"]'));

      if (nextLabel !== cursorLabelRef.current) {
        cursorLabelRef.current = nextLabel;
        setCursorLabel(nextLabel);
      }
      if (nextInteractive !== isInteractiveRef.current) {
        isInteractiveRef.current = nextInteractive;
        setIsInteractive(nextInteractive);
      }
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);
    const handleLeave = () => {
      targetPos.current.x = -400;
      targetPos.current.y = -400;
      wake();
      if (cursorLabelRef.current !== null) {
        cursorLabelRef.current = null;
        setCursorLabel(null);
      }
      if (isInteractiveRef.current) {
        isInteractiveRef.current = false;
        setIsInteractive(false);
      }
    };

    const handleVisibility = () => {
      if (document.hidden && rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div className="custom-cursor-layer pointer-events-none fixed inset-0 z-[75] overflow-hidden transition-opacity duration-300">
      {/* Ambient Radial Spotlight Illuminating Canvas & 1px Grid */}
      <div
        ref={auraRef}
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(59,130,246,0.14) 0%, rgba(56,189,248,0.06) 38%, transparent 70%)'
            : 'radial-gradient(circle, rgba(37,99,235,0.10) 0%, rgba(2,132,199,0.04) 40%, transparent 70%)',
        }}
        className="fixed top-0 left-0 w-[360px] h-[360px] rounded-full will-change-transform"
      />

      {/* Crisp Non-Obscuring Pointer Ring */}
      <div ref={ringRef} className="fixed top-0 left-0 will-change-transform">
        <motion.div
          animate={{
            scale: isPressed ? 0.72 : isInteractive ? 1.65 : 1,
            borderColor: isInteractive
              ? 'var(--accent-primary)'
              : isDark
                ? 'rgba(241, 245, 249, 0.45)'
                : 'rgba(15, 23, 42, 0.35)',
          }}
          transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
          className="w-4 h-4 rounded-full border-[1.5px]"
        />
      </div>

      {/* Offset Contextual Label Pill (Never obscures pointer target) */}
      <div ref={pillRef} className="fixed top-0 left-0 will-change-transform">
        <AnimatePresence>
          {cursorLabel && (
            <motion.div
              key={cursorLabel}
              initial={{ opacity: 0, scale: 0.88, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 4 }}
              transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
              className="px-2.5 py-1 rounded-full bg-[var(--text-primary)] text-[var(--bg-page)] border border-[var(--border-hairline)] shadow-md text-[10px] font-mono font-semibold tracking-wider flex items-center gap-1 whitespace-nowrap"
            >
              <span>{cursorLabel}</span>
              <ArrowUpRight className="w-3 h-3 text-[var(--accent-primary)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
