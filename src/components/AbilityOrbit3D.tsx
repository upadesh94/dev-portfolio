import {
  Component,
  MutableRefObject,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { FlakesTexture, RoundedBoxGeometry } from 'three-stdlib';
import CameraControls from 'camera-controls';
import { RotateCcw } from 'lucide-react';
import { ABILITY_PILLARS, AbilityPillar } from '../data/portfolioData';
import { useTheme } from '../context/ThemeContext';

CameraControls.install({ THREE });

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

interface CameraRigProps {
  activePillar: AbilityPillar;
  resetSignal: number;
}

function CameraRig({ activePillar, resetSignal }: CameraRigProps) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<CameraControls | null>(null);

  useEffect(() => {
    const controls = new CameraControls(camera, gl.domElement);
    controls.dampingFactor = 0.08;
    controls.draggingDampingFactor = 0.14;
    controls.minDistance = 3.8;
    controls.maxDistance = 9.5;
    controls.mouseButtons.right = CameraControls.ACTION.NONE;
    controlsRef.current = controls;

    return () => {
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const [nx, ny, nz] = activePillar.nodePosition;
    const camPos = new THREE.Vector3(nx * 1.35, ny * 1.1 + 1.0, nz * 1.35 + 4.9);
    controls.setLookAt(camPos.x, camPos.y, camPos.z, nx * 0.25, ny * 0.25, nz * 0.25, true);
  }, [activePillar]);

  useEffect(() => {
    if (resetSignal === 0) return;
    controlsRef.current?.setLookAt(0, 1.3, 6.4, 0, 0, 0, true);
  }, [resetSignal]);

  useFrame((_, delta) => {
    controlsRef.current?.update(Math.min(delta, 0.05));
  });

  return null;
}

function CoreLattice({ orbitSpeed, isDark }: { orbitSpeed: number; isDark: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const [flakesNormalMap, setFlakesNormalMap] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const flakesCanvas = new FlakesTexture() as unknown as HTMLCanvasElement;
    const tex = new THREE.CanvasTexture(flakesCanvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    setFlakesNormalMap(tex);

    return () => {
      tex.dispose();
      setFlakesNormalMap(null);
    };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * orbitSpeed;
    const scrollProgress = Math.min(
      1,
      window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight)
    );
    if (groupRef.current) {
      groupRef.current.rotation.z = scrollProgress * Math.PI * 0.3;
    }
    if (outerRef.current) {
      outerRef.current.rotation.y = t * 0.25 + scrollProgress * 1.1;
      outerRef.current.rotation.x = Math.sin(t * 0.3) * 0.2;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y = -t * 0.42;
      innerRef.current.rotation.z = t * 0.22;
    }
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.35;
      haloRef.current.rotation.x = Math.PI / 2.2 + Math.sin(t * 0.5) * 0.12;
    }
  });

  const wireColor = isDark ? '#60A5FA' : '#2563EB';

  return (
    <group ref={groupRef}>
      <mesh ref={outerRef}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshStandardMaterial
          color={wireColor}
          wireframe
          transparent
          opacity={isDark ? 0.45 : 0.42}
        />
      </mesh>
      <mesh ref={innerRef}>
        <octahedronGeometry args={[0.56, 0]} />
        <meshPhysicalMaterial
          color={isDark ? '#1E293B' : '#334155'}
          roughness={0.22}
          metalness={0.85}
          clearcoat={1}
          clearcoatRoughness={0.14}
          normalMap={flakesNormalMap}
          normalScale={new THREE.Vector2(0.35, 0.35)}
        />
      </mesh>
      <mesh ref={haloRef}>
        <torusGeometry args={[1.55, 0.012, 12, 64]} />
        <meshBasicMaterial color={wireColor} transparent opacity={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[2.35, 0.008, 12, 80]} />
        <meshBasicMaterial color={isDark ? '#94A3B8' : '#64748B'} transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

interface PillarNodeProps {
  pillar: AbilityPillar;
  isActive: boolean;
  isDark: boolean;
  orbitSpeed: number;
  onSelect: (id: string) => void;
  worldPosMap: MutableRefObject<Record<string, THREE.Vector3>>;
}

function DomainMesh({
  pillar,
  isActive,
  isDark,
}: {
  pillar: AbilityPillar;
  isActive: boolean;
  isDark: boolean;
}) {
  const meshRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Group>(null);
  const [phoneGeo, setPhoneGeo] = useState<RoundedBoxGeometry | null>(null);

  useEffect(() => {
    if (pillar.id !== 'mobile') return;
    const geo = new RoundedBoxGeometry(0.4, 0.68, 0.08, 4, 0.06);
    setPhoneGeo(geo);
    return () => {
      geo.dispose();
      setPhoneGeo(null);
    };
  }, [pillar.id]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y = t * (isActive ? 0.85 : 0.4);
      meshRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    }
    if (satRef.current) {
      satRef.current.rotation.z = t * 1.25;
      satRef.current.rotation.y = t * 0.7;
    }
  });

  const scale = isActive ? 1.24 : 0.96;
  const nodeColor = isDark ? pillar.accentColor : pillar.lightAccentColor;

  return (
    <group scale={scale}>
      <group ref={meshRef}>
        {pillar.id === 'ai-ds' && (
          <group>
            <mesh>
              <dodecahedronGeometry args={[0.3, 0]} />
              <meshStandardMaterial
                color={nodeColor}
                emissive={nodeColor}
                emissiveIntensity={isActive ? 0.55 : 0.18}
                roughness={0.25}
                metalness={0.78}
              />
            </mesh>
            <mesh>
              <dodecahedronGeometry args={[0.38, 0]} />
              <meshBasicMaterial
                color={nodeColor}
                wireframe
                transparent
                opacity={isActive ? 0.6 : 0.3}
              />
            </mesh>
          </group>
        )}

        {pillar.id === 'web-cloud' && (
          <group>
            <mesh>
              <icosahedronGeometry args={[0.32, 1]} />
              <meshStandardMaterial
                color={nodeColor}
                emissive={nodeColor}
                emissiveIntensity={isActive ? 0.45 : 0.15}
                wireframe
              />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.18, 24, 24]} />
              <meshStandardMaterial
                color={nodeColor}
                emissive={nodeColor}
                emissiveIntensity={isActive ? 0.6 : 0.2}
                roughness={0.2}
                metalness={0.82}
              />
            </mesh>
          </group>
        )}

        {pillar.id === 'mobile' && phoneGeo && (
          <group>
            <mesh geometry={phoneGeo}>
              <meshStandardMaterial
                color={isDark ? '#1E293B' : '#334155'}
                roughness={0.25}
                metalness={0.85}
              />
            </mesh>
            <mesh position={[0, 0, 0.044]}>
              <planeGeometry args={[0.31, 0.56]} />
              <meshBasicMaterial
                color={nodeColor}
                transparent
                opacity={isActive ? 0.92 : 0.55}
              />
            </mesh>
          </group>
        )}

        {pillar.id === 'iot-security' && (
          <mesh>
            <torusKnotGeometry args={[0.22, 0.065, 64, 12]} />
            <meshStandardMaterial
              color={nodeColor}
              emissive={nodeColor}
              emissiveIntensity={isActive ? 0.55 : 0.18}
              roughness={0.24}
              metalness={0.8}
            />
          </mesh>
        )}
      </group>

      <group ref={satRef}>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.52, Math.sin(angle) * 0.52, 0]}
          >
            <sphereGeometry args={[0.038, 12, 12]} />
            <meshBasicMaterial
              color={nodeColor}
              transparent
              opacity={isActive ? 0.95 : 0.55}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PillarNode({
  pillar,
  isActive,
  isDark,
  orbitSpeed,
  onSelect,
  worldPosMap,
}: PillarNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const [lineObject, setLineObject] = useState<THREE.Line | null>(null);

  const nodeColor = isDark ? pillar.accentColor : pillar.lightAccentColor;

  useEffect(() => {
    const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...pillar.nodePosition)];
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: nodeColor,
      transparent: true,
      opacity: isActive ? 0.8 : 0.34,
    });
    const line = new THREE.Line(geom, mat);
    setLineObject(line);

    return () => {
      geom.dispose();
      mat.dispose();
      setLineObject(null);
    };
  }, [pillar.nodePosition, nodeColor, isActive]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * orbitSpeed;
    const floatY = Math.sin(t * 1.2 + pillar.orbitRadius) * 0.12;
    if (groupRef.current) {
      groupRef.current.position.set(
        pillar.nodePosition[0],
        pillar.nodePosition[1] + floatY,
        pillar.nodePosition[2]
      );
      worldPosMap.current[pillar.id] = new THREE.Vector3(
        pillar.nodePosition[0],
        pillar.nodePosition[1] + floatY + 0.54,
        pillar.nodePosition[2]
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * pillar.orbitSpeed * 1.5;
      ringRef.current.rotation.x = Math.PI / 2.3;
    }
    if (pulseRef.current) {
      const progress = (t * (isActive ? 0.7 : 0.3) + pillar.orbitRadius) % 1;
      pulseRef.current.position.set(
        pillar.nodePosition[0] * progress,
        (pillar.nodePosition[1] + floatY) * progress,
        pillar.nodePosition[2] * progress
      );
    }
  });

  return (
    <>
      {lineObject && <primitive object={lineObject} />}

      <mesh ref={pulseRef}>
        <sphereGeometry args={[isActive ? 0.05 : 0.03, 12, 12]} />
        <meshBasicMaterial color={nodeColor} />
      </mesh>

      <group
        ref={groupRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(pillar.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        <DomainMesh pillar={pillar} isActive={isActive} isDark={isDark} />

        <mesh ref={ringRef}>
          <torusGeometry args={[isActive ? 0.62 : 0.45, 0.015, 12, 48]} />
          <meshBasicMaterial
            color={nodeColor}
            transparent
            opacity={isActive ? 0.85 : 0.36}
          />
        </mesh>
      </group>
    </>
  );
}

function AmbientPoints({ isDark }: { isDark: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 180;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4.2 + (i % 6) * 0.45;
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi);
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.035;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={isDark ? '#94A3B8' : '#475569'}
        size={0.04}
        transparent
        opacity={isDark ? 0.55 : 0.4}
        sizeAttenuation
      />
    </points>
  );
}

