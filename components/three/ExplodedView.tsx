'use client';

import { RefObject, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { sceneState } from '@/lib/sceneState';
import { PART_META, PART_NAMES, PartName, PartRegistry } from '@/lib/parts';

type Props = {
  parts: PartRegistry;
  /** The group that defines "guitar space" (offsets and label anchors are expressed in it). */
  spaceRef: RefObject<THREE.Group | null>;
};

type Track = {
  obj: THREE.Object3D;
  base: THREE.Vector3;
  /** Guitar-space offset. */
  offset: THREE.Vector3;
  /** Linear map guitar space → the part's parent space. */
  toParent: THREE.Matrix3;
};

const _v = new THREE.Vector3();

const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Exploded view: displaces each registered part along a hand-tuned vector
 * proportionally to `sceneState.explode`, staggers them slightly so they don't
 * move as one rigid block, pulses the string/bridge highlight, and positions
 * floating labels that travel with their components.
 */
export default function ExplodedView({ parts, spaceRef }: Props) {
  const tracks = useRef<Partial<Record<PartName, Track>>>({});
  const highlightMats = useRef<THREE.MeshStandardMaterial[]>([]);

  useEffect(() => {
    const space = spaceRef.current;
    if (!space) return;
    space.updateMatrixWorld(true);
    const spaceWorld = space.matrixWorld;

    const next: Partial<Record<PartName, Track>> = {};
    const mats = new Set<THREE.MeshStandardMaterial>();

    PART_NAMES.forEach((name) => {
      const obj = parts[name];
      if (!obj) return;
      const parent = obj.parent ?? space;
      // Linear map guitar-space → parent-space (constant while the rig animates,
      // because both live under the same animated ancestor).
      const rel = new THREE.Matrix4().copy(parent.matrixWorld).invert().multiply(spaceWorld);
      const toParent = new THREE.Matrix3().setFromMatrix4(rel);
      next[name] = { obj, base: obj.position.clone(), offset: new THREE.Vector3(...PART_META[name].offset), toParent };

      if (PART_META[name].highlight) {
        obj.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | THREE.MeshStandardMaterial[] | undefined;
          (Array.isArray(m) ? m : m ? [m] : []).forEach((mm) => mm.userData?.highlight && mats.add(mm));
        });
      }
    });

    tracks.current = next;
    highlightMats.current = [...mats];

    return () => {
      // Restore rest positions if parts are swapped (e.g. GLB replaces placeholder).
      Object.values(next).forEach((t) => t && t.obj.position.copy(t.base));
    };
  }, [parts, spaceRef]);

  useFrame(({ clock }) => {
    const e = sceneState.explode;
    const spread = sceneState.explodeSpread;
    PART_NAMES.forEach((name, i) => {
      const t = tracks.current[name];
      if (!t) return;
      // Per-part stagger: later parts start a touch later and finish together.
      const delay = (i / PART_NAMES.length) * 0.25;
      const k = smooth(THREE.MathUtils.clamp((e - delay) / (1 - delay), 0, 1));
      // Displace in guitar space (with the responsive horizontal spread), then map to parent space.
      _v.set(t.offset.x * spread * k, t.offset.y * k, t.offset.z * k).applyMatrix3(t.toParent);
      t.obj.position.copy(t.base).add(_v);
    });

    const h = sceneState.highlight;
    const pulse = 0.55 + Math.sin(clock.elapsedTime * 2.4) * 0.2;
    highlightMats.current.forEach((m) => (m.emissiveIntensity = h * pulse));
  });

  return (
    <>
      {PART_NAMES.filter((n) => PART_META[n].label && parts[n]).map((name, i) => (
        <PartLabel key={name} name={name} index={i} />
      ))}
    </>
  );
}

function PartLabel({ name, index }: { name: PartName; index: number }) {
  const meta = PART_META[name];
  const label = meta.label!;
  const group = useRef<THREE.Group>(null);
  const el = useRef<HTMLDivElement>(null);
  const anchor = useMemo(() => new THREE.Vector3(...label.anchor), [label.anchor]);
  const offset = useMemo(() => new THREE.Vector3(...meta.offset), [meta.offset]);

  useFrame(() => {
    if (!group.current || !el.current) return;
    // Same stagger as the part itself so the label stays attached to it.
    const delay = (PART_NAMES.indexOf(name) / PART_NAMES.length) * 0.25;
    const k = smooth(THREE.MathUtils.clamp((sceneState.explode - delay) / (1 - delay), 0, 1));
    group.current.position.copy(anchor).addScaledVector(offset, k);
    group.current.position.x = anchor.x + offset.x * k * sceneState.explodeSpread;

    // Stagger label reveal per component.
    const l = THREE.MathUtils.clamp(sceneState.labels * 1.6 - index * 0.12, 0, 1);
    const style = el.current.style;
    if (l <= 0.001) {
      if (style.visibility !== 'hidden') style.visibility = 'hidden';
      return;
    }
    style.visibility = 'visible';
    style.opacity = l.toFixed(3);
    style.setProperty('--reveal', l.toFixed(3));
  });

  return (
    <group ref={group}>
      <Html zIndexRange={[20, 10]} style={{ pointerEvents: 'none' }}>
        <div
          ref={el}
          className={`part-label part-label--${label.side}${label.hideOnMobile ? ' part-label--desktop-only' : ''}`}
          style={{ visibility: 'hidden' }}
        >
          <span className="part-label__dot" />
          <span className="part-label__line" />
          <span className="part-label__card">
            <span className="part-label__title">{label.title}</span>
            <span className="part-label__detail">{label.detail}</span>
          </span>
        </div>
      </Html>
    </group>
  );
}
