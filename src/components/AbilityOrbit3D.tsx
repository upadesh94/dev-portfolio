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
import { RoundedBoxGeometry, RoomEnvironment } from 'three-stdlib';
import CameraControls from 'camera-controls';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useInView, useReducedMotion } from 'motion/react';
import { ABILITY_PILLARS, AbilityPillar } from '../data/portfolioData';
import { ArchitecturalCore } from './TechSculptures';
import {
  GpuTensorModel3D,
  IoTSensorStationModel3D,
  LaptopServerModel3D,
  MobilePhoneModel3D,
} from './DomainModels3D';
import { useTheme } from '../context/ThemeContext';
import { getDeviceTier } from '../utils/deviceTier';
import { usePageVisible } from '../utils/usePageVisible';

CameraControls.install({ THREE });

/* -------------------------------------------------------------------------- */
/*                                GLSL SHADERS                                */
/* -------------------------------------------------------------------------- */

const FLOWFIELD_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FLOWFIELD_FRAGMENT = `
  precision mediump float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec3 uAccent;
  uniform float uDark;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec2 uv = vUv;
    float d = length(uv - uMouse);
    float ripple = exp(-d * 4.2) * 0.16 * sin(d * 18.0 - uTime * 2.2);
    float n1 = noise(uv * 4.0 + vec2(uTime * 0.16, -uTime * 0.1) + ripple);
    float n2 = noise(uv * 7.0 - vec2(uTime * 0.14, uTime * 0.18) + n1 * 0.7);
    float field = smoothstep(0.32, 0.86, n1 * 0.55 + n2 * 0.45);

    float radialMask = smoothstep(0.62, 0.08, length(uv - 0.5));
    float alpha = field * radialMask * (uDark > 0.5 ? 0.24 : 0.18);
    gl_FragColor = vec4(uAccent, alpha);
  }
`;

const HOLO_CARD_VERTEX = `
  varying vec2 vUv;
  varying float vWave;
  uniform float uTime;
  uniform float uHover;
  uniform vec2 uMouse;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float dist = distance(uv, uMouse);
    float ripple = sin(dist * 16.0 - uTime * 4.5) * exp(-dist * 3.5);
    float ambient = sin(uv.x * 5.0 + uTime * 1.4) * cos(uv.y * 4.0 - uTime * 1.1) * 0.025;
    float zOffset = ambient + ripple * (0.04 + uHover * 0.09);
    pos.z += zOffset;
    vWave = zOffset;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const HOLO_CARD_FRAGMENT = `
  precision highp float;
  varying vec2 vUv;
  varying float vWave;
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform vec2 uMouse;
  uniform vec3 uAccent;

  float roundedBoxSDF(vec2 centerPos, vec2 size, float radius) {
    return length(max(abs(centerPos) - size + radius, 0.0)) - radius;
  }

  void main() {
    vec2 uv = vUv;
    float dist = distance(uv, uMouse);
    vec2 dir = normalize(uv - uMouse + 0.0001);
    float strength = (0.004 + uHover * 0.016) * exp(-dist * 2.8);

    // Liquid UV wave + RGB chromatic dispersion on hover/motion
    vec2 liquidUv = uv + vec2(
      sin(uv.y * 10.0 + uTime * 2.0) * 0.003 * (1.0 + uHover * 2.0),
      cos(uv.x * 9.0 - uTime * 1.8) * 0.003 * (1.0 + uHover * 2.0)
    );

    float r = texture2D(uTexture, liquidUv + dir * strength * 1.35).r;
    float g = texture2D(uTexture, liquidUv).g;
    float b = texture2D(uTexture, liquidUv - dir * strength * 1.35).b;
    vec3 texColor = vec3(r, g, b);

    // Subtle specular sheen from wave displacement
    texColor += uAccent * max(0.0, vWave) * 1.8;

    // Rounded corner SDF mask + crisp 1px accent rim
    vec2 p = (uv - 0.5) * vec2(1.6, 1.0);
    float sdf = roundedBoxSDF(p, vec2(0.77, 0.47), 0.06);
    float alpha = 1.0 - smoothstep(-0.006, 0.006, sdf);
    float border = smoothstep(0.016, 0.0, abs(sdf)) * (0.45 + uHover * 0.45);

    vec3 finalColor = mix(texColor, uAccent, border);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(finalColor, alpha * 0.96);
  }
