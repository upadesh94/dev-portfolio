import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Github, Linkedin, Sun, Moon, FileText } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';
import { Magnetic } from './Magnetic';

const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'showcase', label: 'Showcase', href: '#showcase' },
  { id: 'abilities', label: 'Abilities', href: '#abilities' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'experience', label: 'Timeline', href: '#experience' },
  { id: 'certifications', label: 'Certificates', href: '#certifications' },
  { id: 'about', label: 'About', href: '#about' },
];

export function Navbar({
  onNavigate,
  isAssembling = false,
}: {
  onNavigate?: (href: string, label: string) => void;
  isAssembling?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const lastScrollY = useRef(0);
  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 32);

      if (currentY > 100 && currentY > lastScrollY.current + 6 && !mobileOpen) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 4 || currentY <= 100) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      Boolean
    ) as HTMLElement[];
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-38% 0px -52% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <motion.header
        initial={isAssembling ? false : { y: -20, opacity: 0 }}
        animate={{ y: hidden ? '-120%' : '0%', opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 pt-4 pointer-events-none"
      >
        <div
          data-assemble="navbar"
          className={`mx-auto max-w-6xl rounded-2xl transition-all duration-200 pointer-events-auto ${
            scrolled ? 'liquid-glass-pill px-3 sm:px-4 py-2.5' : 'bg-transparent px-2 py-2.5'
          }`}
        >
          <div className="flex items-center justify-between gap-2 xl:gap-4">
            <a
              href="#home"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('#home', 'Home');
                }
              }}
              className="flex items-center gap-2.5 xl:gap-3 group shrink-0"
            >
              <div
                data-assemble="nav-avatar"
                className="h-9 w-9 rounded-[10px] overflow-hidden border border-[var(--border-hairline)] bg-[#0B0D12]"
              >
                <img
                  src={PROFILE.navAvatarImage}
                  alt={PROFILE.displayName}
                  width={36}
                  height={36}
                  decoding="async"
                  fetchPriority="high"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div data-assemble="nav-brand" className="hidden sm:block whitespace-nowrap">
                <p className="font-display text-sm font-semibold tracking-tight text-[var(--text-primary)] leading-tight">
                  {PROFILE.displayName}
                </p>
                <p className="text-[11px] font-mono text-[var(--text-muted)] leading-tight">
                  AI &amp; DS · Engineer
                </p>
              </div>
            </a>

            <nav
              data-assemble="nav-links"
              aria-label="Primary"
              className="hidden lg:flex items-center gap-0.5 p-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/80 backdrop-blur-md shrink-0"
            >
              {NAV_LINKS.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate(item.href, item.label);
                      }
                    }}
                    className={`relative px-2.5 xl:px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                      isActive
                        ? 'text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 35, mass: 1 }}
                        className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </a>
                );
              })}
            </nav>

            <div data-assemble="nav-actions" className="hidden md:flex items-center gap-1 xl:gap-2 shrink-0">
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="p-1.5 xl:p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
                >
                  {isDark ? (
                    <Sun className="w-4 h-4 text-[var(--accent-iot)]" />
                  ) : (
                    <Moon className="w-4 h-4 text-[var(--accent-primary)]" />
                  )}
                </button>
              </Magnetic>

              <Magnetic strength={0.2}>
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="View Resume PDF"
                  title="View Resume PDF"
                  className="block p-1.5 xl:p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  <FileText className="w-4 h-4" />
                </a>
              </Magnetic>

              <Magnetic strength={0.2}>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="block p-1.5 xl:p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <Github className="w-4 h-4" />
                </a>
              </Magnetic>

              <Magnetic strength={0.2}>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="block p-1.5 xl:p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              </Magnetic>

              <a
                href="#contact"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('#contact', 'Contact');
                  }
                }}
                className="ml-0.5 xl:ml-1 px-3 xl:px-4 py-2 rounded-xl text-xs font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
              >
                Contact
              </a>
            </div>

            <div className="flex md:hidden items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
              >
                {isDark ? (
                  <Sun className="w-4 h-4 text-[var(--accent-iot)]" />
                ) : (
                  <Moon className="w-4 h-4 text-[var(--accent-primary)]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav-drawer"
                className="min-w-[42px] min-h-[42px] flex items-center justify-center rounded-xl border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              >
                <div className="w-5 h-4 flex flex-col justify-between">
                  <motion.span
                    animate={mobileOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="block h-[2px] w-full bg-current rounded-full origin-center"
                  />
                  <motion.span
                    animate={mobileOpen ? { opacity: 0 } : { opacity: 1 }}
                    transition={{ duration: 0.15 }}
                    className="block h-[2px] w-full bg-current rounded-full"
                  />
                  <motion.span
                    animate={mobileOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="block h-[2px] w-full bg-current rounded-full origin-center"
                  />
                </div>
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ clipPath: 'circle(0% at 92% 6%)' }}
            animate={{ clipPath: 'circle(150% at 92% 6%)' }}
            exit={{ clipPath: 'circle(0% at 92% 6%)' }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden fixed inset-0 z-40 bg-[var(--bg-page)] flex flex-col justify-center px-6 sm:px-8 overflow-y-auto"
          >
            <nav aria-label="Mobile" className="space-y-4">
              {NAV_LINKS.map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 + idx * 0.04 }}
                  onClick={(e) => {
                    setMobileOpen(false);
                    if (onNavigate) {
                      e.preventDefault();
                      onNavigate(item.href, item.label);
                    }
                  }}
                  className="block font-display text-3xl font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  <span className="font-mono text-sm text-[var(--accent-primary)] mr-3">
                    0{idx + 1}
                  </span>
                  {item.label}
                </motion.a>
              ))}
            </nav>

            <div className="mt-10 pt-6 border-t border-[var(--border-hairline)] flex flex-col gap-3">
              <a
                href={PROFILE.resumeUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)]"
              >
                <FileText className="w-4 h-4 text-[var(--accent-primary)]" />
                View Resume (PDF)
              </a>
              <div className="flex gap-3">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center py-3 rounded-xl border border-[var(--border-hairline)] text-sm font-semibold text-[var(--text-primary)]"
                >
                  GitHub
                </a>
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
