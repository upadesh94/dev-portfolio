import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three-stdlib';
import { getDeviceTier } from '../utils/deviceTier';

const C = {
  slate: '#13161F',
  cobalt: '#3B82F6',
  cyan: '#38BDF8',
  amber: '#F59E0B',
};

const anodized = { color: C.slate, metalness: 0.9, roughness: 0.35 } as const;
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
  const lowPower = useMemo(() => {
    const t = getDeviceTier();
    return t.isMobile || t.isLowEnd;
  }, []);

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
          transmission={lowPower ? 0 : 0.92}
          transparent={lowPower}
          opacity={lowPower ? 0.72 : 1}
          thickness={1.2}
          roughness={lowPower ? 0.2 : 0.24}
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