`;

const CORE_ORB_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisp;
  uniform float uTime;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    float disp = sin(position.x * 4.5 + uTime * 1.6) *
                 cos(position.y * 4.5 - uTime * 1.3) *
                 sin(position.z * 4.5 + uTime * 1.1) * 0.085;
    vDisp = disp;
    vec3 displaced = position + normal * disp;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_ORB_FRAGMENT = `
  precision mediump float;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisp;
  uniform vec3 uAccent;
  uniform float uDark;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(0.0, dot(N, V)), 2.4);

    vec3 baseCol = uDark > 0.5 ? vec3(0.08, 0.10, 0.16) : vec3(0.18, 0.22, 0.30);
    vec3 col = mix(baseCol, uAccent, fresnel * 0.88 + max(0.0, vDisp) * 2.5);
    col += vec3(1.0) * pow(fresnel, 4.0) * 0.45;
    gl_FragColor = vec4(col, 0.92);
  }
`;

/* -------------------------------------------------------------------------- */
/*                   DOMAIN SCHEMATIC / IMAGE TEXTURE BUILDER                 */
/* -------------------------------------------------------------------------- */

const DOMAIN_IMAGE_MAP: Record<string, string | undefined> = {
  mobile: '/images/projects/quizmaster.webp',
  'iot-security': '/images/projects/home-automation.webp',
};

function drawDomainCanvas(
  canvas: HTMLCanvasElement,
  pillar: AbilityPillar,
  accentHex: string,
  isDark: boolean,
  loadedPhoto?: HTMLImageElement
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  // Base surface
  ctx.fillStyle = isDark ? '#0D1017' : '#F4F6FA';
  ctx.fillRect(0, 0, w, h);

  // Architectural micro-grid
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Accent radial aura
  const grad = ctx.createRadialGradient(w * 0.72, h * 0.45, 20, w * 0.72, h * 0.45, 260);
  grad.addColorStop(0, `${accentHex}38`);
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Header index tag
  ctx.fillStyle = accentHex;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`// ${pillar.shortTitle.toUpperCase()}`, 36, 48);

  ctx.fillStyle = isDark ? '#F1F5F9' : '#0F172A';
  ctx.font = '700 32px "Syne", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(pillar.shortTitle, 36, 90);

  ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
  ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(pillar.tagline.slice(0, 44), 36, 122);

  // Left side: crisp skill tags rendered directly in texture
  const skills = pillar.skills.slice(0, 4);
  skills.forEach((s, i) => {
    const py = 160 + i * 50;
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.05)';
    ctx.strokeStyle = i === 0 ? accentHex : isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(36, py, 270, 38, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDark ? '#F1F5F9' : '#0F172A';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(s.name, 52, py + 24);
  });

  // Right side: either real project screenshot OR crisp domain schematic graphic
  const rx = 350;
  const ry = 46;
  const rw = 250;
  const rh = 310;

  if (loadedPhoto) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rx + 45, ry, 160, rh, 22);
    ctx.clip();
    ctx.drawImage(loadedPhoto, rx + 45, ry, 160, rh);
    ctx.restore();

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(rx + 45, ry, 160, rh, 22);
    ctx.stroke();
  } else if (pillar.id === 'ai-ds') {
    // Neural Network Topology Graphic
    const layers = [
      [110, 175, 240, 305],
      [90, 155, 220, 285, 340],
      [140, 210, 280],
    ];
    const xs = [rx + 36, rx + 128, rx + 218];

    ctx.strokeStyle = `${accentHex}55`;
    ctx.lineWidth = 1.4;
    for (let l = 0; l < layers.length - 1; l++) {
      for (const y1 of layers[l]) {
        for (const y2 of layers[l + 1]) {
          ctx.beginPath();
          ctx.moveTo(xs[l], y1);
          ctx.lineTo(xs[l + 1], y2);
          ctx.stroke();
        }
      }
    }
    layers.forEach((col, l) => {
      col.forEach((ny) => {
        ctx.fillStyle = isDark ? '#0D1017' : '#FFFFFF';
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(xs[l], ny, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    });
  } else {
    // Web & Cloud Mesh Topology Graphic
    const cx = rx + rw / 2;
    const cy = ry + rh / 2 + 10;
    const nodes = Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return { x: cx + Math.cos(a) * 86, y: cy + Math.sin(a) * 86 };
    });

    ctx.strokeStyle = `${accentHex}66`;
    ctx.lineWidth = 1.5;
    nodes.forEach((n, i) => {
      const next = nodes[(i + 1) % nodes.length];
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(next.x, next.y);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(n.x, n.y);
      ctx.stroke();
    });

    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();

    nodes.forEach((n) => {
      ctx.fillStyle = isDark ? '#0D1017' : '#FFFFFF';
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }
}

/* -------------------------------------------------------------------------- */
/*                              3D SCENE COMPONENTS                           */
/* -------------------------------------------------------------------------- */

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = RoomEnvironment();
    const envTex = pmrem.fromScene(envScene, 0.04).texture;
    scene.environment = envTex;

    return () => {
      scene.environment = null;
      envTex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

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
  focusCenter: boolean;
}

function DemandInvalidator({ triggerKey }: { triggerKey: string }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    invalidate();
  }, [triggerKey, invalidate]);
  return null;
}

