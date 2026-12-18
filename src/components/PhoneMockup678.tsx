import { useState } from 'react';

interface PhoneMockup678Props {
  src: string;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  priority?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<PhoneMockup678Props['size']>, string> = {
  sm: 'h-full aspect-[9/20] rounded-[18px] p-[3px]',
  md: 'w-[216px] sm:w-[240px] aspect-[9/20] rounded-[34px] p-[5px]',
  lg: 'w-[228px] sm:w-[260px] aspect-[9/20] rounded-[36px] p-[6px]',
};

const SCREEN_RADIUS: Record<NonNullable<PhoneMockup678Props['size']>, string> = {
  sm: 'rounded-[15px]',
  md: 'rounded-[29px]',
  lg: 'rounded-[30px]',
};

/**
 * Exact 9:20 aspect-ratio (1260x2800) 6.78-inch flagship smartphone chassis
 * so full-height mobile screenshots display edge-to-edge without cropping.
 */
export function PhoneMockup678({
  src,
  alt,
  size = 'lg',
  priority = false,
  className = '',
}: PhoneMockup678Props) {
  const isDetailed = size !== 'sm';
  const [loaded, setLoaded] = useState(false);

  return (
    <div className={`relative inline-flex flex-col items-center ${className}`}>
      <div
        className={`relative bg-[#18181B] dark:bg-[#222228] ring-1 ring-black/20 dark:ring-white/20 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.45)] ${SIZE_CLASSES[size]}`}
      >
        {/* Hardware side buttons for md/lg chassis */}
        {isDetailed && (
          <>
            <span className="pointer-events-none absolute -right-[3px] top-24 w-[3px] h-12 rounded-r-full bg-slate-500/80" />
            <span className="pointer-events-none absolute -left-[3px] top-20 w-[3px] h-9 rounded-l-full bg-slate-500/80" />
            <span className="pointer-events-none absolute -left-[3px] top-32 w-[3px] h-9 rounded-l-full bg-slate-500/80" />
          </>
        )}

        {/* Inner black bezel & full 9:20 AMOLED display */}
        <div
          className={`relative w-full h-full bg-[#0F131A] overflow-hidden ring-1 ring-black ${SCREEN_RADIUS[size]}`}
        >
          {!loaded && (
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-800/40 via-slate-900/20 to-slate-800/40 animate-pulse" />
          )}
          <img
            src={src}
            alt={alt}
            width={540}
            height={1200}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className={`w-full h-full object-contain bg-black transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Subtle curved glass specular reflection */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.08]" />
        </div>
      </div>
    </div>
  );
}
