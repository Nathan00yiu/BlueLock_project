"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { HERO_AURA_PRESET, type AuraShaderPreset } from "@/data/moments";
import { AURA_FRAGMENT_SHADER, AURA_VERTEX_SHADER } from "@/shaders/auraParticles";

export interface LiveAuraTarget {
  preset: AuraShaderPreset;
  /** 1.0 in hero, lower intensity when scrolled over manga panels so ink artwork stays dominant */
  opacity: number;
  /** Horizontal offset in world units so aura frames active manga panels */
  scrollShift: number;
  /** True when user is in hero section for strongest cursor repulsion */
  heroFocus: boolean;
}

interface AuraCanvasProps {
  targetRef: React.MutableRefObject<LiveAuraTarget>;
  reducedMotion: boolean;
  isTouchDevice: boolean;
}

interface ParticleBuffers {
  positions: Float32Array;
  phases: Float32Array;
  sizes: Float32Array;
  radii: Float32Array;
  heights: Float32Array;
  displacements: Float32Array;
  velocities: Float32Array;
  energies: Float32Array;
}

// Spring-damped return constants matching the spec (stiffness ~0.08, damping ~0.88)
const SPRING_STIFFNESS = 0.08;
const SPRING_DAMPING = 0.88;
const REPULSION_RADIUS = 1.65;
const REPULSION_RADIUS_SQ = REPULSION_RADIUS * REPULSION_RADIUS;

function buildParticleBuffers(count: number): ParticleBuffers {
  const positions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const sizes = new Float32Array(count);
  const radii = new Float32Array(count);
  const heights = new Float32Array(count);
  const displacements = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);
  const energies = new Float32Array(count);

  // Deterministic pseudo-random generator for reproducible silhouettes
  let seed = 1337901;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const h = rand();
    const phase = rand();
    // Bias radial density toward an intense core with flying outer sparks
    const coreBias = Math.pow(rand(), 1.45);
    const radius = 0.08 + coreBias * 1.42;

    phases[i] = phase;
    heights[i] = h;
    radii[i] = radius;
    sizes[i] = 1.15 + Math.pow(rand(), 2.2) * 3.4;

    const angle = phase * Math.PI * 2;
    const y = -3.1 + h * 6.6;
    const waist = Math.sin(h * Math.PI);
    const spireTaper = Math.pow(1 - h, 0.68);
    const env = (0.32 + 1.15 * waist) * (0.45 + 0.9 * spireTaper);

    positions[i * 3] = Math.cos(angle) * radius * env;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * radius * env * 0.72;
  }

  return {
    positions,
    phases,
    sizes,
    radii,
    heights,
    displacements,
    velocities,
    energies,
  };
}

interface EgoParticleFieldProps {
  targetRef: React.MutableRefObject<LiveAuraTarget>;
  reducedMotion: boolean;
  isTouchDevice: boolean;
  pausedRef: React.MutableRefObject<boolean>;
}

