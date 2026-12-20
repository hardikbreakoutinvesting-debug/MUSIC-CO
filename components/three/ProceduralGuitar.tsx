'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  createBodyGeometry,
  createBridgeGeometry,
  createFretboardGeometry,
  createFretsGeometry,
  createHeadstockGeometry,
  createInlaysGeometry,
  createKnobsGeometry,
  createNeckGeometry,
  createNutGeometry,
  createPickupGeometries,
  createStringsGeometry,
  createTunersGeometry,
} from '@/lib/guitarGeometry';
import { createWoodTexture } from '@/lib/textures';
import type { PartName, PartRegistry } from '@/lib/parts';

/**
 * Sunburst shader patch: darkens the lacquer towards the body edge. The amount is
 * driven per finish via `uBurst` (see SceneTransitions).
 */
function applySunburst(material: THREE.MeshPhysicalMaterial) {
  const uBurst = { value: 0.9 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBurst = uBurst;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uBurst;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        #ifdef USE_MAP
          vec2 bc = (vMapUv - vec2(0.5, 0.43)) * vec2(1.25, 1.0);
          float burst = smoothstep(0.22, 0.78, length(bc));
          diffuseColor.rgb *= mix(1.0, 0.16, burst * uBurst);
        #endif`,
      );
  };
  material.customProgramCacheKey = () => 'sonora-sunburst';
  material.userData.finishable = true;
  material.userData.burstUniform = uBurst;
}

type Props = { onParts: (parts: PartRegistry) => void };

export default function ProceduralGuitar({ onParts }: Props) {
  const refs = useRef<PartRegistry>({});
  const setRef = (name: PartName) => (obj: THREE.Object3D | null) => {
    if (obj) refs.current[name] = obj;
  };

  const geo = useMemo(() => {
    const neckPu = createPickupGeometries(0.27);
    const bridgePu = createPickupGeometries(-0.24);
    return {
      body: createBodyGeometry(),
      neck: createNeckGeometry(),
      headstock: createHeadstockGeometry(),
      fretboard: createFretboardGeometry(),
      frets: createFretsGeometry(),
      inlays: createInlaysGeometry(),
      nut: createNutGeometry(),
      tuners: createTunersGeometry(),
      strings: createStringsGeometry(),
      bridge: createBridgeGeometry(),
      neckPu,
      bridgePu,
      knobs: createKnobsGeometry(),
    };
  }, []);

  const mat = useMemo(() => {
    // Near-neutral grain so each finish's lacquer colour reads true.
    const bodyWood = createWoodTexture({ base: '#e6e4e0', dark: '#6f6a64', light: '#ffffff', lines: 170, waviness: 1.4, seed: 11, figure: 0.8 });
    const neckWood = createWoodTexture({ base: '#cdb08c', dark: '#7d5c3c', light: '#e8d3b4', lines: 120, waviness: 0.35, seed: 3 });
    const ebony = createWoodTexture({ base: '#2a221d', dark: '#0d0a08', light: '#3d3129', lines: 90, waviness: 0.2, seed: 5 });

    const body = new THREE.MeshPhysicalMaterial({
      map: bodyWood,
      color: '#0a0d12',
      roughness: 0.12,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.025,
      sheen: 0.2,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#9cc0e0'),
    });
    applySunburst(body);

    const chromeBase = { color: '#e4e4e8', metalness: 1, roughness: 0.16 };
    return {
      body,
      neck: new THREE.MeshPhysicalMaterial({ map: neckWood, color: '#8a6a4c', roughness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.2 }),
      headstock: new THREE.MeshPhysicalMaterial({ color: '#07090c', roughness: 0.32, metalness: 0.05, clearcoat: 0.8, clearcoatRoughness: 0.12 }),
      fretboard: new THREE.MeshStandardMaterial({ map: ebony, color: '#ffffff', roughness: 0.62 }),
      frets: new THREE.MeshStandardMaterial({ color: '#d9d6cf', metalness: 1, roughness: 0.22 }),
      inlay: new THREE.MeshPhysicalMaterial({ color: '#f4efe6', roughness: 0.25, iridescence: 0.8, iridescenceIOR: 1.6 }),
      nut: new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: 0.5 }),
      chrome: new THREE.MeshStandardMaterial(chromeBase),
      // Highlightable hardware gets its own emissive-capable materials.
      bridge: Object.assign(new THREE.MeshStandardMaterial({ ...chromeBase, emissive: '#6fb2ff', emissiveIntensity: 0 }), {
        userData: { highlight: true },
      }),
      strings: Object.assign(new THREE.MeshStandardMaterial({ color: '#d6d0c4', metalness: 1, roughness: 0.28, emissive: '#9fd0ff', emissiveIntensity: 0 }), {
        userData: { highlight: true },
      }),
      pickupCover: new THREE.MeshPhysicalMaterial({ color: '#0a0c0f', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
      pickupRing: new THREE.MeshStandardMaterial({ color: '#1a1918', roughness: 0.55 }),
      knob: new THREE.MeshPhysicalMaterial({ color: '#141312', roughness: 0.35, clearcoat: 0.6 }),
    };
  }, []);

  // Register parts once mounted; dispose GPU resources on unmount.
  useEffect(() => {
    onParts({ ...refs.current });
    return () => {
      Object.values(geo).forEach((g) => {
        if (g instanceof THREE.BufferGeometry) g.dispose();
        else Object.values(g).forEach((gg) => (gg as THREE.BufferGeometry).dispose());
      });
      Object.values(mat).forEach((m) => {
        (m as THREE.MeshStandardMaterial).map?.dispose();
        m.dispose();
      });
    };
  }, [geo, mat, onParts]);

  const shadow = { castShadow: true, receiveShadow: true } as const;

  return (
    <group name="ProceduralGuitar">
      <group ref={setRef('body')} name="Body">
        <mesh geometry={geo.body} material={mat.body} {...shadow} />
      </group>

      <group ref={setRef('neck')} name="Neck">
        <mesh geometry={geo.neck} material={mat.neck} {...shadow} />
        <mesh geometry={geo.headstock} material={mat.headstock} {...shadow} />
        <mesh geometry={geo.fretboard} material={mat.fretboard} />
        <mesh geometry={geo.frets} material={mat.frets} />
        <mesh geometry={geo.inlays} material={mat.inlay} />
        <mesh geometry={geo.nut} material={mat.nut} />
        <mesh geometry={geo.tuners} material={mat.chrome} castShadow />
      </group>

      <group ref={setRef('neckPickup')} name="NeckPickup">
        <mesh geometry={geo.neckPu.ring} material={mat.pickupRing} />
        <mesh geometry={geo.neckPu.cover} material={mat.pickupCover} castShadow />
        <mesh geometry={geo.neckPu.poles} material={mat.chrome} />
      </group>

      <group ref={setRef('bridgePickup')} name="BridgePickup">
        <mesh geometry={geo.bridgePu.ring} material={mat.pickupRing} />
        <mesh geometry={geo.bridgePu.cover} material={mat.pickupCover} castShadow />
        <mesh geometry={geo.bridgePu.poles} material={mat.chrome} />
      </group>

      <group ref={setRef('bridge')} name="Bridge">
        <mesh geometry={geo.bridge} material={mat.bridge} castShadow />
      </group>

      <group ref={setRef('strings')} name="Strings">
        <mesh geometry={geo.strings} material={mat.strings} />
      </group>

      <group ref={setRef('controls')} name="Controls">
        <mesh geometry={geo.knobs.knobs} material={mat.knob} castShadow />
        <mesh geometry={geo.knobs.caps} material={mat.chrome} />
      </group>
    </group>
  );
}
