import { Component, MouseEvent, ReactNode, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView, useScroll, useTransform } from 'motion/react';
import { ArrowDown, ArrowUpRight, FileText, Palette } from 'lucide-react';
import { CERTIFICATES, PROFILE, PROJECTS } from '../data/portfolioData';
import { AnimatedCounter } from './AnimatedCounter';
import { Magnetic } from './Magnetic';
import { ScrambleText } from './ScrambleText';
import { useTheme } from '../context/ThemeContext';
import { getDeviceTier } from '../utils/deviceTier';
import { usePageVisible } from '../utils/usePageVisible';

const HeroShaderBackground = lazy(() =>
  import('./HeroShaderBackground').then((m) => ({ default: m.HeroShaderBackground }))
);

const PRIMARY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

class CanvasErrorBoundary extends Component<
  { children: ReactNode; isDark: boolean },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          className={`absolute inset-0 ${
            this.props.isDark ? 'bg-[#0B0D12]' : 'bg-[#F7F8FA]'
          }`}
        />
      );
    }
    return this.props.children;
  }
}

const ROTATING_DOMAINS = [
  'AI & RAG Pipelines',
  'Full-Stack React & TypeScript',
  'Mobile & Expo Applications',
  'ESP32 & IoT Automation',
];

const SHADER_THEMES = [
  {
    id: 'cobalt',
    label: 'Cobalt & Slate',
    dark: { color1: '#172A4D', color2: '#13161F', color3: '#0B0D12' },
    light: { color1: '#D8E6FB', color2: '#EEF1F6', color3: '#F7F8FA' },
  },
  {
    id: 'teal',
    label: 'Nordic Teal',
    dark: { color1: '#122E32', color2: '#13161F', color3: '#0B0D12' },
    light: { color1: '#D2F0EC', color2: '#EEF1F6', color3: '#F7F8FA' },
  },
] as const;

function SignatureStrokeSVG() {
  return (
    <svg
      width="36"
      height="18"
      viewBox="0 0 44 22"
      fill="none"
      aria-hidden="true"
      className="text-[var(--accent-primary)] shrink-0"
    >
      <motion.path
        d="M3 4V14C3 17.5 5.5 19.5 9 19.5C12.5 19.5 15 17.5 15 14V4M24 4H34V14.5C34 17.5 31.5 19.5 28 19.5C25 19.5 23 18 22 15.5M38 18L42 4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.0, ease: PRIMARY_EASE }}
      />
    </svg>
  );
}

function RotatingDomainText({
  isAssembling,
  active,
}: {
  isAssembling: boolean;
  active: boolean;
}) {
  const [domainIndex, setDomainIndex] = useState(0);

  useEffect(() => {
    if (!active) return;
    const interval = window.setInterval(() => {
      setDomainIndex((prev) => (prev + 1) % ROTATING_DOMAINS.length);
    }, 2800);
    return () => window.clearInterval(interval);
  }, [active]);

  return (
    <motion.div
      data-assemble="hero-focus"
      initial={isAssembling ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.28, ease: PRIMARY_EASE }}
      aria-live="off"
      className="pt-1 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[var(--text-muted)] min-h-[1.75rem]"
    >
      <span className="font-mono uppercase tracking-wider text-[11px]">Focus /</span>
      <AnimatePresence mode="wait">
        <motion.span
          key={ROTATING_DOMAINS[domainIndex]}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: PRIMARY_EASE }}
          className="font-mono text-[var(--accent-ai)]"
        >
          {ROTATING_DOMAINS[domainIndex]}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
}

function DirectionalPrimaryCta() {
  const rippleRef = useRef<HTMLSpanElement | null>(null);

  const handleDirectionalEnter = (e: MouseEvent<HTMLAnchorElement>) => {
    const el = rippleRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.left = `${x}%`;
    el.style.top = `${y}%`;
    el.style.transform = 'translate(-50%, -50%) scale(2.5)';
  };

  const handleDirectionalLeave = () => {
    if (rippleRef.current) {
      rippleRef.current.style.transform = 'translate(-50%, -50%) scale(0)';
    }
  };

  return (
    <a
      data-assemble="cta-primary"
      href="#projects"
      onMouseEnter={handleDirectionalEnter}
      onMouseLeave={handleDirectionalLeave}
      className="relative overflow-hidden ui-btn-primary px-5 py-3 text-sm"
    >
      <span
        ref={rippleRef}
        style={{
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%) scale(0)',
        }}
        className="pointer-events-none absolute w-24 h-24 rounded-full bg-white/20 transition-transform duration-400 ease-out"
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        Selected Work
        <ArrowDown className="w-4 h-4" />
      </span>
    </a>
  );
}

