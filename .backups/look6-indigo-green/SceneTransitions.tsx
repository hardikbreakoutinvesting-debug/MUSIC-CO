'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import { FINISHES, sceneState } from '@/lib/sceneState';
import { createHazeTexture } from '@/lib/textures';
import { useSceneValue } from '@/lib/hooks';
import type { PartRegistry } from '@/lib/parts';
import { STAGE, type StageLights } from '@/lib/theme';

type Props = { parts: PartRegistry; quality: 'high' | 'low' };

const FLOOR_Y = -3.2;
const BEAM_HEIGHT = 10;

/**
 * The stage: lighting rig, physical stage (reflective floor + back
 * wall), volumetric beam, haze, fog and lacquer finish. Every value is read
 * from scroll state, so each scene has its own lighting composition and the
 * warm gradients come from light falling on surfaces — not from CSS.
 */
export default function SceneTransitions({ parts, quality }: Props) {
  const scene = useThree((s) => s.scene);
  const L = STAGE;
  const key = useRef<THREE.SpotLight>(null);
  const beam = useRef<THREE.SpotLight>(null);
  const wallLight = useRef<THREE.SpotLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const rim2 = useRef<THREE.DirectionalLight>(null);
  const ambient = useRef<THREE.AmbientLight>(null);
  const fog = useRef<THREE.Fog>(null);
  const finishMats = useRef<THREE.MeshStandardMaterial[]>([]);

  const palette = useMemo(
    () => FINISHES.map((f) => ({ color: new THREE.Color(f.color), burst: f.burst, roughness: f.roughness })),
    [],
  );
  const tmp = useMemo(() => new THREE.Color(), []);
  const showFloor = useSceneValue(() => sceneState.floor > 0.02, true);

  // Collect lacquer materials from the body part.
  useEffect(() => {
    const mats = new Set<THREE.MeshStandardMaterial>();
    parts.body?.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] | undefined;
      (Array.isArray(m) ? m : m ? [m] : []).forEach((mm) => mm.userData?.finishable && mats.add(mm));
    });
    finishMats.current = [...mats];
  }, [parts]);

  // Spotlight targets must be in the scene graph to update their matrices.
  useEffect(() => {
    [key, beam, wallLight].forEach((l) => l.current && scene.add(l.current.target));
    return () => {
      [key, beam, wallLight].forEach((l) => l.current && scene.remove(l.current.target));
    };
  }, [scene]);

  useFrame(() => {
    const s = sceneState;
    const r = s.reveal;
    const rr = r * r; // ease the light-up so the instrument emerges from darkness

    if (key.current) {
      const a = s.keyAngle;
      key.current.position.set(Math.sin(a) * 9, 3.2, Math.cos(a) * 9);
      key.current.target.position.set(0, 0, 0);
      key.current.intensity = 230 * s.keyLight * rr;
    }
    if (beam.current) {
      beam.current.position.set(s.beamX, BEAM_HEIGHT, -3.6);
      beam.current.target.position.set(s.beamX * 0.35, FLOOR_Y, 0.4);
      beam.current.intensity = 340 * s.beam * rr;
    }
    if (wallLight.current) {
      wallLight.current.position.set(s.beamX * 1.4, 9, -4);
      wallLight.current.target.position.set(s.beamX * 1.6, 0.5, -11);
      wallLight.current.intensity = 38 * s.wall * rr;
    }
    if (rim.current) rim.current.intensity = 3.4 * s.rimLight * r;
    if (rim2.current) rim2.current.intensity = 2.0 * s.rimLight * r;
    if (ambient.current) ambient.current.intensity = 0.06 + 0.12 * rr;

    // Haze also thickens the distance fog.
    if (fog.current) {
      fog.current.near = THREE.MathUtils.lerp(20, 13, s.haze);
      fog.current.far = THREE.MathUtils.lerp(60, 42, s.haze);
    }

    // Environment reflections fade in with the reveal.
    (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = s.envIntensity * rr;

    // Finish: blend between neighbouring finishes; the product view can override.
    const f = THREE.MathUtils.clamp(THREE.MathUtils.lerp(s.finish, s.userFinish, s.finishLock), 0, palette.length - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(i0 + 1, palette.length - 1);
    const t = f - i0;
    tmp.copy(palette[i0].color).lerp(palette[i1].color, t);
    const burst = THREE.MathUtils.lerp(palette[i0].burst, palette[i1].burst, t);
    const rough = THREE.MathUtils.lerp(palette[i0].roughness, palette[i1].roughness, t);
    for (const m of finishMats.current) {
      m.color.copy(tmp);
      m.roughness = rough;
      const u = m.userData.burstUniform as { value: number } | undefined;
      if (u) u.value = burst;
    }
  });

  return (
    <>
      <color attach="background" args={[L.background]} />
      {/* Fog is a lifted warm brown, not black: distance dissolves into lit atmosphere. */}
      <fog ref={fog} attach="fog" args={[L.fog, 12, 36]} />

      <ambientLight ref={ambient} color={L.ambient} intensity={0} />

      {/* Front key — its angle changes per scene (frontal → raking). */}
      <spotLight ref={key} color={L.key} angle={0.5} penumbra={1} decay={2} intensity={0} />

      {/* Overhead "showroom" beam from behind — the signature light. Casts the floor shadow. */}
      <spotLight
        ref={beam}
        color={L.beam}
        angle={0.36}
        penumbra={0.85}
        decay={2}
        intensity={0}
        castShadow={quality === 'high'}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />

      {/* Pool of light on the back wall: this is the ember glow behind the instrument. */}
      <spotLight ref={wallLight} color={L.wallLight} angle={0.42} penumbra={1} decay={2} intensity={0} />

      {/* Warm rims from behind separate the black instrument from the dark stage. */}
      <directionalLight ref={rim} color={L.rim} position={[-6, 3, -6]} intensity={0} />
      <directionalLight ref={rim2} color={L.rim2} position={[6, 2, -5]} intensity={0} />

      {/* Studio reflections: long strip softboxes give gloss black its highlights. No HDR download. */}
      <Environment resolution={quality === 'high' ? 256 : 128} frames={1}>
        <color attach="background" args={[L.envBackground]} />
        <Lightformer form="rect" intensity={1.4} color={L.env[0]} position={[0, 6, -1]} rotation-x={Math.PI / 2} scale={[10, 1.6, 1]} />
        <Lightformer form="rect" intensity={1.8} color={L.env[1]} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[0.6, 9, 1]} />
        <Lightformer form="rect" intensity={1.2} color={L.env[2]} position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[0.9, 9, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#ffffff" position={[0, -0.8, 6]} scale={[9, 0.25, 1]} />
        <Lightformer form="circle" intensity={0.5} color={L.env[3]} position={[0, 3, -7]} scale={6} />
      </Environment>

      <Stage quality={quality} showFloor={showFloor} lights={L} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Physical stage                                                              */
/* -------------------------------------------------------------------------- */

function Stage({ quality, showFloor, lights: L }: { quality: 'high' | 'low'; showFloor: boolean; lights: StageLights }) {
  return (
    <>
      {/* Back wall (cyclorama) — matte warm grey, lit by the wall spotlight. */}
      <mesh position={[0, 8, -12]} receiveShadow>
        <planeGeometry args={[80, 30]} />
        <meshStandardMaterial color={L.wall} roughness={0.95} metalness={0} />
      </mesh>

      {/* Reflective showroom floor. Real-time reflections on desktop only. */}
      {showFloor && (
        <mesh rotation-x={-Math.PI / 2} position={[0, FLOOR_Y, 0]} receiveShadow>
          <planeGeometry args={[80, 80]} />
          {quality === 'high' ? (
            <MeshReflectorMaterial
              resolution={512}
              blur={[420, 90]}
              mixBlur={1}
              mixStrength={1.6}
              mixContrast={1}
              depthScale={1.1}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.3}
              roughness={0.82}
              metalness={0.55}
              color={L.floor}
              mirror={0}
            />
          ) : (
            <meshStandardMaterial color={L.floorLow} roughness={0.35} metalness={0.6} />
          )}
        </mesh>
      )}

      <VolumetricBeam color={L.beamCone} />
      <Haze color={L.haze} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Volumetric beam — an additive cone shaded brighter at its core               */
/* -------------------------------------------------------------------------- */

function VolumetricBeam({ color }: { color: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  const target = useMemo(() => new THREE.Vector3(), []);
  const height = BEAM_HEIGHT - FLOOR_Y + 1;

  const { geometry, material } = useMemo(() => {
    const radius = Math.tan(0.36) * height;
    const geometry = new THREE.ConeGeometry(radius, height, 64, 1, true);
    geometry.translate(0, -height / 2, 0); // apex at origin
    geometry.rotateX(-Math.PI / 2); // extend along +Z (Object3D.lookAt aims +Z)
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uOpacity: { value: 0 },
        uTime: { value: 0 },
        uHeight: { value: height },
        uColor: { value: new THREE.Color(color) },
        uFloor: { value: FLOOR_Y },
      },
      vertexShader: /* glsl */ `
        uniform float uHeight;
        varying float vAlong;
        varying vec3 vNormalV;
        varying vec3 vViewPos;
        varying vec3 vWorld;
        void main() {
          vAlong = position.z / uHeight;
          vec4 world = modelMatrix * vec4(position, 1.0);
          vWorld = world.xyz;
          vec4 mv = viewMatrix * world;
          vViewPos = mv.xyz;
          vNormalV = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uFloor;
        varying float vAlong;
        varying vec3 vNormalV;
        varying vec3 vViewPos;
        varying vec3 vWorld;
        void main() {
          if (vWorld.y < uFloor) discard;
          float facing = abs(dot(normalize(vNormalV), normalize(-vViewPos)));
          float core = pow(facing, 3.2);
          float along = smoothstep(0.0, 0.22, vAlong) * mix(1.0, 0.25, vAlong);
          float drift = 0.82 + 0.18 * sin(vWorld.x * 1.7 + uTime * 0.35) * sin(vWorld.y * 0.9 - uTime * 0.22);
          float floorFade = smoothstep(uFloor, uFloor + 1.2, vWorld.y);
          gl_FragColor = vec4(uColor, core * along * drift * floorFade * uOpacity);
        }`,
    });
    return { geometry, material };
  }, [height, color]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, dt) => {
    const s = sceneState;
    if (!mesh.current) return;
    mesh.current.position.set(s.beamX, BEAM_HEIGHT, -3.6);
    target.set(s.beamX * 0.35, FLOOR_Y, 0.4);
    mesh.current.lookAt(target);
    material.uniforms.uTime.value += dt;
    material.uniforms.uOpacity.value = 0.22 * s.beam * s.reveal * s.reveal;
    mesh.current.visible = material.uniforms.uOpacity.value > 0.001;
  });

  return <mesh ref={mesh} geometry={geometry} material={material} renderOrder={2} frustumCulled={false} />;
}

/* -------------------------------------------------------------------------- */
/* Haze — slow drifting layers between the instrument and the wall              */
/* -------------------------------------------------------------------------- */

const HAZE_LAYERS = [
  // Each layer's bottom edge stays above the floor (FLOOR_Y = -3.2) so it never intersects it.
  { z: -2.5, y: 0.3, speed: 0.006, opacity: 0.18, scale: [26, 7] as [number, number] },
  { z: -5, y: 2.0, speed: -0.004, opacity: 0.24, scale: [34, 10] as [number, number] },
  { z: -8.5, y: 3.9, speed: 0.003, opacity: 0.3, scale: [46, 14] as [number, number] },
];

function Haze({ color }: { color: string }) {
  const texture = useMemo(() => createHazeTexture(), []);
  const materials = useMemo(
    () =>
      HAZE_LAYERS.map(
        () =>
          new THREE.MeshBasicMaterial({
            map: Object.assign(texture.clone(), { needsUpdate: true }),
            color,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            fog: false,
          }),
      ),
    [texture, color],
  );

  useEffect(
    () => () => {
      texture.dispose();
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    },
    [texture, materials],
  );

  useFrame((_, dt) => {
    const h = sceneState.haze * sceneState.reveal;
    materials.forEach((m, i) => {
      m.map!.offset.x += dt * HAZE_LAYERS[i].speed;
      m.opacity = HAZE_LAYERS[i].opacity * h;
    });
  });

  return (
    <>
      {HAZE_LAYERS.map((l, i) => (
        <mesh key={i} position={[0, l.y, l.z]} material={materials[i]} renderOrder={1}>
          <planeGeometry args={l.scale} />
        </mesh>
      ))}
    </>
  );
}
