import { useEffect } from 'react';

/**
 * Restrained pointer illumination using CSS custom properties (--mouse-x, --mouse-y)
 * without lagging custom cursor dots or pointer-obscuring overlays (Anti-Vibe-Code Spec 1.4).
 */
export function MouseEffects() {
  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const handleMove = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  return null;
}