export function HeroScene({
  shaderSpeed = 0.25,
  isAssembling = false,
}: {
  shaderSpeed?: number;
  isAssembling?: boolean;
}) {
  const { isDark } = useTheme();
  const pageVisible = usePageVisible();
  const tier = useMemo(() => getDeviceTier(), []);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroInView = useInView(heroRef, { margin: '120px' });
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const portraitParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  const [themeIndex, setThemeIndex] = useState(0);
  const [mountShader, setMountShader] = useState(false);

  // Defer WebGL shader chunk load until after first paint so Hero text & portrait paint immediately
  useEffect(() => {
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setMountShader(true);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if ((tier.isMobile || tier.isLowEnd) && win.requestIdleCallback) {
      const idleId = win.requestIdleCallback(activate, { timeout: 1200 });
      return () => {
        cancelled = true;
        win.cancelIdleCallback?.(idleId);
      };
    }

    const timer = window.setTimeout(activate, tier.isMobile || tier.isLowEnd ? 180 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [tier.isLowEnd, tier.isMobile]);

  const currentTheme = SHADER_THEMES[themeIndex];
  const activeColors = isDark ? currentTheme.dark : currentTheme.light;

  return (
    <section
      ref={heroRef}
      id="home"
      className="relative min-h-screen flex items-center pt-28 pb-20 px-4 sm:px-6 overflow-hidden border-b border-[var(--border-hairline)]"
    >
      <div
        data-assemble="shader-bg"
        className="absolute inset-0 -z-10"
        style={{
          background: `radial-gradient(ellipse 85% 75% at 72% 38%, ${activeColors.color1} 0%, ${activeColors.color2} 52%, ${activeColors.color3} 100%)`,
        }}
      >
        {mountShader && (
          <CanvasErrorBoundary isDark={isDark}>
            <Suspense fallback={null}>
              <HeroShaderBackground
                pixelDensity={tier.shaderPixelDensity}
                animate={heroInView && pageVisible}
                shaderSpeed={shaderSpeed}
                isMobile={tier.isMobile}
                enableGrain={tier.enableGrain}
                isDark={isDark}
                colors={activeColors}
              />
            </Suspense>
          </CanvasErrorBoundary>
        )}
        <div
          className={`absolute inset-0 transition-colors duration-300 ${
            isDark
              ? 'bg-gradient-to-b from-[#0B0D12]/55 via-[#0B0D12]/45 to-[#0B0D12]'
              : 'bg-gradient-to-b from-[#F7F8FA]/55 via-[#F7F8FA]/45 to-[#F7F8FA]'
          }`}
        />
      </div>

      <div className="mx-auto max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        <div className="lg:col-span-6 space-y-6 relative z-10">
          <div className="flex flex-wrap items-center gap-3">
            <motion.div
              data-assemble="hero-eyebrow"
              initial={isAssembling ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: PRIMARY_EASE }}
              className="inline-flex items-center gap-2.5 text-xs font-mono text-[var(--text-muted)]"
            >
              <SignatureStrokeSVG />
              <ScrambleText text="00 // MIT CHHATRAPATI SAMBHAJI NAGAR" />
            </motion.div>

            <button
              data-assemble="hero-palette"
              type="button"
              onClick={() => setThemeIndex((prev) => (prev + 1) % SHADER_THEMES.length)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/70 text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              title="Toggle surface shader palette"
            >
              <Palette className="w-3 h-3 text-[var(--accent-primary)]" />
              {currentTheme.label}
            </button>
          </div>

          <div className="space-y-2">
            <div className="space-y-0.5">
              <div className="overflow-hidden">
                <motion.h1
                  data-assemble="hero-h1"
                  initial={isAssembling ? false : { y: '100%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.55, delay: 0.06, ease: PRIMARY_EASE }}
                  className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[var(--text-primary)] leading-[1.03] inline-block"
                >
                  Upadesh
                </motion.h1>
              </div>
              <div className="overflow-hidden">
                <motion.p
                  data-assemble="hero-h2"
                  initial={isAssembling ? false : { y: '100%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.55, delay: 0.14, ease: PRIMARY_EASE }}
                  className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[var(--text-primary)] leading-[1.03] inline-block"
                >
                  Janjal<span className="text-[var(--accent-primary)]">.</span>
                </motion.p>
              </div>
            </div>

            {/* Persistent primary role subtitle (remains readable while focus domains rotate) */}
            <motion.div
              initial={isAssembling ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.22, ease: PRIMARY_EASE }}
              className="pt-2 space-y-0.5"
            >
              <p className="font-display text-lg sm:text-xl font-semibold text-[var(--text-primary)] tracking-[-0.015em] leading-[1.3]">
                AI &amp; Data Science Engineering Student
              </p>
              <p className="text-sm sm:text-base font-medium text-[var(--accent-primary)] leading-[1.4]">
                Focused on AI/ML &amp; Full-Stack Development
              </p>
            </motion.div>

            {/* Supporting rotating technical domains (isolated so ticks never reconcile WebGL) */}
            <RotatingDomainText
              isAssembling={isAssembling}
              active={heroInView && pageVisible}
            />
          </div>

          <motion.p
            data-assemble="hero-desc"
            initial={isAssembling ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.36, ease: PRIMARY_EASE }}
            className="text-[var(--text-secondary)] text-base max-w-[58ch] leading-[1.6]"
          >
            {PROFILE.heroHook}
          </motion.p>

          <motion.div
            data-assemble="hero-ctas"
            initial={isAssembling ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.44, ease: PRIMARY_EASE }}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <Magnetic>
              <DirectionalPrimaryCta />
            </Magnetic>

            <Magnetic>
              <a
                data-assemble="cta-secondary"
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl liquid-glass-pill text-[var(--text-primary)] font-semibold text-sm hover:border-[var(--accent-primary)] transition-colors"
              >
                <FileText className="w-4 h-4 text-[var(--accent-primary)]" />
                Resume
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
              </a>
            </Magnetic>

            <Magnetic>
              <a
                data-assemble="cta-ghost"
                href="#abilities"
                className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                Explore Abilities
              </a>
            </Magnetic>

            <Magnetic>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1 px-2.5 py-3 text-sm font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                GitHub
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]" />
              </a>
            </Magnetic>
          </motion.div>

          <motion.div
            data-assemble="hero-stats"
            initial={isAssembling ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.52, ease: PRIMARY_EASE }}
            className="grid grid-cols-3 gap-6 pt-6 border-t border-[var(--border-hairline)] max-w-md"
          >
            <div>
              <p className="font-display text-2xl font-bold text-[var(--text-primary)]">
                <AnimatedCounter value={PROJECTS.length} />
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">Listed Projects</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[var(--status-success)]">
                <AnimatedCounter value={Number(PROFILE.education.cgpa)} decimals={2} />
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">CGPA (Sem 7)</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[var(--accent-ai)]">
                <AnimatedCounter value={CERTIFICATES.length} />
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)]">Certificates</p>
            </div>
          </motion.div>
        </div>

        {/* Right: Large, Boxless Portrait with Head-and-Shoulders Safe Framing */}
        <motion.div
          initial={isAssembling ? false : { clipPath: 'inset(8% 8% 8% 8%)', opacity: 0 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.12, ease: PRIMARY_EASE }}
          style={{ y: portraitParallaxY }}
          className="lg:col-span-6 relative flex items-center justify-center min-h-[420px] sm:min-h-[540px] lg:min-h-[600px]"
        >
          <div
            data-assemble="hero-portrait"
            className="relative w-full max-w-[440px] lg:max-w-[500px] aspect-[3/4] max-h-[620px] select-none"
            style={{
              WebkitMaskImage:
                'radial-gradient(ellipse 68% 82% at 50% 44%, rgba(0,0,0,1) 46%, rgba(0,0,0,0.6) 70%, rgba(0,0,0,0) 96%)',
              maskImage:
                'radial-gradient(ellipse 68% 82% at 50% 44%, rgba(0,0,0,1) 46%, rgba(0,0,0,0.6) 70%, rgba(0,0,0,0) 96%)',
            }}
          >
            <img
              src={PROFILE.portraitImage}
              alt="Portrait of Upadesh Gajanan Janjal, final-year AI & Data Science engineering student"
              width={960}
              height={1419}
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover object-top scale-[1.02]"
            />
            <div
              className={`pointer-events-none absolute inset-0 ${
                isDark
                  ? 'bg-gradient-to-t from-[#0B0D12] via-transparent to-transparent'
                  : 'bg-gradient-to-t from-[#F7F8FA] via-transparent to-transparent'
              }`}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
