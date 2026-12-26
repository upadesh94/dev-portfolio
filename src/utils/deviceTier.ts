export interface DeviceTier {
  isMobile: boolean;
  isLowEnd: boolean;
  shaderPixelDensity: number;
  maxDpr: number;
  particleCount: number;
  antialias3D: boolean;
  enableGrain: boolean;
  enableGlassRefraction: boolean;
}

let cachedTier: DeviceTier | null = null;

/**
 * Computes hardware capability tier once so WebGL, canvas, and filter pipelines
 * run smoothly on low-end mobile phones while keeping full fidelity on desktop.
 */
export function getDeviceTier(): DeviceTier {
  if (cachedTier) return cachedTier;
  if (typeof window === 'undefined') {
    return {
      isMobile: false,
      isLowEnd: false,
      shaderPixelDensity: 1.0,
      maxDpr: 2,
      particleCount: 160,
      antialias3D: true,
      enableGrain: true,
      enableGlassRefraction: true,
    };
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const smallViewport = window.innerWidth < 768;
  const isMobile = coarsePointer || smallViewport;

  const cores = nav.hardwareConcurrency ?? 8;
  const memory = nav.deviceMemory ?? 8;
  const saveData = Boolean(nav.connection?.saveData);
  const slowNet =
    nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g';

  const isLowEnd = saveData || slowNet || cores <= 4 || memory <= 4;

  cachedTier = {
    isMobile,
    isLowEnd,
    shaderPixelDensity: isLowEnd ? 0.6 : isMobile ? 0.72 : 1.05,
    maxDpr: isLowEnd ? 1 : isMobile ? 1.25 : 1.5,
    particleCount: isLowEnd ? 56 : isMobile ? 84 : 160,
    antialias3D: !isLowEnd && !isMobile,
    enableGrain: !isLowEnd && !isMobile,
    enableGlassRefraction: !isMobile && !isLowEnd,
  };

  return cachedTier;
}
