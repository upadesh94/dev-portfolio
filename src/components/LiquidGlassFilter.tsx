import { useMemo } from 'react';
import { getDeviceTier } from '../utils/deviceTier';

/**
 * Hidden SVG displacement filter providing subtle optical edge refraction
 * for Liquid Glass UI pills on desktop GPUs (skipped on mobile/low-end devices).
 */
export function LiquidGlassFilter() {
  const tier = useMemo(() => getDeviceTier(), []);
  if (!tier.enableGlassRefraction) return null;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed w-0 h-0 overflow-hidden"
    >
      <defs>
        <filter id="liquid-glass-refraction" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.012"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="1.5" result="smoothNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothNoise"
            scale="10"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
