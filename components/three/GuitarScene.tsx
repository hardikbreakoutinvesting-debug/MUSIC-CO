'use client';

import { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor, Preload } from '@react-three/drei';
import gsap from 'gsap';
import GuitarModel from './GuitarModel';
import ExplodedView from './ExplodedView';
import CameraController from './CameraController';
import SceneTransitions from './SceneTransitions';
import Particles from './Particles';
import { sceneState } from '@/lib/sceneState';
import { GUITAR_DIMENSIONS } from '@/lib/guitarGeometry';
import type { PartRegistry } from '@/lib/parts';

export type GuitarSceneProps = {
  /** Pause rendering entirely when the stage is off-screen. */
  active: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
};

export default function GuitarScene({ active, isMobile, reducedMotion, onReady }: GuitarSceneProps) {
  const [dpr, setDpr] = useState(isMobile ? 1.25 : 1.5);
  const maxDpr = isMobile ? 1.5 : 2;
  const quality = isMobile ? 'low' : 'high';

  return (
    <Canvas
      className="guitar-canvas"
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      shadows={quality === 'high' ? { type: THREE.PCFShadowMap } : false}
      camera={{ position: [0, 0, sceneState.camZ], fov: sceneState.fov, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      aria-hidden
    >
      {/* Adaptive pixel ratio: drop resolution when the GPU struggles, recover when it doesn't. */}
      <PerformanceMonitor
        bounds={() => [45, 58]}
        flipflops={3}
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        onDecline={() => setDpr((d) => Math.max(0.75, d - 0.25))}
        onFallback={() => setDpr(1)}
      >
        <AdaptiveDpr pixelated={false} />
        <CameraController parallax={!reducedMotion && !isMobile} />
        <GuitarRig reducedMotion={reducedMotion} onReady={onReady} quality={quality} />
        <Particles count={isMobile ? 220 : 600} animate={!reducedMotion} />
        <Preload all />
      </PerformanceMonitor>
    </Canvas>
  );
}

function GuitarRig({
  reducedMotion,
  onReady,
  quality,
}: {
  reducedMotion: boolean;
  onReady?: () => void;
  quality: 'high' | 'low';
}) {
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const [parts, setParts] = useState<PartRegistry>({});
  const revealed = useRef(false);

  const handleParts = useCallback((p: PartRegistry) => setParts(p), []);

  // Cinematic entrance: once the asset is ready, bring the studio lights up.
  const handleReady = useCallback(() => {
    if (revealed.current) return;
    revealed.current = true;
    if (reducedMotion) {
      sceneState.reveal = 1;
    } else {
      gsap.fromTo(sceneState, { reveal: 0 }, { reveal: 1, duration: 3.2, ease: 'power2.inOut', delay: 0.25 });
    }
    onReady?.();
  }, [reducedMotion, onReady]);

  useFrame(({ clock }) => {
    if (!outer.current || !inner.current) return;
    const s = sceneState;
    const t = clock.elapsedTime;
    const f = reducedMotion ? 0 : s.float;
    const r = s.reveal;

    // Idle sway/float only while `float` > 0 (Scene 1); it is bounded and fades to
    // zero as scroll takes over, so scroll alone determines the pose afterwards.
    outer.current.position.set(s.modelX, s.modelY + Math.sin(t * 0.8) * 0.07 * f - (1 - r) * 0.35, 0);
    outer.current.rotation.set(
      s.rotX + Math.sin(t * 0.45) * 0.035 * f,
      s.rotY + Math.sin(t * 0.22) * 0.24 * f - (1 - r) * 0.5,
      s.rotZ + Math.sin(t * 0.6) * 0.02 * f,
      'YXZ',
    );
    // Centre on the whole instrument, or on the body for close-ups.
    inner.current.position.y = -THREE.MathUtils.lerp(GUITAR_DIMENSIONS.center, GUITAR_DIMENSIONS.bodyCenter, s.focusBody);
  });

  return (
    <>
      <group ref={outer}>
        <group ref={inner}>
          <GuitarModel onParts={handleParts} onReady={handleReady} />
          <ExplodedView parts={parts} spaceRef={inner} />
        </group>
      </group>
      <SceneTransitions parts={parts} quality={quality} />
    </>
  );
}
