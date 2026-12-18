import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three-stdlib';

/* -------------------------------------------------------------------------- */
/*                       STRICTMODE-SAFE GEOMETRY HELPERS                     */
/* -------------------------------------------------------------------------- */

function RoundedPart({
  args,
  radius = 0.02,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  children,
}: {
  args: [number, number, number];
  radius?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  children: ReactNode;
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
    <mesh geometry={geo} position={position} rotation={rotation}>
      {children}
    </mesh>
  );
}

function JumperWire({
  points,
  color,
  radius = 0.012,
}: {
  points: [number, number, number][];
  color: string;
  radius?: number;
}) {
  const [geo, setGeo] = useState<THREE.TubeGeometry | null>(null);

  useEffect(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const tube = new THREE.TubeGeometry(curve, 24, radius, 8, false);
    setGeo(tube);
    return () => {
      tube.dispose();
      setGeo(null);
    };
  }, [points, radius]);

  if (!geo) return null;
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} />
    </mesh>
  );
}

function useCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  photoUrl?: string
) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) draw(ctx, width, height);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    setTexture(tex);

    let cancelled = false;
    if (photoUrl) {
      const img = new Image();
      img.onload = () => {
        if (cancelled || !ctx) return;
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        tex.needsUpdate = true;
      };
      img.src = photoUrl;
    }

    return () => {
      cancelled = true;
      tex.dispose();
      setTexture(null);
    };
  }, [width, height, photoUrl]);

  return texture;
}

/* -------------------------------------------------------------------------- */
/*                     1. MOBILE — 6.78" Flagship Smartphone                  */
/* -------------------------------------------------------------------------- */