function CameraRig({ activePillar, resetSignal, focusCenter }: CameraRigProps) {
  const { camera, gl, size, invalidate } = useThree();
  const controlsRef = useRef<CameraControls | null>(null);

  useEffect(() => {
    const controls = new CameraControls(camera, gl.domElement);
    controls.dollyToCursor = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 10;
    controls.smoothTime = 0.55;
    controls.mouseButtons.right = CameraControls.ACTION.NONE;
    // Never hijack mouse wheel or two-finger vertical scrolling over the 3D viewport
    controls.mouseButtons.wheel = CameraControls.ACTION.NONE;
    controls.touches.one = CameraControls.ACTION.TOUCH_ROTATE;
    controls.touches.two = CameraControls.ACTION.NONE;

    const requestRender = () => invalidate();
    controls.addEventListener('update', requestRender);
    controls.addEventListener('control', requestRender);
    controlsRef.current = controls;

    return () => {
      controls.removeEventListener('update', requestRender);
      controls.removeEventListener('control', requestRender);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl, invalidate]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (focusCenter) {
      const dist = size.width < 520 ? 6.4 : 5.0;
      const elevation = activePillar.id === 'iot-security' ? 1.55 : activePillar.id === 'web-cloud' ? 0.95 : 0.45;
      controls.setLookAt(0, elevation, dist, 0, 0, 0, true);
      invalidate();
      return;
    }
    const [nx, ny, nz] = activePillar.nodePosition;
    const camPos = new THREE.Vector3(nx * 0.55, ny * 0.45 + 0.55, nz * 0.45 + 5.8);
    controls.setLookAt(camPos.x, camPos.y, camPos.z, nx * 0.15, ny * 0.12, 0, true);
    invalidate();
  }, [activePillar, focusCenter, size.width, invalidate]);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (focusCenter) {
      const dist = size.width < 520 ? 6.4 : 5.0;
      const elevation = activePillar.id === 'iot-security' ? 1.55 : activePillar.id === 'web-cloud' ? 0.95 : 0.45;
      controlsRef.current?.setLookAt(0, elevation, dist, 0, 0, 0, true);
    } else {
      controlsRef.current?.setLookAt(0, 0.7, 6.2, 0, 0, 0, true);
    }
    invalidate();
  }, [resetSignal, focusCenter, activePillar.id, size.width, invalidate]);

  useFrame((_, delta) => {
    if (controlsRef.current?.update(Math.min(delta, 0.05))) {
      invalidate();
    }
  });

  return null;
}

