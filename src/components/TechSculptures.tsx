import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three-stdlib';

const C = {
  slate: '#13161F',
  cobalt: '#3B82F6',
  cyan: '#38BDF8',
  amber: '#F59E0B',
  graphite: '#1B1D23',
  teal: '#2DD4BF',
  pcb: '#0A0B0D',
};

const anodized = { color: C.slate, metalness: 0.9, roughness: 0.35 } as const;
const brushed = { color: '#2A2D35', metalness: 1, roughness: 0.45 } as const;
const amberMetal = {
  color: C.amber,
  metalness: 1,
  roughness: 0.22,
  emissive: C.amber,
  emissiveIntensity: 0.18,
} as const;

function RoundedSlab({
  args,
  radius = 0.018,
  position = [0, 0, 0],
  children,
}: {
  args: [number, number, number];
  radius?: number;
  position?: [number, number, number];
  children: React.ReactNode;
}) {
  const [geo, setGeo] = useState<RoundedBoxGeometry | null>(null);
  const [w, h, d] = args;

  useEffect(() => {
    const g = new RoundedBoxGeometry(w, h, d, 3, radius);
    setGeo(g);
    return () => {
      g.dispose();
      setGeo(null);
    };
  }, [w, h, d, radius]);

  if (!geo) return null;
  return (
    <mesh geometry={geo} position={position}>
      {children}
    </mesh>
  );
}

/** 12 beveled beams forming an open cube skeleton. */
function CubeFrame({ size, thickness }: { size: number; thickness: number }) {
  const h = size / 2;
  const L = size + thickness;
  const beams = useMemo(() => {
    const list: { pos: [number, number, number]; args: [number, number, number] }[] = [];
    for (const y of [-h, h])
      for (const z of [-h, h]) list.push({ pos: [0, y, z], args: [L, thickness, thickness] });
    for (const x of [-h, h])
      for (const z of [-h, h]) list.push({ pos: [x, 0, z], args: [thickness, L, thickness] });
    for (const x of [-h, h])
      for (const y of [-h, h]) list.push({ pos: [x, y, 0], args: [thickness, thickness, L] });
    return list;
  }, [h, L, thickness]);

  return (
    <group>
      {beams.map((b, i) => (
        <RoundedSlab key={i} args={b.args} radius={0.018} position={b.pos}>
          <meshStandardMaterial {...anodized} />
        </RoundedSlab>
      ))}
    </group>
  );
}

/* =========================================================
   OPTION 1 — Architectural AI / Software / IoT Core
   ========================================================= */
export function ArchitecturalCore({ speed = 1 }: { speed?: number }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);

  useFrame((s, dt) => {
    if (group.current) {
      group.current.rotation.y += dt * 0.2 * speed;
      group.current.position.y = Math.sin(s.clock.elapsedTime * 0.8 * speed) * 0.06;
    }
    if (ring.current) {
      ring.current.rotation.z -= dt * 0.1 * speed;
    }
  });

  const pins = useMemo(() => {
    const n = 24;
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return { a, x: Math.cos(a) * 1.02, y: Math.sin(a) * 1.02 };
    });
  }, []);

  return (
    <group ref={group} scale={0.95}>
      <group ref={ring}>
        <mesh>
          <torusGeometry args={[1.45, 0.11, 6, 4]} />
          <meshStandardMaterial {...anodized} />
        </mesh>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[1.45, 0.11, 6, 4]} />
          <meshStandardMaterial {...anodized} />
        </mesh>
      </group>

      <CubeFrame size={1.9} thickness={0.12} />

      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <torusGeometry args={[1.0, 0.018, 8, 96]} />
          <meshStandardMaterial {...amberMetal} />
        </mesh>
        {pins.map((p, i) => (
          <mesh key={i} position={[p.x, p.y, 0]} rotation={[0, 0, p.a - Math.PI / 2]}>
            <boxGeometry args={[0.012, 0.09, 0.012]} />
            <meshStandardMaterial {...amberMetal} />
          </mesh>
        ))}
      </group>

      <mesh rotation={[0.3, 0.6, 0]}>
        <octahedronGeometry args={[0.62, 0]} />
        <meshPhysicalMaterial
          color={C.cyan}
          transmission={0.92}
          thickness={1.2}
          roughness={0.24}
          ior={1.45}
          attenuationColor={C.cobalt}
          attenuationDistance={1.1}
          clearcoat={1}
        />
      </mesh>

      <pointLight color={C.cobalt} intensity={5} distance={3.5} />
      <pointLight color={C.cyan} intensity={3} distance={2.5} position={[0.3, 0.4, 0.2]} />
    </group>
  );
}