function LabelProjector({
  worldPosMap,
  labelRefs,
}: {
  worldPosMap: MutableRefObject<Record<string, THREE.Vector3>>;
  labelRefs: MutableRefObject<Record<string, HTMLButtonElement | null>>;
}) {
  const { camera, size } = useThree();
  const tempVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (size.width === 0 || size.height === 0) return;
    for (const pillar of ABILITY_PILLARS) {
      const el = labelRefs.current[pillar.id];
      const worldPos = worldPosMap.current[pillar.id];
      if (!el || !worldPos) continue;

      tempVec.copy(worldPos).project(camera);
      const isBehind = tempVec.z > 1;
      const x = Math.max(52, Math.min(size.width - 52, (tempVec.x * 0.5 + 0.5) * size.width));
      const y = Math.max(48, Math.min(size.height - 28, (-tempVec.y * 0.5 + 0.5) * size.height));

      el.style.opacity = isBehind ? '0' : '1';
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    }
  });

  return null;
}

interface AbilityOrbit3DProps {
  activeId: string;
  onSelect: (id: string) => void;
  orbitSpeed?: number;
}

export function AbilityOrbit3D({ activeId, onSelect, orbitSpeed = 1 }: AbilityOrbit3DProps) {
  const { isDark } = useTheme();
  const activePillar =
    ABILITY_PILLARS.find((p) => p.id === activeId) ?? ABILITY_PILLARS[0];
  const [resetSignal, setResetSignal] = useState(0);

  const worldPosMap = useRef<Record<string, THREE.Vector3>>({});
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const fallbackOrbit = (
    <div className="w-full h-full flex items-center justify-center border border-[var(--border-hairline)] rounded-2xl">
      <p className="font-mono text-xs text-[var(--text-muted)]">3D Viewport Unavailable</p>
    </div>
  );

  return (
    <div className="relative w-full h-[440px] sm:h-[520px] select-none rounded-2xl overflow-hidden">
      <WebGLErrorBoundary fallback={fallbackOrbit}>
        <Canvas
          style={{ width: '100%', height: '100%', display: 'block' }}
          camera={{ position: [0, 1.3, 6.4], fov: 45 }}
          dpr={[1, 2]}
          gl={{ alpha: true, antialias: true }}
        >
          <ambientLight intensity={isDark ? 0.9 : 1.2} />
          <directionalLight position={[5, 6, 5]} intensity={1.8} color="#ffffff" />
          <pointLight position={[-4, -3, -4]} intensity={1.4} color="#3B82F6" />

          <CoreLattice orbitSpeed={orbitSpeed} isDark={isDark} />
          <AmbientPoints isDark={isDark} />

          {ABILITY_PILLARS.map((pillar) => (
            <PillarNode
              key={pillar.id}
              pillar={pillar}
              isActive={pillar.id === activeId}
              isDark={isDark}
              orbitSpeed={orbitSpeed}
              onSelect={onSelect}
              worldPosMap={worldPosMap}
            />
          ))}

          <CameraRig activePillar={activePillar} resetSignal={resetSignal} />
          <LabelProjector worldPosMap={worldPosMap} labelRefs={labelRefs} />
        </Canvas>
      </WebGLErrorBoundary>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {ABILITY_PILLARS.map((pillar) => {
          const isActive = pillar.id === activeId;
          const color = isDark ? pillar.accentColor : pillar.lightAccentColor;
          return (
            <button
              key={pillar.id}
              ref={(el) => {
                labelRefs.current[pillar.id] = el;
              }}
              type="button"
              onClick={() => onSelect(pillar.id)}
              style={{
                opacity: 0,
                transform: 'translate3d(50%, 50%, 0)',
                borderColor: isActive ? color : undefined,
              }}
              className={`pointer-events-auto absolute top-0 left-0 px-2.5 py-1 rounded-lg text-[11px] font-mono flex items-center gap-1.5 backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap border ${
                isActive
                  ? 'bg-[var(--text-primary)] text-[var(--bg-page)] font-semibold'
                  : 'bg-[var(--bg-surface)]/85 text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: color }}
              />
              <span>{pillar.shortTitle}</span>
              <span className="opacity-60">{pillar.skills.length}</span>
            </button>
          );
        })}
      </div>

      <div className="pointer-events-none absolute top-2 left-2 right-2 flex items-center justify-between text-[11px] font-mono">
        <span className="px-3 py-1 rounded-lg liquid-glass-pill text-[var(--text-muted)]">
          3D Orbit Scene
        </span>
        <button
          type="button"
          onClick={() => setResetSignal((c) => c + 1)}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-lg liquid-glass-pill text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
          title="Reset 3D camera"
          aria-label="Reset 3D camera"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-2 left-4 right-4 flex justify-center">
        <span className="px-3 py-1 rounded-lg liquid-glass-pill text-[11px] font-mono text-[var(--text-muted)]">
          Drag to orbit · Scroll to zoom · Click nodes
        </span>
      </div>
    </div>
  );
}