function NoiseFlowfieldPlane({
  accentHex,
  isDark,
}: {
  accentHex: string;
  isDark: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const pointerTarget = useRef(new THREE.Vector2(0.5, 0.5));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uAccent: { value: new THREE.Color(accentHex) },
      uDark: { value: isDark ? 1.0 : 0.0 },
    }),
    []
  );

  useEffect(() => {
    uniforms.uAccent.value.set(accentHex);
    uniforms.uDark.value = isDark ? 1.0 : 0.0;
  }, [accentHex, isDark, uniforms]);

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    pointerTarget.current.set(state.pointer.x * 0.5 + 0.5, state.pointer.y * 0.5 + 0.5);
    matRef.current.uniforms.uMouse.value.lerp(pointerTarget.current, 0.08);
  });

  return (
    <mesh position={[0, 0, -2.8]}>
      <planeGeometry args={[12, 9, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={FLOWFIELD_VERTEX}
        fragmentShader={FLOWFIELD_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Floating 3D GLSL Hologram Card + Vertex-Displaced Organic Core
 */
function HologramShowcase({
  activePillar,
  accentHex,
  isDark,
  orbitSpeed,
}: {
  activePillar: AbilityPillar;
  accentHex: string;
  isDark: boolean;
  orbitSpeed: number;
}) {
  const cardGroupRef = useRef<THREE.Group>(null);
  const coreMatRef = useRef<THREE.ShaderMaterial>(null);
  const cardMatRef = useRef<THREE.ShaderMaterial>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  const hoverTarget = useRef(0);
  const mouseTarget = useRef(new THREE.Vector2(0.5, 0.5));
  const maxScrollRef = useRef(1);
  const invalidate = useThree((s) => s.invalidate);

  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  // Cache total scrollable height to avoid forced layout reads (scrollHeight) inside useFrame
  useEffect(() => {
    const updateMaxScroll = () => {
      maxScrollRef.current = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };
    updateMaxScroll();
    window.addEventListener('resize', updateMaxScroll, { passive: true });
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateMaxScroll);
      ro.observe(document.body);
    }
    return () => {
      window.removeEventListener('resize', updateMaxScroll);
      ro?.disconnect();
    };
  }, []);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAccent: { value: new THREE.Color(accentHex) },
      uDark: { value: isDark ? 1.0 : 0.0 },
    }),
    []
  );

  const cardUniforms = useMemo(
    () => ({
      uTexture: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uHover: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uAccent: { value: new THREE.Color(accentHex) },
    }),
    []
  );

  // StrictMode-safe CanvasTexture generation + optional project photo compositing
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 400;
    drawDomainCanvas(canvas, activePillar, accentHex, isDark);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    cardUniforms.uTexture.value = tex;
    setTexture(tex);

    let cancelled = false;
    const photoUrl = DOMAIN_IMAGE_MAP[activePillar.id];
    if (photoUrl) {
      const img = new Image();
      img.onload = () => {
        if (cancelled) return;
        drawDomainCanvas(canvas, activePillar, accentHex, isDark, img);
        tex.needsUpdate = true;
      };
      img.src = photoUrl;
    }

    return () => {
      cancelled = true;
      tex.dispose();
      setTexture(null);
    };
  }, [activePillar, accentHex, isDark, cardUniforms]);

  useEffect(() => {
    coreUniforms.uAccent.value.set(accentHex);
    coreUniforms.uDark.value = isDark ? 1.0 : 0.0;
    cardUniforms.uAccent.value.set(accentHex);
  }, [accentHex, isDark, coreUniforms, cardUniforms]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * orbitSpeed;
    const scrollProgress = Math.min(1, window.scrollY / maxScrollRef.current);

    if (coreMatRef.current) {
      coreMatRef.current.uniforms.uTime.value = t;
    }
    if (cardMatRef.current) {
      cardMatRef.current.uniforms.uTime.value = t;
      cardMatRef.current.uniforms.uHover.value = THREE.MathUtils.lerp(
        cardMatRef.current.uniforms.uHover.value,
        hoverTarget.current,
        0.1
      );
      cardMatRef.current.uniforms.uMouse.value.lerp(mouseTarget.current, 0.14);
    }

    if (cardGroupRef.current) {
      cardGroupRef.current.position.y = Math.sin(t * 1.1) * 0.08;
      cardGroupRef.current.rotation.y = Math.sin(t * 0.45) * 0.08;
      const s = 1 - scrollProgress * 0.06;
      cardGroupRef.current.scale.setScalar(s);
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.35;
      ring1Ref.current.rotation.x = Math.PI / 2.2 + Math.sin(t * 0.4) * 0.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.25;
      ring2Ref.current.rotation.y = t * 0.2;
    }
  });

  return (
    <group>
      {/* Background GLSL Vertex-Displaced Organic Orb */}
      <mesh position={[0, 0, -0.85]}>
        <icosahedronGeometry args={[0.92, 5]} />
        <shaderMaterial
          ref={coreMatRef}
          vertexShader={CORE_ORB_VERTEX}
          fragmentShader={CORE_ORB_FRAGMENT}
          uniforms={coreUniforms}
          transparent
        />
      </mesh>

      {/* Tilted Gyroscope Orbit Rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.95, 0.014, 12, 84]} />
        <meshBasicMaterial color={accentHex} transparent opacity={0.35} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 3.2, 0.4, 0]}>
        <torusGeometry args={[2.55, 0.01, 12, 96]} />
        <meshBasicMaterial
          color={isDark ? '#94A3B8' : '#64748B'}
          transparent
          opacity={0.22}
        />
      </mesh>

      {/* Centerpiece 3D GLSL Liquid-Displacement Image Card */}
      {texture && (
        <group ref={cardGroupRef} position={[0, 0, 0.25]}>
          <mesh
            onPointerOver={() => {
              hoverTarget.current = 1;
              document.body.style.cursor = 'pointer';
              invalidate();
            }}
            onPointerOut={() => {
              hoverTarget.current = 0;
              document.body.style.cursor = 'default';
              invalidate();
            }}
            onPointerMove={(e) => {
              if (e.uv) {
                mouseTarget.current.copy(e.uv);
                invalidate();
              }
            }}
          >
            <planeGeometry args={[2.56, 1.6, 36, 24]} />
            <shaderMaterial
              ref={cardMatRef}
              vertexShader={HOLO_CARD_VERTEX}
              fragmentShader={HOLO_CARD_FRAGMENT}
              uniforms={cardUniforms}
              transparent
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

interface PillarNodeProps {
  pillar: AbilityPillar;
  isActive: boolean;
  isDark: boolean;
  orbitSpeed: number;
  showConduit: boolean;
  positionScale?: number;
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
  const [bodyGeo, setBodyGeo] = useState<RoundedBoxGeometry | null>(null);

  useEffect(() => {
    let geo: RoundedBoxGeometry | null = null;
    if (pillar.id === 'mobile') {
      geo = new RoundedBoxGeometry(0.28, 0.48, 0.06, 3, 0.04);
    } else if (pillar.id === 'ai-ds') {
      geo = new RoundedBoxGeometry(0.4, 0.4, 0.06, 3, 0.03);
    } else if (pillar.id === 'web-cloud') {
      geo = new RoundedBoxGeometry(0.46, 0.3, 0.03, 2, 0.02);
    } else if (pillar.id === 'iot-security') {
      geo = new RoundedBoxGeometry(0.46, 0.3, 0.04, 2, 0.02);
    }
    setBodyGeo(geo);
    return () => {
      geo?.dispose();
      setBodyGeo(null);
    };
  }, [pillar.id]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y = t * (isActive ? 0.95 : 0.45);
      meshRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    }
  });

  const scale = isActive ? 1.25 : 0.92;
  const nodeColor = isDark ? pillar.accentColor : pillar.lightAccentColor;

  return (
    <group scale={scale} ref={meshRef}>
      {/* AI & Data — Miniature AI Processor / Tensor Chip */}
      {pillar.id === 'ai-ds' && bodyGeo && (
        <group>
          {/* Dark silicon substrate */}
          <mesh geometry={bodyGeo}>
            <meshStandardMaterial color="#0F172A" roughness={0.35} metalness={0.78} />
          </mesh>
          {/* Glowing center neural die */}
          <mesh position={[0, 0, 0.038]}>
            <boxGeometry args={[0.2, 0.2, 0.026]} />
            <meshStandardMaterial
              color={nodeColor}
              emissive={nodeColor}
              emissiveIntensity={isActive ? 0.85 : 0.35}
              roughness={0.22}
              metalness={0.65}
            />
          </mesh>
          {/* Inner core recess */}
          <mesh position={[0, 0, 0.053]}>
            <boxGeometry args={[0.09, 0.09, 0.01]} />
            <meshStandardMaterial color="#0F172A" roughness={0.3} metalness={0.9} />
          </mesh>
          {/* Gold IC pins along all 4 edges */}
          {[-0.12, -0.04, 0.04, 0.12].map((o) => (
            <group key={o}>
              <mesh position={[o, 0.225, 0]}>
                <boxGeometry args={[0.026, 0.06, 0.02]} />
                <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.22} />
              </mesh>
              <mesh position={[o, -0.225, 0]}>
                <boxGeometry args={[0.026, 0.06, 0.02]} />
                <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.22} />
              </mesh>
              <mesh position={[0.225, o, 0]}>
                <boxGeometry args={[0.06, 0.026, 0.02]} />
                <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.22} />
              </mesh>
              <mesh position={[-0.225, o, 0]}>
                <boxGeometry args={[0.06, 0.026, 0.02]} />
                <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.22} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Web & Cloud — Miniature Open Laptop / Browser */}
      {pillar.id === 'web-cloud' && bodyGeo && (
        <group position={[0, -0.04, 0]}>
          {/* Display lid */}
          <group position={[0, 0.11, -0.09]} rotation={[-0.22, 0, 0]}>
            <mesh geometry={bodyGeo}>
              <meshStandardMaterial color="#1E293B" roughness={0.28} metalness={0.85} />
            </mesh>
            {/* Glowing browser screen */}
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.4, 0.24]} />
              <meshBasicMaterial color={nodeColor} transparent opacity={isActive ? 0.92 : 0.6} />
            </mesh>
            {/* Browser window top bar */}
            <mesh position={[0, 0.092, 0.021]}>
              <planeGeometry args={[0.4, 0.052]} />
              <meshBasicMaterial color="#0F172A" />
            </mesh>
            {/* Traffic-light window dots */}
            {[
              [-0.16, '#EF4444'],
              [-0.125, '#F59E0B'],
              [-0.09, '#22C55E'],
            ].map(([dx, col]) => (
              <mesh key={String(dx)} position={[Number(dx), 0.092, 0.024]}>
                <circleGeometry args={[0.012, 10]} />
                <meshBasicMaterial color={String(col)} />
              </mesh>
            ))}
          </group>
          {/* Laptop aluminum base */}
          <mesh position={[0, -0.04, 0.06]}>
            <boxGeometry args={[0.48, 0.032, 0.3]} />
            <meshStandardMaterial color="#475569" roughness={0.28} metalness={0.88} />
          </mesh>
          {/* Keyboard inset */}
          <mesh position={[0, -0.022, 0.04]}>
            <boxGeometry args={[0.38, 0.008, 0.16]} />
            <meshStandardMaterial color="#0F172A" roughness={0.6} metalness={0.2} />
          </mesh>
        </group>
      )}

      {/* Mobile Apps — Miniature Smartphone */}
      {pillar.id === 'mobile' && bodyGeo && (
        <group>
          <mesh geometry={bodyGeo}>
            <meshStandardMaterial color="#1E293B" roughness={0.25} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0, 0.033]}>
            <planeGeometry args={[0.22, 0.4]} />
            <meshBasicMaterial color={nodeColor} transparent opacity={isActive ? 0.95 : 0.6} />
          </mesh>
          {/* Top speaker / punch-hole pill */}
          <mesh position={[0, 0.175, 0.036]}>
            <planeGeometry args={[0.06, 0.014]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          {/* Rear camera module */}
          <mesh position={[0, 0.1, -0.034]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.062, 0.066, 0.014, 20]} />
            <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.8} />
          </mesh>
        </group>
      )}

      {/* IoT & Sec — Miniature ESP32 + DHT11 Sensor Board */}
      {pillar.id === 'iot-security' && bodyGeo && (
        <group>
          {/* Dark matte PCB */}
          <mesh geometry={bodyGeo}>
            <meshStandardMaterial color="#0F172A" roughness={0.78} metalness={0.18} />
          </mesh>
          {/* Gold PCB Wi-Fi antenna */}
          <mesh position={[-0.175, 0, 0.025]}>
            <boxGeometry args={[0.065, 0.18, 0.012]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.22} />
          </mesh>
          {/* Brushed aluminum RF shield */}
          <mesh position={[-0.03, 0.01, 0.038]}>
            <boxGeometry args={[0.17, 0.16, 0.038]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.28} />
          </mesh>
          {/* Blue DHT11-style mini sensor block */}
          <mesh position={[0.145, 0.02, 0.048]}>
            <boxGeometry args={[0.11, 0.14, 0.055]} />
            <meshStandardMaterial color="#0EA5E9" roughness={0.38} metalness={0.1} />
          </mesh>
          {/* Active glowing status LED */}
          <mesh position={[0.145, -0.08, 0.032]}>
            <sphereGeometry args={[0.024, 12, 12]} />
            <meshStandardMaterial
              color={nodeColor}
              emissive={nodeColor}
              emissiveIntensity={isActive ? 1.4 : 0.6}
            />
          </mesh>
          {/* Gold header pins along top & bottom */}
          {[-0.16, -0.08, 0, 0.08, 0.16].map((px) => (
            <group key={px}>
              <mesh position={[px, 0.132, 0.03]}>
                <boxGeometry args={[0.02, 0.02, 0.05]} />
                <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.2} />
              </mesh>
              <mesh position={[px, -0.132, 0.03]}>
                <boxGeometry args={[0.02, 0.02, 0.05]} />
                <meshStandardMaterial color="#F59E0B" metalness={0.95} roughness={0.2} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

function PillarNode({
  pillar,
  isActive,
  isDark,
  orbitSpeed,
  showConduit,
  positionScale = 1,
  onSelect,
  worldPosMap,
}: PillarNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const worldPosVecRef = useRef(new THREE.Vector3());
  const pulseTempVecRef = useRef(new THREE.Vector3());
  const [curveObj, setCurveObj] = useState<THREE.Line | null>(null);
  const [curve, setCurve] = useState<THREE.QuadraticBezierCurve3 | null>(null);

  const nodeColor = isDark ? pillar.accentColor : pillar.lightAccentColor;

  // Curved Bezier conduit from center core to satellite node
  useEffect(() => {
    if (!showConduit) {
      setCurveObj(null);
      setCurve(null);
      return;
    }
    const end = new THREE.Vector3(...pillar.nodePosition);
    const mid = end
      .clone()
      .multiplyScalar(0.5)
      .add(new THREE.Vector3(0, 0.45, 0.35));
    const bezier = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, end);
    const points = bezier.getPoints(28);
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: nodeColor,
      transparent: true,
      opacity: isActive ? 0.78 : 0.28,
    });
    const line = new THREE.Line(geom, mat);
    setCurve(bezier);
    setCurveObj(line);

    return () => {
      geom.dispose();
      mat.dispose();
      setCurveObj(null);
      setCurve(null);
    };
  }, [pillar.nodePosition, nodeColor, isActive, showConduit]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime() * orbitSpeed;
    const floatY = Math.sin(t * 1.2 + pillar.orbitRadius) * 0.1;
    const px = pillar.nodePosition[0] * positionScale;
    const py = pillar.nodePosition[1] * positionScale + floatY;
    const pz = pillar.nodePosition[2] * positionScale;
    if (groupRef.current) {
      groupRef.current.position.set(px, py, pz);
      worldPosVecRef.current.set(px, py + 0.42, pz);
      worldPosMap.current[pillar.id] = worldPosVecRef.current;
    }
    if (pulseRef.current && curve) {
      const progress = (t * (isActive ? 0.65 : 0.28) + pillar.orbitRadius) % 1;
      curve.getPoint(progress, pulseTempVecRef.current);
      pulseRef.current.position.copy(pulseTempVecRef.current);
    }
  });

  return (
    <>
      {showConduit && curveObj && <primitive object={curveObj} />}

      {showConduit && (
        <mesh ref={pulseRef}>
          <sphereGeometry args={[isActive ? 0.048 : 0.026, 12, 12]} />
          <meshBasicMaterial color={nodeColor} />
        </mesh>
      )}

      <group
        ref={groupRef}
        scale={showConduit ? 1 : 0.75}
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
      </group>
    </>
  );
}