function EgoParticleField({
  targetRef,
  reducedMotion,
  isTouchDevice,
  pausedRef,
}: EgoParticleFieldProps) {
  const { viewport, gl } = useThree();
  const count = reducedMotion ? 5000 : isTouchDevice ? 7000 : 20000;

  const buffers = useMemo(() => buildParticleBuffers(count), [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(buffers.positions, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(buffers.phases, 1));
    geo.setAttribute("aSize", new THREE.BufferAttribute(buffers.sizes, 1));
    geo.setAttribute("aRadius", new THREE.BufferAttribute(buffers.radii, 1));
    geo.setAttribute("aHeightNorm", new THREE.BufferAttribute(buffers.heights, 1));

    const dispAttr = new THREE.BufferAttribute(buffers.displacements, 3);
    dispAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("aDisplacement", dispAttr);

    const energyAttr = new THREE.BufferAttribute(buffers.energies, 1);
    energyAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute("aImpulseEnergy", energyAttr);

    return geo;
  }, [buffers]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const primaryColorRef = useRef(new THREE.Color(HERO_AURA_PRESET.primaryColor));
  const secondaryColorRef = useRef(new THREE.Color(HERO_AURA_PRESET.secondaryColor));
  const targetPrimaryRef = useRef(new THREE.Color(HERO_AURA_PRESET.primaryColor));
  const targetSecondaryRef = useRef(new THREE.Color(HERO_AURA_PRESET.secondaryColor));

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uPrimaryColor: { value: new THREE.Color(HERO_AURA_PRESET.primaryColor) },
      uSecondaryColor: { value: new THREE.Color(HERO_AURA_PRESET.secondaryColor) },
      uTurbulence: { value: HERO_AURA_PRESET.turbulence },
      uSpeed: { value: HERO_AURA_PRESET.speed },
      uVortexStrength: { value: HERO_AURA_PRESET.vortexStrength },
      uCurlScale: { value: HERO_AURA_PRESET.curlScale },
      uEmberIntensity: { value: HERO_AURA_PRESET.emberIntensity },
      uScrollShift: { value: 0 },
      uOpacity: { value: 1.0 },
      uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
    }),
    [gl, reducedMotion]
  );

  // Pointer tracking in NDC + world coordinates
  const pointerState = useRef({
    active: false,
    x: 0,
    y: 0,
    prevX: 0,
    prevY: 0,
    vx: 0,
    vy: 0,
    hasVelocity: false,
  });

  const springActiveRef = useRef(false);
  const simTimeRef = useRef(0);

  useEffect(() => {
    if (isTouchDevice || reducedMotion) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const ndcX = (e.clientX / window.innerWidth) * 2 - 1;
      const ndcY = -(e.clientY / window.innerHeight) * 2 + 1;
      const ps = pointerState.current;
      if (!ps.active) {
        ps.prevX = ndcX;
        ps.prevY = ndcY;
        ps.active = true;
      }
      ps.vx = ndcX - ps.x;
      ps.vy = ndcY - ps.y;
      ps.x = ndcX;
      ps.y = ndcY;
      ps.hasVelocity = Math.abs(ps.vx) + Math.abs(ps.vy) > 0.0008;
    };

    const handlePointerLeave = () => {
      pointerState.current.active = false;
      pointerState.current.hasVelocity = false;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [isTouchDevice, reducedMotion]);

  useFrame((_, rawDelta) => {
    if (pausedRef.current) return;

    const dt = Math.min(rawDelta, 0.05);
    simTimeRef.current += dt;
    uniforms.uTime.value = simTimeRef.current;
    uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;

    // Smoothly morph shader uniforms to active moment preset
    const target = targetRef.current;
    const preset = target.preset;
    const lerpRate = Math.min(1, dt * 4.5);

    targetPrimaryRef.current.set(preset.primaryColor);
    targetSecondaryRef.current.set(preset.secondaryColor);
    primaryColorRef.current.lerp(targetPrimaryRef.current, lerpRate);
    secondaryColorRef.current.lerp(targetSecondaryRef.current, lerpRate);

    uniforms.uPrimaryColor.value.copy(primaryColorRef.current);
    uniforms.uSecondaryColor.value.copy(secondaryColorRef.current);
    uniforms.uTurbulence.value += (preset.turbulence - uniforms.uTurbulence.value) * lerpRate;
    uniforms.uSpeed.value += (preset.speed - uniforms.uSpeed.value) * lerpRate;
    uniforms.uVortexStrength.value +=
      (preset.vortexStrength - uniforms.uVortexStrength.value) * lerpRate;
    uniforms.uCurlScale.value += (preset.curlScale - uniforms.uCurlScale.value) * lerpRate;
    uniforms.uEmberIntensity.value +=
      (preset.emberIntensity - uniforms.uEmberIntensity.value) * lerpRate;
    uniforms.uScrollShift.value += (target.scrollShift - uniforms.uScrollShift.value) * lerpRate;
    uniforms.uOpacity.value += (target.opacity - uniforms.uOpacity.value) * lerpRate;

    // CPU spring-damped radial repulsion on desktop when cursor moves or particles are still snapping back
    if (isTouchDevice || reducedMotion) return;

    const ps = pointerState.current;
    const speedMag = Math.hypot(ps.vx, ps.vy);
    const shouldInject = ps.active && ps.hasVelocity && speedMag > 0.0012;

    if (!shouldInject && !springActiveRef.current) return;

    const worldPointerX = (ps.x * viewport.width) * 0.5 - uniforms.uScrollShift.value;
    const worldPointerY = (ps.y * viewport.height) * 0.5;
    const impulseStrength = Math.min(speedMag * 28.0, 1.35) * (target.heroFocus ? 1.0 : 0.45);

    const t = simTimeRef.current * uniforms.uSpeed.value;
    const vortex = uniforms.uVortexStrength.value;

    const { phases, heights, radii, displacements, velocities, energies } = buffers;
    let maxEnergy = 0;

    // Normalize step relative to 60fps so spring feel stays consistent across 60Hz/120Hz
    const frameScale = dt * 60;
    const effStiffness = Math.min(0.24, SPRING_STIFFNESS * frameScale);
    const effDamping = Math.pow(SPRING_DAMPING, frameScale);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      let dx = displacements[i3];
      let dy = displacements[i3 + 1];
      let dz = displacements[i3 + 2];

      let vx = velocities[i3];
      let vy = velocities[i3 + 1];
      let vz = velocities[i3 + 2];

      if (shouldInject) {
        // Compute particle's approximate live flame coordinate to match GPU silhouette
        const phase = phases[i];
        const life = (heights[i] + t * (0.14 + 0.08 * ((phase * 1.73) % 1))) % 1;
        const yPos = -3.1 + life * 6.6;
        const waist = Math.sin(life * Math.PI);
        const spireTaper = Math.pow(1 - life, 0.68);
        const rad = radii[i] * (0.32 + 1.15 * waist) * (0.45 + 0.9 * spireTaper);
        const swirl = phase * 6.2831853 + life * (3.6 * vortex) - t * (0.85 * vortex);

        const px = Math.cos(swirl) * rad + dx;
        const py = yPos + dy;

        const rx = px - worldPointerX;
        const ry = py - worldPointerY;
        const distSq = rx * rx + ry * ry;

        if (distSq < REPULSION_RADIUS_SQ && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const falloff = 1.0 - dist / REPULSION_RADIUS;
          const force = falloff * falloff * impulseStrength;
          const invDist = 1.0 / dist;

          // Radial scatter + slight pointer wake deflection
          vx += (rx * invDist * 0.82 + ps.vx * 6.0) * force * 0.34;
          vy += (ry * invDist * 0.82 + ps.vy * 6.0) * force * 0.34;
          vz += ((phase - 0.5) * 1.4) * force * 0.25;
          energies[i] = Math.min(1.5, energies[i] + falloff * impulseStrength * 1.25);
        }
      }

      // Hooke's law spring return (stiffness ~0.08, damping ~0.88)
      vx = (vx - dx * effStiffness) * effDamping;
      vy = (vy - dy * effStiffness) * effDamping;
      vz = (vz - dz * effStiffness) * effDamping;

      dx += vx;
      dy += vy;
      dz += vz;

      displacements[i3] = dx;
      displacements[i3 + 1] = dy;
      displacements[i3 + 2] = dz;

      velocities[i3] = vx;
      velocities[i3 + 1] = vy;
      velocities[i3 + 2] = vz;

      const energy = energies[i] * effDamping;
      energies[i] = energy;

      const motion = Math.abs(dx) + Math.abs(dy) + Math.abs(vx) + Math.abs(vy) + energy;
      if (motion > maxEnergy) maxEnergy = motion;
    }

    // Decay pointer velocity after impulse injection
    ps.vx *= 0.45;
    ps.vy *= 0.45;
    if (Math.abs(ps.vx) + Math.abs(ps.vy) < 0.0008) {
      ps.hasVelocity = false;
    }

    const dispAttr = geometry.getAttribute("aDisplacement") as THREE.BufferAttribute;
    const energyAttr = geometry.getAttribute("aImpulseEnergy") as THREE.BufferAttribute;
    dispAttr.needsUpdate = true;
    energyAttr.needsUpdate = true;

    springActiveRef.current = maxEnergy > 0.002;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={AURA_VERTEX_SHADER}
        fragmentShader={AURA_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function AuraCanvas({
  targetRef,
  reducedMotion,
  isTouchDevice,
}: AuraCanvasProps) {
  const pausedRef = useRef(false);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const handleVisibility = () => {
      pausedRef.current = document.hidden;
    };
    document.addEventListener("visibilitychange", handleVisibility);

    // Quick capability check to avoid unhandled context errors
    try {
      const testCanvas = document.createElement("canvas");
      const ctx =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!ctx) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const fallbackGlow = (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
      style={{
        background:
          "radial-gradient(ellipse 40% 65% at 50% 52%, rgba(0, 209, 255, 0.22), rgba(0, 102, 255, 0.06) 45%, transparent 72%)",
      }}
    />
  );

  if (!webglReady) return fallbackGlow;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    >
      <WebGLErrorBoundary fallback={fallbackGlow}>
        <Canvas
          dpr={isTouchDevice ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0, 7.2], fov: 46, near: 0.1, far: 40 }}
          gl={{
            alpha: true,
            antialias: false,
            powerPreference: "high-performance",
            preserveDrawingBuffer: false,
          }}
          style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        >
          <EgoParticleField
            targetRef={targetRef}
            reducedMotion={reducedMotion}
            isTouchDevice={isTouchDevice}
            pausedRef={pausedRef}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
