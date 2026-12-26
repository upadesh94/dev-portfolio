import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { MouseEffects } from './components/MouseEffects';
import { PageTransitionOverlay } from './components/PageTransitionOverlay';
import { SiteAssemblyIntro } from './components/SiteAssemblyIntro';
import { HeroScene } from './components/HeroScene';
import { TechMarquee } from './components/TechMarquee';
import { ShowcaseSlider } from './components/ShowcaseSlider';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { CertificationsSection } from './components/CertificationsSection';
import { AboutEducation } from './components/AboutEducation';
import { ContactFooter } from './components/ContactFooter';

export default function App() {
  const [transitionLabel, setTransitionLabel] = useState<string | null>(null);
  const [isAssembling, setIsAssembling] = useState(() => {
    if (typeof window === 'undefined') return false;
    const shouldRun = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (shouldRun) document.documentElement.classList.add('site-assembling');
    return shouldRun;
  });
  const lenisRef = useRef<Lenis | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);

  const handleAssemblyComplete = useCallback(() => {
    setIsAssembling(false);
  }, []);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) window.clearTimeout(navTimerRef.current);
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Keep native compositor-thread momentum scrolling on touch/mobile devices
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    const startRaf = () => {
      if (rafId === 0 && !document.hidden) {
        rafId = requestAnimationFrame(raf);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startRaf();
      }
    };

    startRaf();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId !== 0) cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((href: string, label: string) => {
    // Cancel any pending navigation timers so rapid clicks never queue stale transitions
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = null;
    }

    const target = document.querySelector<HTMLElement>(href);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (href.startsWith('#') && window.location.hash !== href) {
      window.history.replaceState(null, '', href);
    }

    if (reducedMotion) {
      setTransitionLabel(null);
    } else {
      setTransitionLabel(label);
      navTimerRef.current = window.setTimeout(() => {
        setTransitionLabel(null);
        navTimerRef.current = null;
      }, 420);
    }

    if (target) {
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset: -84, duration: 0.65 });
      } else {
        target.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }

      // Restore keyboard focus cleanly to the destination heading/section without re-scrolling
      focusTimerRef.current = window.setTimeout(() => {
        const focusTarget =
          target.querySelector<HTMLElement>('h1, h2') ?? target;
        if (!focusTarget.hasAttribute('tabindex')) {
          focusTarget.setAttribute('tabindex', '-1');
        }
        focusTarget.focus({ preventScroll: true });
        focusTimerRef.current = null;
      }, reducedMotion ? 0 : 280);
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] relative overflow-x-clip transition-colors duration-300">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[var(--accent-primary)] focus:text-white focus:font-semibold focus:text-sm focus:shadow-lg"
      >
        Skip to main content
      </a>
      <SiteAssemblyIntro onComplete={handleAssemblyComplete} />
      <PageTransitionOverlay transitionLabel={transitionLabel} />
      <MouseEffects />
      <ScrollProgressBar />
      <Navbar onNavigate={handleNavigate} isAssembling={isAssembling} />
      <main id="main-content">
        <HeroScene isAssembling={isAssembling} />
        <TechMarquee />
        <ShowcaseSlider />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceTimeline />
        <CertificationsSection />
        <AboutEducation />
      </main>
        <ContactFooter />
      </div>
    </MotionConfig>
  );
}
