import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { SkipForward, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { getDeviceTier } from '../utils/deviceTier';

gsap.registerPlugin(MotionPathPlugin);

type AgentId = 'layout' | 'text' | 'image' | 'style' | 'motion';

interface AgentConfig {
  id: AgentId;
  label: string;
  color: string;
  startPos: (w: number, h: number) => { x: number; y: number };
}

const AGENTS: AgentConfig[] = [
  {
    id: 'layout',
    label: 'Layout Agent',
    color: '#3B82F6',
    startPos: () => ({ x: -60, y: 70 }),
  },
  {
    id: 'text',
    label: 'Text Agent',
    color: '#38BDF8',
    startPos: (w) => ({ x: w * 0.28, y: -50 }),
  },
  {
    id: 'image',
    label: 'Image Agent',
    color: '#2DD4BF',
    startPos: (w, h) => ({ x: w + 60, y: h * 0.22 }),
  },
  {
    id: 'style',
    label: 'Style Agent',
    color: '#F59E0B',
    startPos: (w, h) => ({ x: w + 60, y: h * 0.72 }),
  },
  {
    id: 'motion',
    label: 'Motion Agent',
    color: '#818CF8',
    startPos: (w, h) => ({ x: w * 0.65, y: h + 60 }),
  },
];

interface TrailPoint {
  x: number;
  y: number;
  alpha: number;
}

interface SectionTargetSpec {
  agent: AgentId;
  selector: string;
  tag: string;
  mode: 'box' | 'text' | 'image' | 'style';
  delay: number;
  arc: number;
  pickIndex?: number;
}

interface SectionBlueprint {
  id: string;
  label: string;
  targets: SectionTargetSpec[];
}

const SECTION_BLUEPRINTS: SectionBlueprint[] = [
  {
    id: 'showcase',
    label: 'Showcase',
    targets: [
      { agent: 'text', selector: 'h2', tag: 'Text · Showcase H2', mode: 'text', delay: 0.04, arc: -48 },
      { agent: 'layout', selector: '.aspect-\\[9\\/20\\]', tag: 'Layout · 9:20 frame', mode: 'box', delay: 0.14, arc: 65 },
      { agent: 'image', selector: 'img', tag: 'Image · app preview', mode: 'image', delay: 0.28, arc: -55 },
      { agent: 'style', selector: 'button', tag: 'Style · controls', mode: 'style', delay: 0.36, arc: 50 },
    ],
  },
  {
    id: 'abilities',
    label: 'Capabilities',
    targets: [
      { agent: 'text', selector: 'h2', tag: 'Text · heading', mode: 'text', delay: 0.04, arc: 42 },
      { agent: 'motion', selector: '[class*="h-[460px]"]', tag: 'Motion · 3D viewport', mode: 'box', delay: 0.12, arc: -72 },
      { agent: 'layout', selector: '.grid-cols-2', tag: 'Layout · domain grid', mode: 'box', delay: 0.24, arc: 58 },
      { agent: 'style', selector: 'button', tag: 'Style · active tab', mode: 'style', delay: 0.34, arc: -44 },
    ],
  },
  {
    id: 'projects',
    label: 'Projects',
    targets: [
      { agent: 'text', selector: 'h2', tag: 'Text · Selected Work', mode: 'text', delay: 0.04, arc: -44 },
      { agent: 'style', selector: 'button', tag: 'Style · FLIP filter', mode: 'style', delay: 0.14, arc: 46, pickIndex: 1 },
      { agent: 'layout', selector: '.hairline-card', tag: 'Layout · card grid', mode: 'box', delay: 0.22, arc: 64 },
      { agent: 'image', selector: 'img', tag: 'Image · screenshot', mode: 'image', delay: 0.32, arc: -56 },
    ],
  },
  {
    id: 'experience',
    label: 'Timeline',
    targets: [
      { agent: 'text', selector: 'h2', tag: 'Text · Timeline', mode: 'text', delay: 0.04, arc: 45 },
      { agent: 'motion', selector: 'svg', tag: 'Motion · SVG path', mode: 'box', delay: 0.16, arc: -62 },
      { agent: 'layout', selector: '.hairline-card', tag: 'Layout · milestone', mode: 'box', delay: 0.26, arc: 52 },
      { agent: 'style', selector: 'span.font-mono', tag: 'Style · accent pill', mode: 'style', delay: 0.36, arc: -38 },
    ],
  },
  {
    id: 'certifications',
    label: 'Certificates',
    targets: [
      { agent: 'text', selector: 'h2', tag: 'Text · credentials', mode: 'text', delay: 0.04, arc: -46 },
      { agent: 'image', selector: 'img', tag: 'Image · certificate', mode: 'image', delay: 0.16, arc: 62 },
      { agent: 'layout', selector: '.hairline-card', tag: 'Layout · 3D tilt card', mode: 'box', delay: 0.26, arc: -54, pickIndex: 1 },
      { agent: 'style', selector: '.hairline-card', tag: 'Style · score bar', mode: 'style', delay: 0.36, arc: 44, pickIndex: 2 },
    ],
  },
  {
    id: 'about',
    label: 'About',
    targets: [
      { agent: 'image', selector: 'img', tag: 'Image · portrait', mode: 'image', delay: 0.06, arc: -65 },
      { agent: 'text', selector: 'h2', tag: 'Text · About bio', mode: 'text', delay: 0.14, arc: 48 },
      { agent: 'style', selector: 'button', tag: 'Style · photo toggle', mode: 'style', delay: 0.28, arc: -44 },
      { agent: 'layout', selector: '.hairline-card', tag: 'Layout · education', mode: 'box', delay: 0.36, arc: 55 },
    ],
  },
  {
    id: 'contact',
    label: 'Contact',
    targets: [
      { agent: 'text', selector: 'h2', tag: 'Text · headline', mode: 'text', delay: 0.04, arc: 46 },
      { agent: 'layout', selector: '.hairline-card', tag: 'Layout · intro draft', mode: 'box', delay: 0.16, arc: -58 },
      { agent: 'style', selector: 'button', tag: 'Style · role chips', mode: 'style', delay: 0.26, arc: 48 },
      { agent: 'motion', selector: 'a', tag: 'Motion · connect CTA', mode: 'style', delay: 0.38, arc: -46 },
    ],
  },
];

const HERO_DURATION = 4.65;

function curvePath(
  from: { x: number; y: number },
  to: { x: number; y: number },
  arcOffset: number
): { x: number; y: number }[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  return [
    from,
    { x: from.x + dx * 0.34 + nx * arcOffset, y: from.y + dy * 0.34 + ny * arcOffset },
    { x: from.x + dx * 0.7 + nx * (arcOffset * 0.45), y: from.y + dy * 0.7 + ny * (arcOffset * 0.45) },
    to,
  ];
}

function getVisibleRect(name: string): { el: HTMLElement; rect: DOMRect } | null {
  const el = document.querySelector<HTMLElement>(`[data-assemble="${name}"]`);
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return null;
  return { el, rect };
}

function clampToViewport(x: number, y: number, w: number, h: number) {
  return {
    x: Math.max(18, Math.min(w - 28, x)),
    y: Math.max(18, Math.min(h - 28, y)),
  };
}

function pickTarget(section: HTMLElement, spec: SectionTargetSpec): HTMLElement | null {
  const matches = Array.from(section.querySelectorAll<HTMLElement>(spec.selector));
  const visible = matches.filter((m) => {
    const r = m.getBoundingClientRect();
    return r.width > 8 && r.height > 8;
  });
  if (visible.length === 0) return null;
  const idx = Math.min(spec.pickIndex ?? 0, visible.length - 1);
  return visible[idx];
}

interface SiteAssemblyIntroProps {
  onComplete: () => void;
}

export function SiteAssemblyIntro({ onComplete }: SiteAssemblyIntroProps) {
  const { isDark } = useTheme();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const trailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const fxLayerRef = useRef<HTMLDivElement | null>(null);
  const cursorRefs = useRef<Record<AgentId, HTMLDivElement | null>>({
    layout: null,
    text: null,
    image: null,
    style: null,
    motion: null,
  });

  const heroTlRef = useRef<gsap.core.Timeline | null>(null);
  const heroFinishedRef = useRef(false);
  const activeSectionTweensRef = useRef<gsap.core.Tween[]>([]);
  const visitedSectionsRef = useRef<Set<string>>(new Set());
  const scrollDirectorActiveRef = useRef(false);
  const hideStatusTimerRef = useRef<number | null>(null);
  const resizeRef = useRef({ w: 1280, h: 720 });
  const plannedPosRef = useRef<Record<AgentId, { x: number; y: number }>>({
    layout: { x: -60, y: 70 },
    text: { x: 320, y: -50 },
    image: { x: 1340, y: 160 },
    style: { x: 1340, y: 520 },
    motion: { x: 800, y: 780 },
  });
  const trailsRef = useRef<Record<AgentId, TrailPoint[]>>({
    layout: [],
    text: [],
    image: [],
    style: [],
    motion: [],
  });
  const trackedBoxesRef = useRef<
    Array<{
      el: HTMLElement;
      box: HTMLDivElement;
      pad: number;
      alive: boolean;
    }>
  >([]);
  const wakeTickerRef = useRef<() => void>(() => {});

  const [phase, setPhase] = useState<'hero' | 'scroll' | 'dismissed'>('hero');
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const [statusVisible, setStatusVisible] = useState(true);
  const [statusText, setStatusText] = useState('5 agents assembling hero…');
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  const agentColor = (id: AgentId) => AGENTS.find((a) => a.id === id)!.color;

  const revealAllHeroTargets = useCallback(() => {
    const targets = document.querySelectorAll<HTMLElement>('[data-assemble]');
    gsap.killTweensOf(targets);
    targets.forEach((el) => {
      gsap.set(el, { clearProps: 'opacity,transform,clipPath,filter,outline,boxShadow' });
    });
    document.documentElement.classList.remove('site-assembling');
  }, []);

  const spawnRipple = useCallback((x: number, y: number, color: string) => {
    const fxLayer = fxLayerRef.current;
    if (!fxLayer) return;
    const ripple = document.createElement('div');
    ripple.style.cssText = `
      position: fixed;
      left: ${x}px;
      top: ${y}px;
      width: 14px;
      height: 14px;
      border-radius: 9999px;
      border: 2px solid ${color};
      box-shadow: 0 0 12px ${color}66;
      transform: translate(-50%, -50%) scale(0.4);
      pointer-events: none;
      will-change: transform, opacity;
    `;
    fxLayer.appendChild(ripple);

    gsap.to(ripple, {
      scale: 3.0,
      opacity: 0,
      duration: 0.45,
      ease: 'power2.out',
      onComplete: () => ripple.remove(),
    });
  }, []);

  // Scroll-matched selection box: tracks target element's live getBoundingClientRect() every frame!
  const spawnTrackedBox = useCallback(
    (
      el: HTMLElement | null,
      fallbackRect: DOMRect,
      color: string,
      tag: string,
      hold = 0.55,
      pad = 5
    ) => {
      const fxLayer = fxLayerRef.current;
      if (!fxLayer) return;

      const r = el ? el.getBoundingClientRect() : fallbackRect;
      const box = document.createElement('div');
      box.style.cssText = `
        position: fixed;
        left: ${r.left - pad}px;
        top: ${r.top - pad}px;
        width: ${r.width + pad * 2}px;
        height: ${r.height + pad * 2}px;
        border: 1.5px solid ${color};
        border-radius: 10px;
        background: ${color}0D;
        pointer-events: none;
        will-change: transform, opacity, left, top;
      `;

      const corners = [
        'left:-3px;top:-3px;',
        'right:-3px;top:-3px;',
        'left:-3px;bottom:-3px;',
        'right:-3px;bottom:-3px;',
      ];
      for (const c of corners) {
        const hEl = document.createElement('span');
        hEl.style.cssText = `
          position:absolute;width:6px;height:6px;border-radius:1.5px;
          background:#fff;border:1.5px solid ${color};${c}
        `;
        box.appendChild(hEl);
      }

      const label = document.createElement('div');
      label.textContent = tag;
      const badgeInk = color === '#3B82F6' ? '#FFFFFF' : '#0B0D12';
      label.style.cssText = `
        position:absolute;left:-1px;top:-20px;padding:1px 6px;
        border-radius:5px 5px 5px 0;background:${color};color:${badgeInk};
        font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;
        letter-spacing:0.03em;white-space:nowrap;line-height:14px;
      `;
      box.appendChild(label);
      fxLayer.appendChild(box);

      const entry = el ? { el, box, pad, alive: true } : null;
      if (entry) {
        trackedBoxesRef.current.push(entry);
        wakeTickerRef.current();
      }

      gsap.fromTo(
        box,
        { opacity: 0, scale: 0.96 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.16,
          ease: 'power2.out',
          onComplete: () => {
            gsap.to(box, {
              opacity: 0,
              duration: 0.28,
              delay: hold,
              ease: 'power2.in',
              onComplete: () => {
                if (entry) entry.alive = false;
                box.remove();
              },
            });
          },
        }
      );
    },
    []
  );

  const spawnTypingCaret = useCallback((el: HTMLElement, color: string, dur: number) => {
    const fxLayer = fxLayerRef.current;
    if (!fxLayer) return;
    const rect = el.getBoundingClientRect();
    const caret = document.createElement('div');
    caret.className = 'agent-caret-blink';
    caret.style.cssText = `
      position: fixed;
      left: ${rect.left}px;
      top: ${rect.top + rect.height * 0.08}px;
      width: 2.5px;
      height: ${Math.max(14, rect.height * 0.84)}px;
      border-radius: 2px;
      background: ${color};
      box-shadow: 0 0 8px ${color};
      pointer-events: none;
    `;
    fxLayer.appendChild(caret);

    const state = { p: 0 };
    gsap.to(state, {
      p: 1,
      duration: dur,
      ease: 'none',
      onUpdate: () => {
        const live = el.getBoundingClientRect();
        caret.style.left = `${live.left + (live.width + 3) * state.p}px`;
        caret.style.top = `${live.top + live.height * 0.08}px`;
        caret.style.height = `${Math.max(14, live.height * 0.84)}px`;
      },
      onComplete: () => {
        gsap.to(caret, {
          opacity: 0,
          duration: 0.18,
          delay: 0.1,
          onComplete: () => caret.remove(),
        });
      },
    });
  }, []);

  const enterScrollMode = useCallback(() => {
    if (heroFinishedRef.current) return;
    heroFinishedRef.current = true;

    heroTlRef.current?.kill();
    heroTlRef.current = null;
    revealAllHeroTargets();

    if (gridRef.current) {
      gsap.to(gridRef.current, { opacity: 0, duration: 0.35, ease: 'power2.out' });
    }

    // Gently fade cursors out so they rest cleanly until the user scrolls to a section
    AGENTS.forEach((agent) => {
      const el = cursorRefs.current[agent.id];
      if (el) gsap.to(el, { opacity: 0, scale: 0.82, duration: 0.3, ease: 'power2.out' });
    });

    scrollDirectorActiveRef.current = true;
    setPhase('scroll');
    setStatusText('Agents synced · scroll to assemble');
    if (hideStatusTimerRef.current) window.clearTimeout(hideStatusTimerRef.current);
    hideStatusTimerRef.current = window.setTimeout(() => setStatusVisible(false), 1800);
    onComplete();
  }, [onComplete, revealAllHeroTargets]);

  const handleDismiss = useCallback(() => {
    if (phase === 'hero') {
      enterScrollMode();
      return;
    }
    scrollDirectorActiveRef.current = false;
    activeSectionTweensRef.current.forEach((t) => t.kill());
    activeSectionTweensRef.current = [];
    setPhase('dismissed');
  }, [enterScrollMode, phase]);

  // Trigger lightweight live scroll-tracked agent fly-in for a section
  const runSectionAssembly = useCallback(
    (blueprint: SectionBlueprint, sectionEl: HTMLElement) => {
      if (!scrollDirectorActiveRef.current || visitedSectionsRef.current.has(blueprint.id)) return;
      visitedSectionsRef.current.add(blueprint.id);

      const { w, h } = resizeRef.current;
      setStatusText(`Assembling ${blueprint.label}…`);
      setStatusVisible(true);
      if (hideStatusTimerRef.current) window.clearTimeout(hideStatusTimerRef.current);

      const usedAgents = new Set<AgentId>();

      blueprint.targets.forEach((spec) => {
        const targetEl = pickTarget(sectionEl, spec);
        if (!targetEl) return;

        const cursorEl = cursorRefs.current[spec.agent];
        if (!cursorEl) return;
        usedAgents.add(spec.agent);

        const initialRect = targetEl.getBoundingClientRect();
        const startEdge = {
          x: spec.agent === 'image' || spec.agent === 'style' ? w + 42 : -42,
          y: Math.max(80, Math.min(h - 80, initialRect.top + (Math.random() - 0.5) * 140)),
        };

        gsap.killTweensOf(cursorEl);
        gsap.set(cursorEl, { x: startEdge.x, y: startEdge.y, opacity: 0, scale: 0.85 });
        plannedPosRef.current[spec.agent] = startEdge;

        const travelDur = 0.52;
        const progress = { t: 0 };
        const color = agentColor(spec.agent);

        const tween = gsap.to(progress, {
          t: 1,
          delay: spec.delay,
          duration: travelDur,
          ease: 'power2.inOut',
          onStart: () => {
            gsap.to(cursorEl, { opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out' });
          },
          onUpdate: () => {
            // Re-read target's live viewport position so cursor tracks scrolling seamlessly!
            const live = targetEl.getBoundingClientRect();
            const destX = clampToViewport(
              live.left + Math.min(live.width * 0.42, 160),
              live.top + Math.min(live.height * 0.5, 90),
              w,
              h
            );
            const t = progress.t;
            const dx = destX.x - startEdge.x;
            const dy = destX.y - startEdge.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len;
            const ny = dx / len;
            // Smooth quadratic Bezier curve with scroll-synced endpoint
            const cx = startEdge.x + dx * 0.5 + nx * spec.arc;
            const cy = startEdge.y + dy * 0.5 + ny * spec.arc;
            const omt = 1 - t;
            const x = omt * omt * startEdge.x + 2 * omt * t * cx + t * t * destX.x;
            const y = omt * omt * startEdge.y + 2 * omt * t * cy + t * t * destX.y;

            gsap.set(cursorEl, { x, y });
            plannedPosRef.current[spec.agent] = { x, y };

            const arr = trailsRef.current[spec.agent];
            const last = arr[arr.length - 1];
            if (!last || Math.hypot(x - last.x, y - last.y) > 2.5) {
              arr.push({ x, y, alpha: 0.72 });
              wakeTickerRef.current();
            }
          },
          onComplete: () => {
            const live = targetEl.getBoundingClientRect();
            // Only draw ripple/box if target is reasonably on-screen
            if (live.bottom > -20 && live.top < h + 20) {
              const cx = clampToViewport(
                live.left + Math.min(live.width * 0.42, 160),
                live.top + Math.min(live.height * 0.5, 90),
                w,
                h
              );
              gsap.fromTo(
                cursorEl,
                { scale: 0.84 },
                { scale: 1, duration: 0.16, ease: 'back.out(2.2)' }
              );
              spawnRipple(cx.x, cx.y, color);
              spawnTrackedBox(targetEl, live, color, spec.tag, 0.58, 5);

              if (spec.mode === 'text') {
                spawnTypingCaret(targetEl, color, 0.34);
                gsap.fromTo(
                  targetEl,
                  { clipPath: 'inset(0 100% 0 0)' },
                  {
                    clipPath: 'inset(0 0% 0 0)',
                    duration: 0.36,
                    ease: 'power2.out',
                    onComplete: () => {
                      gsap.set(targetEl, { clearProps: 'clipPath' });
                    },
                  }
                );
              } else if (spec.mode === 'image') {
                gsap.fromTo(
                  targetEl,
                  { scale: 0.94, opacity: 0.72 },
                  {
                    scale: 1,
                    opacity: 1,
                    duration: 0.42,
                    ease: 'power3.out',
                    onComplete: () => {
                      gsap.set(targetEl, { clearProps: 'scale,opacity' });
                    },
                  }
                );
              } else if (spec.mode === 'style') {
                gsap.fromTo(
                  targetEl,
                  { boxShadow: `0 0 0 2px ${color}99, 0 8px 24px -8px ${color}55` },
                  {
                    boxShadow: '0 0 0 0px transparent',
                    duration: 0.58,
                    ease: 'power2.out',
                    onComplete: () => {
                      gsap.set(targetEl, { clearProps: 'boxShadow' });
                    },
                  }
                );
              }
            }

            // Drift cursor gently outward and fade out
            gsap.to(cursorEl, {
              x: plannedPosRef.current[spec.agent].x + (spec.agent === 'image' || spec.agent === 'style' ? 42 : -42),
              y: plannedPosRef.current[spec.agent].y - 24,
              opacity: 0,
              scale: 0.78,
              duration: 0.42,
              delay: 0.45,
              ease: 'power2.in',
            });
          },
        });

        activeSectionTweensRef.current.push(tween);
      });

      if (usedAgents.size > 0) {
        hideStatusTimerRef.current = window.setTimeout(() => {
          setStatusVisible(false);
        }, 1650);
      }
    },
    [spawnRipple, spawnTrackedBox, spawnTypingCaret]
  );

  // Canvas trail & live scroll-tracking selection box updater
  useEffect(() => {
    if (phase === 'dismissed') return;
    const canvas = trailCanvasRef.current;
    if (!canvas) return;

    const tier = getDeviceTier();
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      resizeRef.current = { w, h };
      const dpr = Math.min(window.devicePixelRatio || 1, tier.maxDpr);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const ctx2d = canvas.getContext('2d');
    let wasDirty = false;
    let tickerRunning = false;

    const stopTicker = () => {
      if (tickerRunning) {
        gsap.ticker.remove(tick);
        tickerRunning = false;
      }
    };

    const tick = () => {
      if (document.hidden) {
        stopTicker();
        return;
      }

      const { w, h } = resizeRef.current;
      let hasTrail = false;
      for (const agent of AGENTS) {
        if (trailsRef.current[agent.id].length > 0) {
          hasTrail = true;
          break;
        }
      }

      let stillDrawing = false;
      if (ctx2d && (hasTrail || wasDirty)) {
        ctx2d.clearRect(0, 0, w, h);
        for (const agent of AGENTS) {
          const arr = trailsRef.current[agent.id];
          for (let i = arr.length - 1; i >= 0; i--) {
            arr[i].alpha -= 0.036;
            if (arr[i].alpha <= 0) arr.splice(i, 1);
          }
          if (arr.length > 26) arr.splice(0, arr.length - 26);
          if (arr.length > 0) stillDrawing = true;
          if (arr.length < 2) continue;

          ctx2d.save();
          ctx2d.lineCap = 'round';
          ctx2d.lineJoin = 'round';
          for (let i = 1; i < arr.length; i++) {
            const p0 = arr[i - 1];
            const p1 = arr[i];
            const ratio = i / arr.length;
            ctx2d.strokeStyle = agent.color;
            ctx2d.globalAlpha = Math.max(0, p1.alpha * ratio * 0.62);
            ctx2d.lineWidth = 1.2 + ratio * 2.4;
            ctx2d.beginPath();
            ctx2d.moveTo(p0.x, p0.y);
            ctx2d.lineTo(p1.x, p1.y);
            ctx2d.stroke();
          }
          ctx2d.restore();
        }
        wasDirty = stillDrawing;
      }

      // Keep every active selection box pinned to its real DOM element while scrolling!
      const boxes = trackedBoxesRef.current;
      for (let i = boxes.length - 1; i >= 0; i--) {
        const b = boxes[i];
        if (!b.alive) {
          boxes.splice(i, 1);
          continue;
        }
        const live = b.el.getBoundingClientRect();
        b.box.style.left = `${live.left - b.pad}px`;
        b.box.style.top = `${live.top - b.pad}px`;
        b.box.style.width = `${live.width + b.pad * 2}px`;
        b.box.style.height = `${live.height + b.pad * 2}px`;
      }

      // Go completely idle when no trails, boxes, or hero animation need ticking
      if (!stillDrawing && !wasDirty && boxes.length === 0 && phaseRef.current !== 'hero') {
        stopTicker();
      }
    };

    const wakeTicker = () => {
      if (!tickerRunning && !document.hidden) {
        tickerRunning = true;
        gsap.ticker.add(tick);
      }
    };
    wakeTickerRef.current = wakeTicker;

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopTicker();
      } else if (
        phaseRef.current === 'hero' ||
        trackedBoxesRef.current.length > 0 ||
        AGENTS.some((a) => trailsRef.current[a.id].length > 0)
      ) {
        wakeTicker();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (
      phaseRef.current === 'hero' ||
      trackedBoxesRef.current.length > 0 ||
      AGENTS.some((a) => trailsRef.current[a.id].length > 0)
    ) {
      wakeTicker();
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', resize);
      stopTicker();
      wakeTickerRef.current = () => {};
    };
  }, [phase]);

  // Escape key & scroll-handoff during Hero intro
  useEffect(() => {
    if (phase !== 'hero') return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') enterScrollMode();
    };
    const onScroll = () => {
      if (window.scrollY > 40) {
        enterScrollMode();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [enterScrollMode, phase]);

  // Stage 2: Observe every below-the-fold section and trigger agents seamlessly on scroll
  useEffect(() => {
    if (phase !== 'scroll') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          const blueprint = SECTION_BLUEPRINTS.find((b) => b.id === id);
          if (blueprint) {
            runSectionAssembly(blueprint, entry.target as HTMLElement);
          }
        }
      },
      { threshold: 0.16, rootMargin: '0px 0px -8% 0px' }
    );

    SECTION_BLUEPRINTS.forEach((bp) => {
      const el = document.getElementById(bp.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [phase, runSectionAssembly]);

  // Stage 1: Opening Hero Assembly (auto-runs on load/reload)
  useLayoutEffect(() => {
    heroFinishedRef.current = false;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealAllHeroTargets();
      setPhase('dismissed');
      onComplete();
      return;
    }

    document.documentElement.classList.add('site-assembling');
    const w = window.innerWidth;
    const h = window.innerHeight;
    resizeRef.current = { w, h };

    // If user reloaded mid-page, skip straight into seamless scroll-match mode!
    if (window.scrollY > 40) {
      enterScrollMode();
      return;
    }

    const gsCtx = gsap.context(() => {
      const all = Array.from(document.querySelectorAll<HTMLElement>('[data-assemble]'));
      all.forEach((el) => gsap.set(el, { opacity: 0 }));

      AGENTS.forEach((agent) => {
        const el = cursorRefs.current[agent.id];
        if (!el) return;
        const start = agent.startPos(w, h);
        plannedPosRef.current[agent.id] = start;
        gsap.set(el, { x: start.x, y: start.y, opacity: 0, scale: 0.85 });
      });

      const tl = gsap.timeline({
        onComplete: () => {
          enterScrollMode();
        },
      });
      heroTlRef.current = tl;

      const flyHeroAgent = (
        agentId: AgentId,
        target: { x: number; y: number },
        startTime: number,
        duration: number,
        arc: number,
        onArrive?: () => void
      ) => {
        const cursorEl = cursorRefs.current[agentId];
        if (!cursorEl) return;

        const dest = clampToViewport(target.x, target.y, w, h);
        const path = curvePath({ ...plannedPosRef.current[agentId] }, dest, arc);
        plannedPosRef.current[agentId] = dest;

        tl.to(cursorEl, { opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out' }, startTime);
        tl.to(
          cursorEl,
          {
            motionPath: { path, curviness: 1.35, autoRotate: false },
            duration,
            ease: 'power2.inOut',
            onUpdate() {
              const gx = Number(gsap.getProperty(cursorEl, 'x'));
              const gy = Number(gsap.getProperty(cursorEl, 'y'));
              const arr = trailsRef.current[agentId];
              const last = arr[arr.length - 1];
              if (!last || Math.hypot(gx - last.x, gy - last.y) > 2.5) {
                arr.push({ x: gx, y: gy, alpha: 0.78 });
                wakeTickerRef.current();
              }
            },
            onComplete: () => {
              gsap.fromTo(
                cursorEl,
                { scale: 0.84 },
                { scale: 1, duration: 0.16, ease: 'back.out(2.2)' }
              );
              spawnRipple(dest.x, dest.y, agentColor(agentId));
              onArrive?.();
            },
          },
          startTime
        );
      };

      if (progressBarRef.current) {
        tl.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: HERO_DURATION, ease: 'none' },
          0
        );
      }

      // Phase 1: Shader Canvas + Navbar + Avatar + Brand
      const shaderBg = getVisibleRect('shader-bg');
      if (shaderBg) {
        flyHeroAgent('motion', { x: w * 0.62, y: h * 0.44 }, 0.06, 0.5, -90, () => {
          spawnTrackedBox(
            null,
            new DOMRect(w * 0.04, h * 0.05, w * 0.92, h * 0.88),
            agentColor('motion'),
            'Motion · WebGL Shader',
            0.38,
            0
          );
          gsap.fromTo(shaderBg.el, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.75, ease: 'power2.out' });
        });
      }

      const navbar = getVisibleRect('navbar');
      if (navbar) {
        flyHeroAgent(
          'layout',
          { x: navbar.rect.left + Math.min(180, navbar.rect.width * 0.3), y: navbar.rect.top + navbar.rect.height / 2 },
          0.1,
          0.48,
          65,
          () => {
            spawnTrackedBox(navbar.el, navbar.rect, agentColor('layout'), `Layout · header ${Math.round(navbar.rect.width)}×${Math.round(navbar.rect.height)}`, 0.48);
            gsap.fromTo(navbar.el, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out' });
          }
        );
      }

      const navAvatar = getVisibleRect('nav-avatar');
      if (navAvatar) {
        flyHeroAgent(
          'image',
          { x: navAvatar.rect.left + navAvatar.rect.width / 2, y: navAvatar.rect.top + navAvatar.rect.height / 2 },
          0.36,
          0.52,
          -75,
          () => {
            spawnTrackedBox(navAvatar.el, navAvatar.rect, agentColor('image'), 'Image · 36×36', 0.34, 4);
            gsap.fromTo(navAvatar.el, { opacity: 0, scale: 0.35 }, { opacity: 1, scale: 1, duration: 0.34, ease: 'back.out(1.9)' });
          }
        );
      }

      const navBrand = getVisibleRect('nav-brand');
      if (navBrand) {
        flyHeroAgent('text', { x: navBrand.rect.left + 20, y: navBrand.rect.top + navBrand.rect.height / 2 }, 0.42, 0.48, 45, () => {
          spawnTrackedBox(navBrand.el, navBrand.rect, agentColor('text'), 'Text · brand', 0.32, 4);
          gsap.fromTo(navBrand.el, { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.32, ease: 'power2.out' });
        });
      }

      if (gridRef.current) {
        tl.to(gridRef.current, { opacity: 0.45, duration: 0.45 }, 0.6);
      }

      // Phase 2: Eyebrow, Hero Portrait, Display Headings
      tl.call(() => setStatusText('Text & Image agents building hero…'), [], 0.92);

      const eyebrow = getVisibleRect('hero-eyebrow');
      if (eyebrow) {
        flyHeroAgent('text', { x: eyebrow.rect.left + 32, y: eyebrow.rect.top + eyebrow.rect.height / 2 }, 0.98, 0.38, -42, () => {
          spawnTrackedBox(eyebrow.el, eyebrow.rect, agentColor('text'), 'Text · eyebrow', 0.32, 4);
          spawnTypingCaret(eyebrow.el, agentColor('text'), 0.3);
          gsap.fromTo(eyebrow.el, { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.3, ease: 'power1.out' });
        });
      }

      const portrait = getVisibleRect('hero-portrait');
      if (portrait) {
        flyHeroAgent(
          'image',
          { x: portrait.rect.left + portrait.rect.width * 0.52, y: portrait.rect.top + portrait.rect.height * 0.42 },
          1.05,
          0.56,
          95,
          () => {
            spawnTrackedBox(portrait.el, portrait.rect, agentColor('image'), 'Image · porfileImage.webp', 0.72, -16);
            gsap.fromTo(portrait.el, { opacity: 0, scale: 0.84 }, { opacity: 1, scale: 1, duration: 0.56, ease: 'power3.out' });
          }
        );
      }

      const heroH1 = getVisibleRect('hero-h1');
      if (heroH1) {
        flyHeroAgent('text', { x: heroH1.rect.left + 20, y: heroH1.rect.top + heroH1.rect.height * 0.52 }, 1.42, 0.28, 32, () => {
          spawnTrackedBox(heroH1.el, heroH1.rect, agentColor('text'), 'Text · H1 Syne', 0.4, 4);
          spawnTypingCaret(heroH1.el, agentColor('text'), 0.32);
          gsap.fromTo(heroH1.el, { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.32, ease: 'power2.out' });
        });
      }

      const heroH2 = getVisibleRect('hero-h2');
      if (heroH2) {
        flyHeroAgent('text', { x: heroH2.rect.left + 20, y: heroH2.rect.top + heroH2.rect.height * 0.52 }, 1.76, 0.24, -26, () => {
          spawnTrackedBox(heroH2.el, heroH2.rect, agentColor('text'), 'Text · Display', 0.4, 4);
          spawnTypingCaret(heroH2.el, agentColor('text'), 0.3);
          gsap.fromTo(heroH2.el, { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.3, ease: 'power2.out' });
        });
      }

      // Phase 3: Wireframe CTAs, Nav Pill, Style Paint & Stats
      tl.call(() => setStatusText('Style Agent painting buttons, colors & shadows…'), [], 2.15);

      const heroCtas = getVisibleRect('hero-ctas');
      const ctaPrimary = getVisibleRect('cta-primary');
      const ctaSecondary = getVisibleRect('cta-secondary');
      const ctaGhost = getVisibleRect('cta-ghost');
      if (heroCtas) {
        flyHeroAgent('layout', { x: heroCtas.rect.left + heroCtas.rect.width * 0.4, y: heroCtas.rect.top + heroCtas.rect.height / 2 }, 1.56, 0.5, -70, () => {
          spawnTrackedBox(heroCtas.el, heroCtas.rect, agentColor('layout'), 'Layout · flex gap-3', 0.48, 6);
          gsap.set(heroCtas.el, { opacity: 1 });
          [ctaPrimary, ctaSecondary, ctaGhost].forEach((b) => {
            if (!b) return;
            gsap.fromTo(
              b.el,
              {
                opacity: 0,
                scale: 0.92,
                filter: 'grayscale(1) saturate(0) contrast(0.85)',
                outline: `1px dashed ${isDarkRef.current ? 'rgba(241,245,249,0.4)' : 'rgba(15,23,42,0.35)'}`,
              },
              { opacity: 0.72, scale: 1, duration: 0.22, ease: 'power2.out' }
            );
          });
        });
      }

      const navLinks = getVisibleRect('nav-links');
      if (navLinks) {
        flyHeroAgent('motion', { x: navLinks.rect.left + navLinks.rect.width / 2, y: navLinks.rect.top + navLinks.rect.height / 2 }, 1.72, 0.52, -90, () => {
          spawnTrackedBox(navLinks.el, navLinks.rect, agentColor('motion'), 'Motion · layoutId nav', 0.42, 4);
          gsap.fromTo(navLinks.el, { opacity: 0, y: -8, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'power3.out' });
        });
      }

      const focusRow = getVisibleRect('hero-focus');
      if (focusRow) {
        flyHeroAgent('text', { x: focusRow.rect.left + 24, y: focusRow.rect.top + focusRow.rect.height / 2 }, 2.16, 0.28, 24, () => {
          spawnTypingCaret(focusRow.el, agentColor('text'), 0.28);
          gsap.fromTo(focusRow.el, { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.28, ease: 'power2.out' });
        });
      }

      const heroDesc = getVisibleRect('hero-desc');
      if (heroDesc) {
        flyHeroAgent('text', { x: heroDesc.rect.left + 40, y: heroDesc.rect.top + heroDesc.rect.height * 0.45 }, 2.5, 0.3, -30, () => {
          spawnTrackedBox(heroDesc.el, heroDesc.rect, agentColor('text'), 'Text · paragraph', 0.38, 4);
          gsap.fromTo(heroDesc.el, { opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.4, ease: 'power2.out' });
        });
      }

      const navActions = getVisibleRect('nav-actions');
      if (navActions) {
        flyHeroAgent('style', { x: navActions.rect.left + navActions.rect.width * 0.72, y: navActions.rect.top + navActions.rect.height / 2 }, 1.92, 0.5, -80, () => {
          spawnTrackedBox(navActions.el, navActions.rect, agentColor('style'), 'Style · theme & CTA', 0.38, 4);
          gsap.fromTo(navActions.el, { opacity: 0, filter: 'grayscale(1) saturate(0)', scale: 0.92 }, { opacity: 1, filter: 'grayscale(0) saturate(1)', scale: 1, duration: 0.28, ease: 'back.out(1.6)' });
        });
      }

      if (ctaPrimary) {
        flyHeroAgent('style', { x: ctaPrimary.rect.left + ctaPrimary.rect.width / 2, y: ctaPrimary.rect.top + ctaPrimary.rect.height / 2 }, 2.52, 0.48, 70, () => {
          spawnTrackedBox(ctaPrimary.el, ctaPrimary.rect, agentColor('style'), 'Style · #3B82F6 fill', 0.42, 5);
          gsap.to(ctaPrimary.el, {
            opacity: 1,
            scale: 1.03,
            filter: 'grayscale(0) saturate(1) contrast(1)',
            outline: '1px solid transparent',
            boxShadow: '0 10px 28px -8px rgba(59,130,246,0.55)',
            duration: 0.22,
            ease: 'power2.out',
            onComplete: () => {
              gsap.to(ctaPrimary.el, { scale: 1, boxShadow: '0 0 0 rgba(0,0,0,0)', duration: 0.24 });
            },
          });
        });
      }

      if (ctaSecondary) {
        flyHeroAgent('style', { x: ctaSecondary.rect.left + ctaSecondary.rect.width / 2, y: ctaSecondary.rect.top + ctaSecondary.rect.height / 2 }, 3.04, 0.28, -28, () => {
          spawnTrackedBox(ctaSecondary.el, ctaSecondary.rect, agentColor('style'), 'Style · liquid glass', 0.34, 4);
          gsap.to(ctaSecondary.el, { opacity: 1, filter: 'grayscale(0) saturate(1) contrast(1)', outline: '1px solid transparent', duration: 0.2, ease: 'power2.out' });
        });
      }

      if (ctaGhost) {
        flyHeroAgent('style', { x: ctaGhost.rect.left + ctaGhost.rect.width / 2, y: ctaGhost.rect.top + ctaGhost.rect.height / 2 }, 3.36, 0.24, 20, () => {
          gsap.to(ctaGhost.el, { opacity: 1, filter: 'grayscale(0) saturate(1) contrast(1)', outline: '1px solid transparent', duration: 0.2, ease: 'power2.out' });
        });
      }

      const palette = getVisibleRect('hero-palette');
      if (palette) {
        flyHeroAgent('motion', { x: palette.rect.left + palette.rect.width / 2, y: palette.rect.top + palette.rect.height / 2 }, 2.9, 0.42, -55, () => {
          spawnTrackedBox(palette.el, palette.rect, agentColor('motion'), 'Motion · shader theme', 0.34, 4);
          gsap.fromTo(palette.el, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(1.8)' });
        });
      }

      const heroStats = getVisibleRect('hero-stats');
      if (heroStats) {
        flyHeroAgent('layout', { x: heroStats.rect.left + heroStats.rect.width * 0.5, y: heroStats.rect.top + heroStats.rect.height / 2 }, 2.58, 0.48, -50, () => {
          spawnTrackedBox(heroStats.el, heroStats.rect, agentColor('layout'), 'Layout · grid-cols-3', 0.44, 6);
          gsap.fromTo(heroStats.el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out' });
        });
      }

      const marquee = getVisibleRect('marquee');
      if (marquee) {
        flyHeroAgent(
          'layout',
          { x: Math.min(w * 0.45, marquee.rect.left + marquee.rect.width * 0.4), y: Math.min(h - 32, marquee.rect.top + marquee.rect.height / 2) },
          3.18,
          0.42,
          55,
          () => {
            spawnTrackedBox(marquee.el, marquee.rect, agentColor('layout'), 'Layout · marquee strip', 0.38, 0);
            gsap.fromTo(marquee.el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out' });
          }
        );
      }

      // Phase 4: Reveal remaining elements & smoothly hand off to Scroll-Match Mode
      tl.call(() => setStatusText('Hero ready · scroll for live assembly'), [], 3.75);
      if (gridRef.current) {
        tl.to(gridRef.current, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 3.8);
      }
      tl.call(() => {
        all.forEach((el) => {
          gsap.to(el, { opacity: 1, filter: 'none', clipPath: 'inset(0% 0% 0% 0%)', outline: '0px solid transparent', duration: 0.22, ease: 'power2.out' });
        });
      }, [], 3.82);

      AGENTS.forEach((agent, idx) => {
        const el = cursorRefs.current[agent.id];
        if (!el) return;
        tl.to(
          el,
          {
            x: plannedPosRef.current[agent.id].x + (idx % 2 === 0 ? -50 : 50),
            y: plannedPosRef.current[agent.id].y + (idx < 2 ? -35 : 35),
            opacity: 0,
            scale: 0.72,
            duration: 0.45,
            ease: 'power2.in',
          },
          3.95 + idx * 0.05
        );
      });

      tl.to({}, { duration: 0.25 }, 4.4);
    }, rootRef);

    return () => {
      heroTlRef.current?.kill();
      activeSectionTweensRef.current.forEach((t) => t.kill());
      if (hideStatusTimerRef.current) window.clearTimeout(hideStatusTimerRef.current);
      gsCtx.revert();
      document.documentElement.classList.remove('site-assembling');
    };
  }, [enterScrollMode, onComplete, revealAllHeroTargets, spawnRipple, spawnTrackedBox, spawnTypingCaret]);

  if (phase === 'dismissed') return null;

  return (
    <div
      ref={rootRef}
      aria-label="Live collaborative AI agents overlay"
      className="fixed inset-0 z-[120] pointer-events-none select-none overflow-hidden"
    >
      {/* Subtle architectural blueprint alignment grid (fades out after Hero) */}
      <div
        ref={gridRef}
        className="absolute inset-0 transition-opacity"
        style={{
          opacity: phase === 'hero' ? undefined : 0,
          backgroundSize: '48px 48px',
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(59,130,246,0.085) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.085) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(37,99,235,0.075) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.075) 1px, transparent 1px)',
        }}
      />

      {/* 60fps Canvas Trail Layer */}
      <canvas ref={trailCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Ripples, Scroll-Tracking Selection Boxes & Typing Carets */}
      <div ref={fxLayerRef} className="absolute inset-0 pointer-events-none overflow-hidden" />

      {/* 5 Animated Collaborative AI Agent Cursors */}
      {AGENTS.map((agent) => (
        <div
          key={agent.id}
          ref={(el) => {
            cursorRefs.current[agent.id] = el;
          }}
          className="fixed top-0 left-0 will-change-transform pointer-events-none"
          style={{ opacity: 0, transform: 'translate3d(-100px, -100px, 0)' }}
        >
          <svg
            width="20"
            height="22"
            viewBox="0 0 20 22"
            fill="none"
            className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
          >
            <path
              d="M2.2 1.8L17.4 9.5L10.3 11.4L7.7 18.6L2.2 1.8Z"
              fill={agent.color}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <div
            className="ml-3 -mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold whitespace-nowrap shadow-[0_6px_16px_rgba(0,0,0,0.28)]"
            style={{
              backgroundColor: agent.color,
              color: agent.id === 'layout' ? '#FFFFFF' : '#0B0D12',
            }}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white/90 animate-pulse" />
            {agent.label}
          </div>
        </div>
      ))}

      {/* Minimal Floating Status Pill (auto-hides between sections in scroll mode) */}
      <div
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 flex items-center gap-3 px-3.5 py-2 rounded-xl liquid-glass-pill text-[11px] font-mono text-[var(--text-primary)] shadow-[0_12px_32px_rgba(0,0,0,0.22)] transition-all duration-300 ${
          statusVisible
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-2 pointer-events-none'
        }`}
      >
        <div className="flex flex-col gap-1 min-w-[168px] sm:min-w-[196px]">
          <div className="flex items-center gap-1.5">
            <span className="flex items-center -space-x-1">
              {AGENTS.map((a) => (
                <span
                  key={a.id}
                  className="h-2 w-2 rounded-full ring-1 ring-[var(--bg-surface)]"
                  style={{ backgroundColor: a.color }}
                />
              ))}
            </span>
            <span className="truncate text-[var(--text-secondary)]">{statusText}</span>
          </div>
          {phase === 'hero' && (
            <div className="h-[2px] w-full rounded-full bg-[var(--border-hairline)] overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#3B82F6] via-[#2DD4BF] to-[#F59E0B]"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] text-[var(--text-primary)] font-semibold transition-colors cursor-pointer shrink-0"
          aria-label={phase === 'hero' ? 'Skip hero assembly' : 'Disable scroll agents'}
        >
          {phase === 'hero' ? (
            <>
              <SkipForward className="w-3 h-3" />
              Skip
            </>
          ) : (
            <X className="w-3 h-3" />
          )}
        </button>
      </div>
    </div>
  );
}
