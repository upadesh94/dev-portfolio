import { MouseEvent, useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { Maximize2, X, ShieldCheck } from 'lucide-react';
import { CERTIFICATES, CertificateItem } from '../data/portfolioData';
import { AnimatedCounter } from './AnimatedCounter';
import { ScrambleText } from './ScrambleText';
import { useTheme } from '../context/ThemeContext';

interface TiltCertificateCardProps {
  cert: CertificateItem;
  index: number;
  isDark: boolean;
  onOpen: (cert: CertificateItem) => void;
}

function TiltCertificateCard({ cert, index, isDark, onOpen }: TiltCertificateCardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [5, -5]), { stiffness: 320, damping: 32 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-5, 5]), { stiffness: 320, damping: 32 });
  const glareBg = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.22), transparent 55%)`;

  const certColor = isDark ? cert.accent : cert.lightAccent;

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    x.set(px - 0.5);
    y.set(py - 0.5);
    glareX.set(px * 100);
    glareY.set(py * 100);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  const prefersReducedMotion = useReducedMotion();
  const isSimulation = cert.kind === 'simulation';

  return (
    <motion.article
      data-cursor="INSPECT"
      tabIndex={0}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.5, delay: prefersReducedMotion ? 0 : index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      style={prefersReducedMotion ? undefined : { rotateX, rotateY, transformPerspective: 1000 }}
      onMouseMove={prefersReducedMotion ? undefined : handleMouseMove}
      onMouseLeave={prefersReducedMotion ? undefined : handleMouseLeave}
      onClick={() => onOpen(cert)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(cert);
        }
      }}
      className="relative hairline-card rounded-2xl p-3 flex flex-col justify-between cursor-pointer group overflow-hidden"
    >
      <motion.div
        style={{ background: glareBg }}
        className="pointer-events-none absolute inset-0 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
      />
      <div className="relative aspect-[16/11] rounded-xl overflow-hidden bg-white border border-[var(--border-hairline)]">
        <img
          src={cert.image}
          alt={cert.title}
          width={801}
          height={575}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-white">
            <Maximize2 className="w-3.5 h-3.5" style={{ color: certColor }} />
            Inspect Credential
          </span>
        </div>
        <span
          className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-[#0B0D12]/85 text-[11px] font-mono font-semibold border border-white/15"
          style={{ color: cert.accent }}
        >
          {cert.badge}
        </span>
      </div>

      <div className="p-3 pt-4 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono font-semibold mb-1.5" style={{ color: certColor }}>
            {cert.issuer}
          </p>
          <h3 className="font-display text-base font-bold text-[var(--text-primary)] leading-snug mb-2 group-hover:text-[var(--accent-primary)] transition-colors">
            {cert.title}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-[1.6] mb-3">
            {cert.scoreOrDetails}
          </p>

          {cert.badge.includes('%') && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-[var(--text-muted)]">
                <span>Consolidated Score</span>
                <span className="font-semibold" style={{ color: certColor }}>
                  <AnimatedCounter
                    value={parseInt(cert.badge.replace(/\D/g, ''), 10) || 0}
                    suffix="%"
                  />
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <motion.div
                  initial={prefersReducedMotion ? false : { width: 0 }}
                  whileInView={{
                    width: `${parseInt(cert.badge.replace(/\D/g, ''), 10) || 100}%`,
                  }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: certColor }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <ShieldCheck
              className={`w-3.5 h-3.5 shrink-0 ${
                isSimulation ? 'text-[var(--accent-web)]' : 'text-[var(--status-success)]'
              }`}
            />
            {isSimulation ? 'Job Simulation' : 'Certificate'}
          </span>
          <span className="text-right">{cert.date}</span>
        </div>
      </div>
    </motion.article>
  );
}

export function CertificationsSection() {
  const { isDark } = useTheme();
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);

  useEffect(() => {
    if (!selectedCert) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCert]);

  return (
    <section
      id="certifications"
      className="relative py-24 sm:py-28 px-4 sm:px-6 border-b border-[var(--border-hairline)]"
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-primary)] mb-3">
              <ScrambleText text="05 // CREDENTIALS" />
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)]">
              Certifications &amp; Simulations
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)] max-w-[44ch]">
            Course certificates and a virtual job simulation (not employment experience). Select any
            card to inspect the displayed document.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CERTIFICATES.map((cert, index) => (
            <TiltCertificateCard
              key={cert.id}
              cert={cert}
              index={index}
              isDark={isDark}
              onOpen={setSelectedCert}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSelectedCert(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selectedCert.title}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: 'spring', stiffness: 400, damping: 35, mass: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-4 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4 mb-4 pb-3 border-b border-[var(--border-hairline)]">
                <div>
                  <span className="text-xs font-mono text-[var(--accent-primary)]">
                    {selectedCert.issuer} · {selectedCert.date}
                  </span>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                    {selectedCert.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Close certificate preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-xl overflow-hidden border border-[var(--border-hairline)] bg-white">
                <img
                  src={selectedCert.image}
                  alt={selectedCert.title}
                  className="w-full h-auto max-h-[72vh] object-contain mx-auto"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