export function MobilePhoneModel3D({ speed = 1 }: { speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const screenTex = useCanvasTexture(
    504,
    1120,
    (ctx, w, h) => {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2DD4BF';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('QuizMaster', w / 2, h / 2 - 20);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '24px monospace';
      ctx.fillText('Mobile App Preview', w / 2, h / 2 + 28);
    },
    '/images/projects/quizmaster.webp'
  );

  useFrame((state, dt) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += dt * 0.28 * speed;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.0 * speed) * 0.08;
  });

  return (
    <group ref={groupRef} scale={1.15}>
      {/* Titanium chassis */}
      <RoundedPart args={[1.08, 2.38, 0.12]} radius={0.14}>
        <meshStandardMaterial color="#2C3038" metalness={0.92} roughness={0.28} />
      </RoundedPart>

      {/* Side power & volume buttons */}
      <mesh position={[0.555, 0.35, 0]}>
        <boxGeometry args={[0.028, 0.26, 0.04]} />
        <meshStandardMaterial color="#4B5563" metalness={0.95} roughness={0.22} />
      </mesh>
      <mesh position={[0.555, 0.72, 0]}>
        <boxGeometry args={[0.028, 0.34, 0.04]} />
        <meshStandardMaterial color="#4B5563" metalness={0.95} roughness={0.22} />
      </mesh>

      {/* Bottom USB-C port & speaker slits */}
      <mesh position={[0, -1.19, 0]}>
        <boxGeometry args={[0.16, 0.015, 0.045]} />
        <meshStandardMaterial color="#090B0E" roughness={0.9} />
      </mesh>
      {[-0.24, -0.18, 0.18, 0.24].map((x) => (
        <mesh key={x} position={[x, -1.19, 0]}>
          <boxGeometry args={[0.028, 0.015, 0.032]} />
          <meshStandardMaterial color="#090B0E" roughness={0.9} />
        </mesh>
      ))}

      {/* Front bezel & real app screenshot display */}
      <RoundedPart args={[1.01, 2.31, 0.015]} radius={0.12} position={[0, 0, 0.056]}>
        <meshStandardMaterial color="#050608" roughness={0.25} metalness={0.2} />
      </RoundedPart>
      {screenTex && (
        <mesh position={[0, 0, 0.068]}>
          <planeGeometry args={[0.95, 2.12]} />
          <meshPhysicalMaterial
            map={screenTex}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissiveMap={screenTex}
            emissive="#ffffff"
            emissiveIntensity={0.28}
          />
        </mesh>
      )}

      {/* Rear matte glass back */}
      <RoundedPart args={[1.02, 2.32, 0.014]} radius={0.12} position={[0, 0, -0.058]}>
        <meshStandardMaterial color="#151922" roughness={0.42} metalness={0.4} />
      </RoundedPart>

      {/* Rear circular flagship camera island */}
      <group position={[0, 0.62, -0.075]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.31, 0.33, 0.045, 40]} />
          <meshStandardMaterial color="#1F242E" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.01]}>
          <cylinderGeometry args={[0.285, 0.285, 0.036, 40]} />
          <meshStandardMaterial color="#0B0D12" metalness={0.3} roughness={0.15} />
        </mesh>
        {/* Triple lenses */}
        {[
          [-0.1, 0.09],
          [0.1, 0.09],
          [0, -0.11],
        ].map(([lx, ly], i) => (
          <group key={i} position={[lx, ly, -0.032]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.072, 0.078, 0.02, 24]} />
              <meshStandardMaterial color="#475569" metalness={0.95} roughness={0.18} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.008]}>
              <cylinderGeometry args={[0.052, 0.052, 0.014, 24]} />
              <meshPhysicalMaterial
                color="#0F172A"
                roughness={0.05}
                metalness={0.2}
                clearcoat={1}
              />
            </mesh>
            <mesh position={[0.015, 0.015, -0.016]}>
              <sphereGeometry args={[0.012, 12, 12]} />
              <meshBasicMaterial color="#38BDF8" transparent opacity={0.65} />
            </mesh>
          </group>
        ))}
        {/* Flash LED */}
        <mesh position={[0.37, 0.08, 0.006]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.034, 0.034, 0.015, 16]} />
          <meshStandardMaterial color="#FEF3C7" emissive="#FDE68A" emissiveIntensity={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*          2. IoT & SEC — ESP32 + DHT11 Sensor + 16x2 LCD + 4-Ch Relay       */
/* -------------------------------------------------------------------------- */

export function IoTSensorStationModel3D({ speed = 1 }: { speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseLedRef = useRef<THREE.MeshStandardMaterial>(null);

  const lcdTex = useCanvasTexture(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0F766E';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let x = 0; x < w; x += 32) {
      ctx.strokeRect(x, 0, 32, h);
    }
    ctx.fillStyle = '#ECFDF5';
    ctx.font = 'bold 42px monospace';
    ctx.fillText('T:34C  H:40%', 26, 62);
    ctx.fillStyle = '#A7F3D0';
    ctx.font = 'bold 34px monospace';
    ctx.fillText('R1:ON  R4:ON', 26, 124);
  });

  const rfLabelTex = useCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ESP-WROOM', w / 2, h / 2 - 14);
    ctx.fillText('-32', w / 2, h / 2 + 22);
    ctx.font = '18px monospace';
    ctx.fillText('WiFi + BLE', w / 2, h / 2 + 58);
  });

  const pinOffsets = useMemo(() => Array.from({ length: 12 }, (_, i) => -0.44 + i * 0.08), []);

  const wireA = useMemo<[number, number, number][]>(
    () => [
      [-0.45, 0.14, 0.42],
      [-0.1, 0.34, 0.55],
      [0.35, 0.25, 0.48],
      [0.62, 0.12, 0.35],
    ],
    []
  );
  const wireB = useMemo<[number, number, number][]>(
    () => [
      [-0.55, 0.14, 0.12],
      [-0.2, 0.36, 0.08],
      [0.25, 0.32, -0.15],
      [0.52, 0.16, -0.34],
    ],
    []
  );
  const wireC = useMemo<[number, number, number][]>(
    () => [
      [-0.65, 0.14, -0.18],
      [-0.78, 0.35, -0.38],
      [-0.5, 0.36, -0.58],
      [-0.15, 0.28, -0.55],
    ],
    []
  );

  useFrame((state, dt) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.18 * speed;
    }
    if (pulseLedRef.current) {
      pulseLedRef.current.emissiveIntensity =
        1.1 + Math.sin(state.clock.elapsedTime * 5) * 0.65;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.22, 0]} rotation={[0.18, -0.5, 0]} scale={1.15}>
      {/* Matte prototyping baseplate */}
      <RoundedPart args={[2.7, 0.12, 1.9]} radius={0.04} position={[0, -0.06, 0]}>
        <meshStandardMaterial color="#181C24" roughness={0.62} metalness={0.35} />
      </RoundedPart>
      {/* 4 corner brass standoffs */}
      {[
        [-1.18, -0.78],
        [1.18, -0.78],
        [-1.18, 0.78],
        [1.18, 0.78],
      ].map(([sx, sz], i) => (
        <mesh key={i} position={[sx, 0.02, sz]}>
          <cylinderGeometry args={[0.04, 0.04, 0.06, 16]} />
          <meshStandardMaterial color="#D97706" metalness={0.95} roughness={0.25} />
        </mesh>
      ))}

      {/* ---- ESP32 DevKit Module (Left) ---- */}
      <group position={[-0.68, 0.05, 0.22]}>
        <RoundedPart args={[1.1, 0.045, 0.62]} radius={0.01}>
          <meshStandardMaterial color="#0A0D12" roughness={0.82} metalness={0.1} />
        </RoundedPart>
        {/* Brushed aluminum RF shield */}
        <mesh position={[-0.08, 0.065, 0]}>
          <boxGeometry args={[0.48, 0.08, 0.42]} />
          <meshStandardMaterial
            key={rfLabelTex ? 'rf-tex' : 'rf-plain'}
            map={rfLabelTex ?? undefined}
            color="#CBD5E1"
            metalness={0.9}
            roughness={0.28}
          />
        </mesh>
        {/* Gold PCB Wi-Fi Antenna meander */}
        <mesh position={[-0.43, 0.028, 0]}>
          <boxGeometry args={[0.18, 0.012, 0.38]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.22} />
        </mesh>
        {/* Micro-USB port */}
        <mesh position={[0.5, 0.055, 0]}>
          <boxGeometry args={[0.16, 0.07, 0.19]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.95} roughness={0.25} />
        </mesh>
        {/* EN & BOOT pushbuttons */}
        {[-0.14, 0.14].map((bz) => (
          <mesh key={bz} position={[0.32, 0.048, bz]}>
            <boxGeometry args={[0.07, 0.04, 0.07]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        {/* Power LED (blinking blue/cyan) */}
        <mesh position={[0.32, 0.035, 0]}>
          <boxGeometry args={[0.035, 0.02, 0.025]} />
          <meshStandardMaterial
            ref={pulseLedRef}
            color="#38BDF8"
            emissive="#38BDF8"
            emissiveIntensity={1.4}
          />
        </mesh>
        {/* Gold header pins */}
        {pinOffsets.map((px, i) => (
          <group key={i}>
            <mesh position={[px, 0.06, 0.27]}>
              <boxGeometry args={[0.02, 0.1, 0.02]} />
              <meshStandardMaterial color="#F59E0B" metalness={1} roughness={0.2} />
            </mesh>
            <mesh position={[px, 0.06, -0.27]}>
              <boxGeometry args={[0.02, 0.1, 0.02]} />
              <meshStandardMaterial color="#F59E0B" metalness={1} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ---- DHT11 Blue Temperature & Humidity Sensor (Front Right) ---- */}
      <group position={[0.78, 0.28, 0.42]}>
        {/* Signature perforated blue casing */}
        <RoundedPart args={[0.42, 0.52, 0.2]} radius={0.022}>
          <meshStandardMaterial color="#0EA5E9" roughness={0.38} metalness={0.05} />
        </RoundedPart>
        {/* Front grille slots */}
        {[-0.12, -0.04, 0.04, 0.12].map((gy) => (
          <mesh key={gy} position={[0, gy, 0.104]}>
            <boxGeometry args={[0.3, 0.038, 0.014]} />
            <meshStandardMaterial color="#0C4A6E" roughness={0.7} />
          </mesh>
        ))}
        {/* 3 metal sensor pins */}
        {[-0.1, 0, 0.1].map((px) => (
          <mesh key={px} position={[px, -0.28, 0]}>
            <boxGeometry args={[0.025, 0.18, 0.02]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.95} roughness={0.2} />
          </mesh>
        ))}
      </group>

      {/* ---- 16x2 I2C Character LCD Module (Back Left) ---- */}
      <group position={[-0.28, 0.34, -0.58]} rotation={[-0.36, 0, 0]}>
        <RoundedPart args={[1.38, 0.62, 0.06]} radius={0.01}>
          <meshStandardMaterial color="#064E3B" roughness={0.72} metalness={0.1} />
        </RoundedPart>
        {/* Dark bezel frame */}
        <RoundedPart args={[1.22, 0.46, 0.08]} radius={0.012} position={[0, 0, 0.04]}>
          <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.2} />
        </RoundedPart>
        {/* Glowing green-teal LCD panel */}
        {lcdTex && (
          <mesh position={[0, 0, 0.084]}>
            <planeGeometry args={[1.08, 0.34]} />
            <meshBasicMaterial map={lcdTex} />
          </mesh>
        )}
      </group>

      {/* ---- 4-Channel Blue Relay Module (Back Right) ---- */}
      <group position={[0.72, 0.08, -0.35]}>
        <RoundedPart args={[0.98, 0.04, 0.72]} radius={0.01}>
          <meshStandardMaterial color="#1E293B" roughness={0.75} metalness={0.1} />
        </RoundedPart>
        {/* 4 bright-blue SRD-05VDC relay cubes */}
        {[-0.32, -0.11, 0.11, 0.32].map((rx, idx) => (
          <group key={rx} position={[rx, 0.14, -0.05]}>
            <RoundedPart args={[0.17, 0.24, 0.3]} radius={0.012}>
              <meshStandardMaterial color="#2563EB" roughness={0.35} metalness={0.05} />
            </RoundedPart>
            {/* Status LED (Relay 1 & 4 active!) */}
            <mesh position={[0, -0.1, 0.25]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshStandardMaterial
                color={idx === 0 || idx === 3 ? '#22C55E' : '#334155'}
                emissive={idx === 0 || idx === 3 ? '#22C55E' : '#000000'}
                emissiveIntensity={idx === 0 || idx === 3 ? 1.8 : 0}
              />
            </mesh>
          </group>
        ))}
        {/* Green screw terminal block strip */}
        <mesh position={[0, 0.09, -0.28]}>
          <boxGeometry args={[0.88, 0.14, 0.12]} />
          <meshStandardMaterial color="#16A34A" roughness={0.45} metalness={0.05} />
        </mesh>
      </group>

      {/* Colored curved jumper wires */}
      <JumperWire points={wireA} color="#F59E0B" />
      <JumperWire points={wireB} color="#2DD4BF" />
      <JumperWire points={wireC} color="#EF4444" />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*          3. WEB & CLOUD — Developer Laptop + Compact Server Node           */
/* -------------------------------------------------------------------------- */

export function LaptopServerModel3D({ speed = 1 }: { speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const led1Ref = useRef<THREE.MeshStandardMaterial>(null);

  const screenTex = useCanvasTexture(640, 400, (ctx, w, h) => {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);
    // Window chrome
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, w, 34);
    ['#EF4444', '#F59E0B', '#22C55E'].forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(22 + i * 20, 17, 6, 0, Math.PI * 2);
      ctx.fill();
    });
    // Code lines
    const lines = [
      { c: '#818CF8', x: 28, w: 140 },
      { c: '#38BDF8', x: 48, w: 220 },
      { c: '#2DD4BF', x: 48, w: 180 },
      { c: '#F59E0B', x: 68, w: 160 },
      { c: '#94A3B8', x: 48, w: 120 },
      { c: '#818CF8', x: 28, w: 190 },
      { c: '#34D399', x: 48, w: 240 },
      { c: '#38BDF8', x: 28, w: 150 },
    ];
    lines.forEach((l, i) => {
      ctx.fillStyle = l.c;
      ctx.beginPath();
      ctx.roundRect(l.x, 60 + i * 36, l.w, 12, 4);
      ctx.fill();
    });
    // Right live metrics panel
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(360, 56, 252, 310, 14);
    ctx.fill();
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(382, 260);
    ctx.lineTo(426, 210);
    ctx.lineTo(476, 232);
    ctx.lineTo(526, 150);
    ctx.lineTo(588, 124);
    ctx.stroke();
    ctx.fillStyle = '#F1F5F9';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('API: 200 OK', 384, 96);
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('99.9% UP', 384, 330);
  });

  const kbTex = useCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1F242E';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0F131A';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 13; c++) {
        const kw = r === 4 && c === 5 ? 110 : 32;
        if (r === 4 && c > 5 && c < 8) continue;
        ctx.beginPath();
        ctx.roundRect(14 + c * 37, 16 + r * 44, kw, 34, 5);
        ctx.fill();
      }
    }
  });

  useFrame((state, dt) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.16 * speed;
      groupRef.current.position.y = -0.35 + Math.sin(state.clock.elapsedTime * 0.9 * speed) * 0.05;
    }
    if (led1Ref.current) {
      led1Ref.current.emissiveIntensity =
        1.0 + Math.sin(state.clock.elapsedTime * 6) * 0.8;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.14, -0.45, 0]} scale={1.08}>
      {/* Developer Laptop */}
      <group position={[-0.38, 0, 0]}>
        {/* Aluminum unibody base */}
        <RoundedPart args={[2.1, 0.08, 1.4]} radius={0.025}>
          <meshStandardMaterial color="#64748B" metalness={0.88} roughness={0.28} />
        </RoundedPart>
        {/* Keyboard well */}
        {kbTex && (
          <mesh position={[0, 0.042, -0.14]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.82, 0.78]} />
            <meshStandardMaterial map={kbTex} roughness={0.6} metalness={0.1} />
          </mesh>
        )}
        {/* Trackpad */}
        <mesh position={[0, 0.042, 0.44]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.64, 0.36]} />
          <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.25} />
        </mesh>

        {/* Display lid tilted open */}
        <group position={[0, 0.04, -0.68]} rotation={[-0.28, 0, 0]}>
          <RoundedPart args={[2.1, 1.38, 0.055]} radius={0.025} position={[0, 0.69, 0]}>
            <meshStandardMaterial color="#475569" metalness={0.88} roughness={0.26} />
          </RoundedPart>
          <mesh position={[0, 0.69, 0.029]}>
            <planeGeometry args={[2.0, 1.28]} />
            <meshStandardMaterial color="#090B0E" roughness={0.2} />
          </mesh>
          {screenTex && (
            <mesh position={[0, 0.69, 0.032]}>
              <planeGeometry args={[1.92, 1.18]} />
              <meshStandardMaterial
                map={screenTex}
                emissiveMap={screenTex}
                emissive="#ffffff"
                emissiveIntensity={0.42}
                roughness={0.15}
              />
            </mesh>
          )}
        </group>
      </group>

      {/* Compact Cloud Server Node beside laptop */}
      <group position={[1.18, 0.56, -0.25]}>
        <RoundedPart args={[0.58, 1.2, 0.78]} radius={0.025}>
          <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.34} />
        </RoundedPart>
        {/* Drive bays / vents */}
        {[-0.36, -0.12, 0.12, 0.36].map((by, idx) => (
          <group key={by} position={[0, by, 0.395]}>
            <mesh>
              <boxGeometry args={[0.46, 0.15, 0.02]} />
              <meshStandardMaterial color="#0F172A" metalness={0.4} roughness={0.6} />
            </mesh>
            <mesh position={[-0.18, 0, 0.015]}>
              <sphereGeometry args={[0.018, 10, 10]} />
              <meshStandardMaterial
                ref={idx === 0 ? led1Ref : undefined}
                color={idx === 3 ? '#38BDF8' : '#34D399'}
                emissive={idx === 3 ? '#38BDF8' : '#34D399'}
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*          4. AI & DATA — Dual-Fan AI Compute GPU / Tensor Card              */
/* -------------------------------------------------------------------------- */

function CoolingFan({ position, speed }: { position: [number, number, number]; speed: number }) {
  const bladesRef = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    if (bladesRef.current) {
      bladesRef.current.rotation.z -= dt * 6.5 * speed;
    }
  });

  return (
    <group position={position}>
      {/* Outer recessed ring */}
      <mesh>
        <torusGeometry args={[0.38, 0.028, 12, 36]} />
        <meshStandardMaterial color="#38BDF8" metalness={0.9} roughness={0.22} />
      </mesh>
      {/* Spinning hub + 9 blades */}
      <group ref={bladesRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.04, 24]} />
          <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.25} />
        </mesh>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, 0, a]}>
              <mesh position={[0.23, 0, 0]} rotation={[0.45, 0, 0]}>
                <boxGeometry args={[0.24, 0.075, 0.014]} />
                <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export function GpuTensorModel3D({ speed = 1 }: { speed?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const backplateTex = useCanvasTexture(640, 280, (ctx, w, h) => {
    ctx.fillStyle = '#141821';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('AI // TENSOR ACCELERATOR', 44, 72);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('PYTORCH · RAG', 44, 152);
    ctx.fillStyle = '#64748B';
    ctx.font = '20px monospace';
    ctx.fillText('PARALLEL COMPUTE MODULE', 44, 210);
  });

  useFrame((state, dt) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.24 * speed;
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.9 * speed) * 0.07;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.15, -0.35, 0.05]} scale={1.1}>
      {/* Main anodized GPU shroud */}
      <RoundedPart args={[2.35, 1.05, 0.36]} radius={0.045}>
        <meshStandardMaterial color="#1E232E" metalness={0.86} roughness={0.28} />
      </RoundedPart>

      {/* Dual spinning cooling fans */}
      <CoolingFan position={[-0.58, 0, 0.185]} speed={speed} />
      <CoolingFan position={[0.58, 0, 0.185]} speed={speed} />

      {/* Top cyan accent LED strip */}
      <mesh position={[0, 0.525, 0.08]}>
        <boxGeometry args={[1.4, 0.032, 0.05]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
      </mesh>

      {/* Copper / amber heatpipes visible along top edge */}
      {[-0.08, 0, 0.08].map((z) => (
        <mesh key={z} position={[0, 0.535, z - 0.04]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 2.05, 16]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.22} />
        </mesh>
      ))}

      {/* Gold PCIe edge connector fingers along bottom */}
      <mesh position={[-0.25, -0.57, -0.02]}>
        <boxGeometry args={[1.25, 0.11, 0.04]} />
        <meshStandardMaterial color="#D97706" metalness={0.95} roughness={0.22} />
      </mesh>

      {/* Metal IO Bracket on left side */}
      <mesh position={[-1.2, -0.06, 0]}>
        <boxGeometry args={[0.06, 1.28, 0.42]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.95} roughness={0.25} />
      </mesh>

      {/* Backplate with stencil */}
      {backplateTex && (
        <mesh position={[0, 0, -0.184]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[2.22, 0.94]} />
          <meshStandardMaterial map={backplateTex} roughness={0.38} metalness={0.7} />
        </mesh>
      )}
    </group>
  );
}
