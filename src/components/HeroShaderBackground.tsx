import { ShaderGradientCanvas, ShaderGradient } from '@shadergradient/react';

interface HeroShaderBackgroundProps {
  pixelDensity: number;
  animate: boolean;
  shaderSpeed: number;
  isMobile: boolean;
  enableGrain: boolean;
  isDark: boolean;
  colors: {
    color1: string;
    color2: string;
    color3: string;
  };
}

export function HeroShaderBackground({
  pixelDensity,
  animate,
  shaderSpeed,
  isMobile,
  enableGrain,
  isDark,
  colors,
}: HeroShaderBackgroundProps) {
  return (
    <ShaderGradientCanvas
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      pixelDensity={pixelDensity}
      fov={45}
      pointerEvents="none"
    >
      <ShaderGradient
        control="props"
        type="waterPlane"
        animate={animate ? 'on' : 'off'}
        enableTransition
        uSpeed={shaderSpeed}
        uStrength={2.2}
        uDensity={isMobile ? 0.95 : 1.25}
        uFrequency={4.5}
        uAmplitude={0.9}
        positionX={-0.3}
        positionY={0.1}
        positionZ={0}
        rotationX={15}
        rotationY={10}
        rotationZ={40}
        color1={colors.color1}
        color2={colors.color2}
        color3={colors.color3}
        reflection={0.18}
        lightType="3d"
        brightness={isDark ? 0.85 : 1.05}
        grain={enableGrain ? 'on' : 'off'}
        cAzimuthAngle={180}
        cPolarAngle={90}
        cDistance={3.6}
        cameraZoom={1}
      />
    </ShaderGradientCanvas>
  );
}