function AmbientPoints({ isDark, count }: { isDark: boolean; count: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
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
  }, [count]);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.03;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={isDark ? '#94A3B8' : '#475569'}
        size={0.038}
        transparent
        opacity={isDark ? 0.5 : 0.36}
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
  const lastStateRef = useRef<Record<string, { x: number; y: number; behind: boolean }>>({});

  useFrame(() => {
    if (size.width === 0 || size.height === 0) return;
    for (const pillar of ABILITY_PILLARS) {
      const el = labelRefs.current[pillar.id];
      const worldPos = worldPosMap.current[pillar.id];
      if (!el || !worldPos) continue;

      tempVec.copy(worldPos).project(camera);
      const isBehind = tempVec.z > 1;
      // Keep floating node labels strictly inside the safe inner area so they never
      // collide with the top mode/Reset bar (top ~48px) or bottom hint pill (~44px).
      const x = Math.max(66, Math.min(size.width - 66, (tempVec.x * 0.5 + 0.5) * size.width));
      const y = Math.max(84, Math.min(size.height - 54, (-tempVec.y * 0.5 + 0.5) * size.height));

      const prev = lastStateRef.current[pillar.id];
      if (
        prev &&
        prev.behind === isBehind &&
        Math.abs(x - prev.x) < 0.2 &&
        Math.abs(y - prev.y) < 0.2
      ) {
        continue;
      }
      lastStateRef.current[pillar.id] = { x, y, behind: isBehind };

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
  const prefersReducedMotion = useReducedMotion();
  const pageVisible = usePageVisible();
  const tier = useMemo(() => getDeviceTier(), []);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(containerRef, { margin: '120px' });
  const activePillar =
    ABILITY_PILLARS.find((p) => p.id === activeId) ?? ABILITY_PILLARS[0];
  const [resetSignal, setResetSignal] = useState(0);
  const [modelMode, setModelMode] = useState<'real' | 'core' | 'hologram'>('real');
  const [motionPaused, setMotionPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) setMotionPaused(true);
  }, [prefersReducedMotion]);

  const effectiveSpeed = motionPaused ? 0 : orbitSpeed;

  const worldPosMap = useRef<Record<string, THREE.Vector3>>({});
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activeAccent = isDark ? activePillar.accentColor : activePillar.lightAccentColor;

  const fallbackOrbit = (
    <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-6 text-center border border-[var(--border-hairline)] bg-[var(--bg-subtle)]/50 rounded-2xl">
      <p className="font-mono text-xs font-semibold text-[var(--text-primary)]">
        3D Preview Unavailable
      </p>
      <p className="text-xs text-[var(--text-muted)] max-w-[32ch]">
        Use the domain tabs alongside this panel to inspect every capability and linked project.
      </p>
    </div>
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[460px] sm:h-[540px] select-none rounded-2xl overflow-hidden touch-pan-y"
    >
      <WebGLErrorBoundary fallback={fallbackOrbit}>
        <Canvas
          style={{ width: '100%', height: '100%', display: 'block', touchAction: 'pan-y' }}
          camera={{ position: [0, 0.7, 6.2], fov: 45 }}
          frameloop={inView && pageVisible && !motionPaused ? 'always' : 'demand'}
          dpr={[1, tier.maxDpr]}
          gl={{
            alpha: true,
            antialias: tier.antialias3D,
            powerPreference: 'high-performance',
          }}
        >
          <StudioEnvironment />
          <ambientLight intensity={isDark ? 0.55 : 0.85} />
          <directionalLight position={[5, 6, 5]} intensity={1.8} color="#ffffff" />
          <pointLight position={[-4, -3, -4]} intensity={1.4} color={activeAccent} />

          <NoiseFlowfieldPlane accentHex={activeAccent} isDark={isDark} />
          {modelMode === 'real' && (
            <group position={[0, 0.04, 0]}>
              {activeId === 'ai-ds' && <GpuTensorModel3D speed={effectiveSpeed} />}
              {activeId === 'web-cloud' && <LaptopServerModel3D speed={effectiveSpeed} />}
              {activeId === 'mobile' && <MobilePhoneModel3D speed={effectiveSpeed} />}
              {activeId === 'iot-security' && <IoTSensorStationModel3D speed={effectiveSpeed} />}
            </group>
          )}
          {modelMode === 'core' && <ArchitecturalCore speed={effectiveSpeed} />}
          {modelMode === 'hologram' && (
            <HologramShowcase
              activePillar={activePillar}
              accentHex={activeAccent}
              isDark={isDark}
              orbitSpeed={effectiveSpeed}
            />
          )}
          <AmbientPoints isDark={isDark} count={tier.particleCount} />

          {ABILITY_PILLARS.map((pillar) => (
            <PillarNode
              key={pillar.id}
              pillar={pillar}
              isActive={pillar.id === activeId}
              isDark={isDark}
              orbitSpeed={effectiveSpeed}
              showConduit={modelMode !== 'real'}
              positionScale={modelMode === 'real' ? 1.24 : 1}
              onSelect={onSelect}
              worldPosMap={worldPosMap}
            />
          ))}

          <CameraRig
            activePillar={activePillar}
            resetSignal={resetSignal}
            focusCenter={modelMode === 'real'}
          />
          <DemandInvalidator
            triggerKey={`${activeId}-${modelMode}-${isDark}-${resetSignal}-${effectiveSpeed}`}
          />
          <LabelProjector worldPosMap={worldPosMap} labelRefs={labelRefs} />
        </Canvas>
      </WebGLErrorBoundary>

      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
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
              aria-pressed={isActive}
              style={{
                opacity: 0,
                transform: 'translate3d(50%, 50%, 0)',
                borderColor: isActive ? color : undefined,
              }}
              className={`pointer-events-auto absolute top-0 left-0 px-2.5 py-1 rounded-lg text-[11px] font-mono flex items-center gap-1.5 backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap border ${isActive
                ? 'bg-[var(--text-primary)] text-[var(--bg-page)] font-semibold'
                : 'bg-[var(--bg-surface)]/85 text-[var(--text-primary)] border-[var(--border-hairline)] hover:border-[var(--accent-primary)]'
                }`}
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: color }}
              />
              <span>{pillar.shortTitle}</span>
              <span className="opacity-70">{pillar.skills.length}</span>
            </button>
          );
        })}
      </div>

      <div className="pointer-events-none absolute top-2 left-2 right-2 z-20 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div
          role="group"
          aria-label="3D display mode"
          className="pointer-events-auto flex items-center gap-1 p-1 rounded-lg liquid-glass-pill"
        >
          {(
            [
              { id: 'real', label: '3D Model' },
              { id: 'core', label: 'Core' },
              { id: 'hologram', label: 'Hologram' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={modelMode === m.id}
              onClick={() => setModelMode(m.id)}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${modelMode === m.id
                ? 'bg-[#2563EB] text-white font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMotionPaused((p) => !p)}
            aria-pressed={motionPaused}
            aria-label={motionPaused ? 'Resume 3D rotation' : 'Pause 3D rotation'}
            title={motionPaused ? 'Resume 3D rotation' : 'Pause 3D rotation'}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg liquid-glass-pill text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
          >
            {motionPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            <span className="hidden sm:inline">{motionPaused ? 'Play' : 'Pause'}</span>
          </button>
          <button
            type="button"
            onClick={() => setResetSignal((c) => c + 1)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg liquid-glass-pill text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
            title="Reset 3D camera"
            aria-label="Reset 3D camera"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-2 left-3 right-3 z-20 flex justify-center">
        <span className="px-3 py-1 rounded-lg liquid-glass-pill text-[11px] font-mono text-[var(--text-muted)] text-center">
          {modelMode === 'real'
            ? 'Drag to orbit · Click nodes to swap 3D model'
            : modelMode === 'hologram'
              ? 'Hover card for ripple · Drag to orbit · Click nodes'
              : 'Drag to orbit · Click nodes'}
        </span>
      </div>
    </div>
  );
}
