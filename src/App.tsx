import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { Navbar } from './components/Navbar';
import { LiquidGlassFilter } from './components/LiquidGlassFilter';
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

  const handleAssemblyComplete = useCallback(() => {
    setIsAssembling(false);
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
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = (href: string, label: string) => {
    setTransitionLabel(label);
    const target = document.querySelector(href) as HTMLElement | null;

    setTimeout(() => {
      if (target) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(target, { immediate: true });
        } else {
          target.scrollIntoView({ behavior: 'auto' });
        }
      }
    }, 280);

    setTimeout(() => {
      setTransitionLabel(null);
    }, 580);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] relative overflow-x-hidden transition-colors duration-300">
      <LiquidGlassFilter />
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
  );
}
