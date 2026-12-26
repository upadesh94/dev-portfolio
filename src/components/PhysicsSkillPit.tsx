import { useEffect, useRef, useState } from 'react';
import Matter from 'matter-js';
import { RotateCcw } from 'lucide-react';
import { useInView } from 'motion/react';
import { usePageVisible } from '../utils/usePageVisible';

const PHYSICS_PILLS = [
  { label: 'Python', accent: 'var(--accent-ai)' },
  { label: 'TypeScript', accent: 'var(--accent-primary)' },
  { label: 'React', accent: 'var(--accent-primary)' },
  { label: 'Three.js', accent: 'var(--accent-web)' },
  { label: 'PyTorch', accent: 'var(--accent-ai)' },
  { label: 'RAG / LLMs', accent: 'var(--accent-ai)' },
  { label: 'React Native', accent: 'var(--accent-mobile)' },
  { label: 'Expo', accent: 'var(--accent-mobile)' },
  { label: 'ESP32', accent: 'var(--accent-iot)' },
  { label: 'Firebase', accent: 'var(--accent-iot)' },
  { label: 'FastAPI', accent: 'var(--accent-web)' },
  { label: 'Docker', accent: 'var(--accent-primary)' },
  { label: 'Kotlin', accent: 'var(--accent-mobile)' },
  { label: 'Prometheus', accent: 'var(--accent-web)' },
];

export function PhysicsSkillPit() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hasEntered = useInView(containerRef, { once: true, amount: 0.2 });
  const isVisible = useInView(containerRef, { margin: '100px' });
  const pageVisible = usePageVisible();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dropKey, setDropKey] = useState(0);
  const [simVersion, setSimVersion] = useState(0);

  const simRef = useRef<{
    engine: Matter.Engine;
    bodies: Matter.Body[];
    pillSizes: { w: number; h: number }[];
  } | null>(null);

  useEffect(() => {
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!hasEntered || reducedMotion) return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: 0.85, scale: 0.001 },
    });

    const wallThickness = 60;
    const floor = Matter.Bodies.rectangle(
      width / 2,
      height + wallThickness / 2 - 4,
      width + 100,
      wallThickness,
      { isStatic: true, restitution: 0.5 }
    );
    const ceiling = Matter.Bodies.rectangle(
      width / 2,
      -wallThickness * 2,
      width + 100,
      wallThickness,
      { isStatic: true }
    );
    const leftWall = Matter.Bodies.rectangle(
      -wallThickness / 2,
      height / 2,
      wallThickness,
      height * 3,
      { isStatic: true, restitution: 0.5 }
    );
    const rightWall = Matter.Bodies.rectangle(
      width + wallThickness / 2,
      height / 2,
      wallThickness,
      height * 3,
      { isStatic: true, restitution: 0.5 }
    );

    // Read pill dimensions once up front to avoid forced layout thrashing every frame
    const pillSizes = PHYSICS_PILLS.map((_, idx) => {
      const el = pillRefs.current[idx];
      return {
        w: el ? el.offsetWidth : 108,
        h: el ? el.offsetHeight : 36,
      };
    });

    const bodies = PHYSICS_PILLS.map((_, idx) => {
      const { w: pillW, h: pillH } = pillSizes[idx];
      const cols = Math.max(3, Math.floor(width / 130));
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const startX = Math.max(
        pillW / 2 + 16,
        Math.min(width - pillW / 2 - 16, ((col + 0.5) / cols) * width + (row % 2 === 0 ? -12 : 12))
      );
      const startY = 30 + row * 46;

      return Matter.Bodies.rectangle(startX, startY, pillW, pillH, {
        chamfer: { radius: pillH / 2 },
        restitution: 0.48,
        friction: 0.25,
        frictionAir: 0.015,
        angle: ((idx % 5) - 2) * 0.08,
      });
    });

    Matter.Composite.add(engine.world, [floor, ceiling, leftWall, rightWall, ...bodies]);

    const mouse = Matter.Mouse.create(container);
    // Allow page wheel scrolling smoothly without Matter.js hijacking wheel events
    const mouseWithEvents = mouse as Matter.Mouse & {
      mousewheel?: EventListener;
    };
    if (mouseWithEvents.mousewheel) {
      mouse.element.removeEventListener('wheel', mouseWithEvents.mousewheel);
      mouse.element.removeEventListener('DOMMouseScroll', mouseWithEvents.mousewheel);
    }

    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.2,
        render: { visible: false },
      },
    });
    Matter.Composite.add(engine.world, mouseConstraint);

    simRef.current = { engine, bodies, pillSizes };
    setSimVersion((v) => v + 1);

    return () => {
      simRef.current = null;
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
    };
  }, [hasEntered, reducedMotion, dropKey]);

  // Run physics rAF strictly while the pit is in viewport and the tab is visible
  useEffect(() => {
    const sim = simRef.current;
    if (!sim || !isVisible || !pageVisible || reducedMotion) return;

    let rafId = 0;
    const step = () => {
      Matter.Engine.update(sim.engine, 1000 / 60);

      for (let idx = 0; idx < sim.bodies.length; idx++) {
        const el = pillRefs.current[idx];
        if (!el) continue;
        const body = sim.bodies[idx];
        const size = sim.pillSizes[idx];
        const x = body.position.x - size.w / 2;
        const y = body.position.y - size.h / 2;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${body.angle.toFixed(3)}rad)`;
        el.style.opacity = '1';
      }

      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [simVersion, isVisible, pageVisible, reducedMotion]);

  if (reducedMotion) {
    return (
      <div className="hairline-card rounded-2xl p-6 flex flex-wrap gap-2">
        {PHYSICS_PILLS.map((pill) => (
          <span
            key={pill.label}
            className="px-3.5 py-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-mono text-[var(--text-primary)]"
          >
            {pill.label}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3 pt-8 border-t border-[var(--border-hairline)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
          <span className="h-2 w-2 rounded-full bg-[var(--accent-primary)]" />
          <span>Interactive 2D Physics Stack — Drag &amp; Toss Badges</span>
        </div>
        <button
          type="button"
          onClick={() => setDropKey((k) => k + 1)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-mono text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Re-drop
        </button>
      </div>

      <div
        ref={containerRef}
        data-cursor="DRAG"
        className="relative h-64 sm:h-72 w-full rounded-2xl hairline-card overflow-hidden select-none cursor-grab active:cursor-grabbing touch-pan-y"
      >
        {PHYSICS_PILLS.map((pill, idx) => (
          <div
            key={`${dropKey}-${pill.label}`}
            ref={(el) => {
              pillRefs.current[idx] = el;
            }}
            style={{ opacity: 0 }}
            className="absolute top-0 left-0 px-3.5 py-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-xs font-mono font-medium text-[var(--text-primary)] flex items-center gap-2 shadow-sm pointer-events-none"
          >
            <span
              className="h-2 w-2 rounded-full shrink-0"
              style={{ backgroundColor: pill.accent }}
            />
            {pill.label}
          </div>
        ))}
      </div>
    </div>
  );
}
