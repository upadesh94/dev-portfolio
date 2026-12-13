import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, SlidersHorizontal } from 'lucide-react';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 vUv;
  void main() {
    vUv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

/**
 * Molten liquid-metal dispersion fragment shader inspired by collidingScopes/liquid-logo.
 * Samples an SDF/blurred monogram texture and renders animated chrome, specular highlights,
 * and chromatic edge dispersion reactive to time and pointer position.
 */
const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;
  uniform sampler2D u_image_texture;
  uniform float u_time;
  uniform float u_ratio;
  uniform float u_img_ratio;
  uniform float u_patternScale;
  uniform float u_refraction;
  uniform float u_edge;
  uniform float u_liquid;
  uniform vec2 u_mouse;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  vec2 rotate(vec2 uv, float th) {
    return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
  }

  float getImgFrame(vec2 uv, float th) {
    float frame = 1.0;
    frame *= smoothstep(0.0, th, uv.y);
    frame *= 1.0 - smoothstep(1.0 - th, 1.0, uv.y);
    frame *= smoothstep(0.0, th, uv.x);
    frame *= 1.0 - smoothstep(1.0 - th, 1.0, uv.x);
    return frame;
  }

  void main() {
    vec2 uv = vUv;
    uv.y = 1.0 - uv.y;
    uv.x *= u_ratio;
    uv.x -= (u_ratio - 1.0) * 0.5;

    vec2 imgUv = uv;
    imgUv -= 0.5;
    if (u_ratio > u_img_ratio) {
      imgUv.x *= u_img_ratio / u_ratio;
    } else {
      imgUv.y *= u_ratio / u_img_ratio;
    }
    imgUv += 0.5;

    float t = 0.0012 * u_time;

    vec2 pointer = u_mouse;
    float pointerDist = length(imgUv - pointer);
    float pointerWave = exp(-pointerDist * 6.5) * 0.032 * sin(pointerDist * 28.0 - u_time * 0.006);

    vec4 baseTex = texture2D(u_image_texture, imgUv);
    float interiorDepth = baseTex.g;

    vec2 centered = imgUv - 0.5;
    float angle = atan(centered.y, centered.x);
    float noise1 = snoise(centered * u_patternScale + vec2(t * 0.45, -t * 0.35));
    float noise2 = snoise(rotate(centered * u_patternScale * 1.6, t * 0.4) + noise1 * 0.65);

    vec2 flow = vec2(noise1, noise2) * (0.015 * u_liquid + pointerWave);
    float rSample = texture2D(u_image_texture, imgUv + flow * (1.0 + u_refraction)).r;
    float gSample = texture2D(u_image_texture, imgUv + flow).r;
    float bSample = texture2D(u_image_texture, imgUv - flow * (1.0 + u_refraction)).r;

    float shapeAlpha = smoothstep(0.42, 0.56, (rSample + gSample + bSample) / 3.0);
    shapeAlpha *= getImgFrame(imgUv, 0.02);

    float stripe = sin((centered.x * 11.0 + centered.y * 8.0 + noise2 * 3.4 + t * 2.2) + pointerWave * 35.0);
    float chrome = 0.5 + 0.5 * stripe;
    float spec = pow(max(0.0, chrome), 4.0);

    vec3 darkMetal = vec3(0.06, 0.09, 0.16);
    vec3 coolChrome = vec3(0.72, 0.88, 0.99);
    vec3 cyanTint = vec3(0.22, 0.74, 0.97);
    vec3 violetTint = vec3(0.66, 0.33, 0.97);

    vec3 color = mix(darkMetal, coolChrome, smoothstep(0.15, 0.88, chrome));
    color = mix(color, cyanTint, smoothstep(0.4, 0.95, noise1 * 0.5 + 0.5) * 0.45);
    color = mix(color, violetTint, smoothstep(0.45, 0.98, noise2 * 0.5 + 0.5) * 0.35);

    float rim = clamp(abs(rSample - bSample) * 4.5 + (1.0 - interiorDepth) * u_edge, 0.0, 1.0);
    color += vec3(0.35, 0.85, 1.0) * rim * 0.65;
    color += vec3(1.0) * spec * 0.75;
    color += 0.08 * vec3(cos(angle + t), sin(angle * 2.0 - t), cos(angle - t * 1.4));

    gl_FragColor = vec4(color * shapeAlpha, shapeAlpha);
  }
`;

function createMonogramTextureCanvas(label: string): HTMLCanvasElement {
  const offscreen = document.createElement('canvas');
  offscreen.width = 512;
  offscreen.height = 512;
  const ctx = offscreen.getContext('2d');
  if (!ctx) return offscreen;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 512);

  ctx.save();
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 18;

  const cx = 256;
  const cy = 256;
  const r = 178;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  const fontSize = label.length > 2 ? 142 : 182;
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${fontSize}px "Syne", "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy + 8);
  ctx.restore();

  return offscreen;
}

const EMBLEM_MODES = ['UJ', 'AI', '</>'] as const;

interface LiquidLogoProps {
  label?: string;
}

export function LiquidLogo({ label = 'UJ' }: LiquidLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textureRef = useRef<WebGLTexture | null>(null);
  const glRef = useRef<WebGLRenderingContext | null>(null);

  const [activeLabel, setActiveLabel] = useState<string>(label);
  const [speed, setSpeed] = useState(1.2);
  const [liquid, setLiquid] = useState(1.1);
  const [refraction, setRefraction] = useState(0.55);
  const [showControls, setShowControls] = useState(false);

  const paramsRef = useRef({ speed, liquid, refraction });
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    paramsRef.current = { speed, liquid, refraction };
  }, [speed, liquid, refraction]);

  useEffect(() => {
    const gl = glRef.current;
    const tex = textureRef.current;
    if (!gl || !tex) return;
    const sourceCanvas = createMonogramTextureCanvas(activeLabel);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
  }, [activeLabel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return;
    glRef.current = gl;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    textureRef.current = texture;
    const sourceCanvas = createMonogramTextureCanvas(activeLabel);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);

    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRatio = gl.getUniformLocation(program, 'u_ratio');
    const uImgRatio = gl.getUniformLocation(program, 'u_img_ratio');
    const uPatternScale = gl.getUniformLocation(program, 'u_patternScale');
    const uRefraction = gl.getUniformLocation(program, 'u_refraction');
    const uEdge = gl.getUniformLocation(program, 'u_edge');
    const uLiquid = gl.getUniformLocation(program, 'u_liquid');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');

    let rafId = 0;
    let accumTime = 0;
    let lastNow = performance.now();

    const render = (now: number) => {
      const dt = Math.min(50, now - lastNow);
      lastNow = now;
      accumTime += dt * paramsRef.current.speed;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(canvas.clientWidth * dpr);
      const h = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(uTime, accumTime);
      gl.uniform1f(uRatio, canvas.width / Math.max(1, canvas.height));
      gl.uniform1f(uImgRatio, 1.0);
      gl.uniform1f(uPatternScale, 3.2);
      gl.uniform1f(uRefraction, paramsRef.current.refraction);
      gl.uniform1f(uEdge, 0.35);
      gl.uniform1f(uLiquid, paramsRef.current.liquid);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      textureRef.current = null;
      glRef.current = null;
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center">
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          mouseRef.current = {
            x: (e.clientX - rect.left) / rect.width,
            y: (e.clientY - rect.top) / rect.height,
          };
        }}
        className="relative w-72 h-72 sm:w-84 sm:h-84 rounded-3xl liquid-glass-pill liquid-sheen flex items-center justify-center overflow-hidden group cursor-crosshair"
      >
        <div className="absolute inset-0 bg-radial from-cyan-500/15 via-transparent to-purple-500/15 pointer-events-none" />

        {/* Emblem mode switcher */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white/80 dark:bg-black/55 backdrop-blur-md border border-slate-900/10 dark:border-white/10">
            {EMBLEM_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setActiveLabel(mode)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${
                  activeLabel === mode
                    ? 'bg-sky-600 dark:bg-cyan-400 text-white dark:text-slate-950 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <span className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-black/55 backdrop-blur-md border border-slate-900/10 dark:border-white/10 text-[10px] font-mono text-emerald-700 dark:text-emerald-300">
            WebGL Live
          </span>
        </div>

        <canvas ref={canvasRef} className="w-full h-full block" />

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3 py-1.5 rounded-xl bg-white/80 dark:bg-black/55 backdrop-blur-md border border-slate-900/10 dark:border-white/10 text-[11px] font-mono text-slate-700 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
            Liquid GLSL Shader
          </span>
          <button
            type="button"
            onClick={() => setShowControls((v) => !v)}
            className="flex items-center gap-1 text-sky-600 dark:text-cyan-300 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Tune
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showControls && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="mt-3 w-72 sm:w-84 glass-panel rounded-2xl p-3.5 space-y-2.5 text-xs"
          >
            <label className="flex items-center justify-between gap-3">
              <span className="text-slate-700 dark:text-slate-300 font-mono">Flow Speed</span>
              <input
                type="range"
                min={0.2}
                max={3}
                step={0.1}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-32 accent-sky-600 dark:accent-cyan-400"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="text-slate-700 dark:text-slate-300 font-mono">Liquid Warp</span>
              <input
                type="range"
                min={0.2}
                max={2.4}
                step={0.1}
                value={liquid}
                onChange={(e) => setLiquid(Number(e.target.value))}
                className="w-32 accent-sky-600 dark:accent-cyan-400"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="text-slate-700 dark:text-slate-300 font-mono">Dispersion</span>
              <input
                type="range"
                min={0.05}
                max={1.4}
                step={0.05}
                value={refraction}
                onChange={(e) => setRefraction(Number(e.target.value))}
                className="w-32 accent-sky-600 dark:accent-cyan-400"
              />
            </label>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
