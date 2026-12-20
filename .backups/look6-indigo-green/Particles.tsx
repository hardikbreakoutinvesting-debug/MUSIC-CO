'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { sceneState } from '@/lib/sceneState';
import { createSoftDotTexture } from '@/lib/textures';
import { STAGE } from '@/lib/theme';

/**
 * Subtle atmospheric dust in the light beams. Fully GPU-animated (one draw call,
 * no per-frame buffer uploads); only two uniforms change per frame.
 */
export default function Particles({ count = 600, animate = true }: { count?: number; animate?: boolean }) {
  const { geometry, material } = useMemo(() => {
    const { dust } = STAGE;
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
      seed[i * 4] = Math.random(); // phase
      seed[i * 4 + 1] = 0.05 + Math.random() * 0.12; // rise speed
      seed[i * 4 + 2] = 0.4 + Math.random() * 1.2; // size
      seed[i * 4 + 3] = Math.random(); // twinkle offset
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uMap: { value: createSoftDotTexture() },
        uPixelRatio: { value: 1 },
      },
      vertexShader: /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vTwinkle;
        void main() {
          vec3 p = position;
          float h = 10.0;
          p.y = mod(p.y + uTime * aSeed.y + 5.0, h) - 5.0;
          p.x += sin(uTime * 0.21 + aSeed.x * 6.2831) * 0.35;
          p.z += cos(uTime * 0.17 + aSeed.x * 6.2831) * 0.25;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSeed.z * 26.0 * uPixelRatio / -mv.z;
          vTwinkle = 0.45 + 0.55 * sin(uTime * 1.3 + aSeed.w * 30.0);
          // fade near the vertical wrap edges
          vTwinkle *= smoothstep(5.0, 3.5, abs(p.y));
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform float uOpacity;
        varying float vTwinkle;
        void main() {
          float a = texture2D(uMap, gl_PointCoord).a;
          vec3 col = vec3(${dust.map((v) => v.toFixed(3)).join(', ')}); // dust takes the colour of the stage beam
          gl_FragColor = vec4(col, a * vTwinkle * uOpacity * 0.55);
        }`,
    });
    return { geometry, material };
  }, [count]);

  useEffect(
    () => () => {
      geometry.dispose();
      (material.uniforms.uMap.value as THREE.Texture).dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ gl }, dt) => {
    const u = material.uniforms;
    if (animate) u.uTime.value += dt;
    u.uOpacity.value = sceneState.particles * sceneState.reveal;
    u.uPixelRatio.value = gl.getPixelRatio();
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