/* =========================================================
   OPTION 2 — Modular AI + IoT Hardware Artifact
   ========================================================= */
export function ModularHardwareArtifact({ speed = 1 }: { speed?: number }) {
  const root = useRef<THREE.Group>(null);
  const lattice = useRef<THREE.Group>(null);

  useFrame((s, dt) => {
    if (root.current) {
      root.current.rotation.y += dt * 0.12 * speed;
    }
    if (lattice.current) {
      lattice.current.rotation.y += dt * 0.28 * speed;
      lattice.current.position.y = 1.55 + Math.sin(s.clock.elapsedTime * 1.1 * speed) * 0.05;
    }
  });

  const pinsL = useMemo(() => Array.from({ length: 15 }, (_, i) => -0.66 + i * 0.0943), []);
  const lat = useMemo(() => {
    const pts: [number, number, number][] = [];
    const n = 2; // 5x5x5 light-weight lattice
    for (let x = -n; x <= n; x++)
      for (let y = -n; y <= n; y++)
        for (let z = -n; z <= n; z++) pts.push([x * 0.21, y * 0.21, z * 0.21]);
    return pts;
  }, []);

  return (
    <group ref={root} position={[0, -0.75, 0]} scale={0.9}>
      {/* Plinth */}
      <RoundedSlab args={[2.6, 0.18, 2.6]} radius={0.02} position={[0, -0.09, 0]}>
        <meshStandardMaterial color="#8A8F99" metalness={0.8} roughness={0.4} />
      </RoundedSlab>

      {/* Graphite cube housing */}
      <RoundedSlab args={[1.6, 0.9, 1.6]} radius={0.015} position={[0, 0.45, 0]}>
        <meshStandardMaterial color={C.graphite} metalness={0.6} roughness={0.55} />
      </RoundedSlab>

      {/* Exposed ESP32-style board */}
      <group position={[0, 0.91, 0]}>
        <RoundedSlab args={[1.45, 0.035, 1.0]} radius={0.008}>
          <meshStandardMaterial color={C.pcb} roughness={0.85} metalness={0.1} />
        </RoundedSlab>

        <mesh position={[-0.2, 0.05, 0]}>
          <boxGeometry args={[0.6, 0.06, 0.5]} />
          <meshStandardMaterial {...brushed} />
        </mesh>

        <mesh position={[0.52, 0.022, 0]}>
          <boxGeometry args={[0.3, 0.008, 0.5]} />
          <meshStandardMaterial {...amberMetal} />
        </mesh>

        {[-0.3, -0.15, 0, 0.15, 0.3].map((z, i) => (
          <mesh key={i} position={[0.2, 0.021, z]}>
            <boxGeometry args={[0.35, 0.004, 0.012]} />
            <meshStandardMaterial {...amberMetal} />
          </mesh>
        ))}

        {pinsL.map((x, i) => (
          <group key={i}>
            <mesh position={[x, 0.05, 0.46]}>
              <boxGeometry args={[0.03, 0.08, 0.03]} />
              <meshStandardMaterial {...amberMetal} />
            </mesh>
            <mesh position={[x, 0.05, -0.46]}>
              <boxGeometry args={[0.03, 0.08, 0.03]} />
              <meshStandardMaterial {...amberMetal} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Floating holographic glass lattice */}
      <group ref={lattice} position={[0, 1.55, 0]}>
        {lat.map((p, i) => (
          <mesh key={i} position={p} scale={0.55}>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshPhysicalMaterial
              color={i % 2 ? C.teal : C.cobalt}
              transmission={0.9}
              thickness={0.4}
              roughness={0.1}
              ior={1.5}
              transparent
              opacity={0.85}
            />
          </mesh>
        ))}
        <pointLight color={C.teal} intensity={4} distance={3} />
      </group>
    </group>
  );
}
