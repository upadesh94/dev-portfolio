import { useState } from 'react';
import { motion } from 'motion/react';
import { Github, Linkedin, ArrowUpRight, Mail, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ScrambleText } from './ScrambleText';

export function ContactFooter() {
  const [selectedRole, setSelectedRole] = useState<string>(PROFILE.rolesOfInterest[0]);
  const [copied, setCopied] = useState(false);

  const pitchText = `Hi Upadesh, I saw your portfolio and would love to connect regarding a ${selectedRole} opportunity.`;

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(pitchText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <footer id="contact" className="relative py-24 sm:py-28 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pb-16 border-b border-[var(--border-hairline)]"
        >
          <div className="lg:col-span-7 space-y-6">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-primary)]">
              <ScrambleText text="07 // CONTACT" />
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-[var(--text-primary)]">
              Open for Internships &amp; Software Roles.
            </h2>
            <p className="text-[var(--text-secondary)] text-sm sm:text-base max-w-prose leading-[1.6]">
              Select a role topic to prepare a quick intro message or connect directly via
              GitHub or LinkedIn.
            </p>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                Role Topic
              </p>
              <div className="flex flex-wrap gap-2">
                {PROFILE.rolesOfInterest.slice(0, 5).map((role) => {
                  const active = role === selectedRole;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setSelectedRole(role)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer border ${
                        active
                          ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white font-semibold'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="hairline-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                <span>Quick Intro Draft</span>
                <button
                  type="button"
                  onClick={handleCopyPitch}
                  className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:opacity-80 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[var(--status-success)]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-[var(--text-primary)] leading-[1.6]">{pitchText}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noreferrer"
                className="group flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold text-sm hover:border-[var(--accent-primary)] transition-colors"
              >
                <Github className="w-4 h-4" />
                GitHub
                <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]" />
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold text-sm hover:border-[var(--accent-primary)] transition-colors"
              >
                <Linkedin className="w-4 h-4 text-[var(--accent-primary)]" />
                LinkedIn
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(
                  `${selectedRole} — Portfolio Inquiry`
                )}&body=${encodeURIComponent(pitchText)}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--accent-primary)] text-white font-semibold text-sm hover:bg-[var(--accent-primary-hover)] transition-colors"
              >
                <Mail className="w-4 h-4" />
                Open Email Draft
              </a>
            </div>
          </div>
        </motion.div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)] font-mono">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}
          </p>
          <p>{PROFILE.location}</p>
        </div>
      </div>
    </footer>
  );
}
