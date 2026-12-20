'use client';

import { Component, ReactNode, Suspense, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import ProceduralGuitar from './ProceduralGuitar';
import { MODEL_CONFIG } from '@/lib/modelConfig';
import { PART_META, PartName, PartRegistry } from '@/lib/parts';

type Props = { onParts: (parts: PartRegistry) => void; onReady?: () => void };

type Source = { kind: 'checking' } | { kind: 'glb'; url: string } | { kind: 'procedural' };

/**
 * Chooses the guitar asset:
 *  1. If /models/manifest.json names a GLB → lazy-load it (Draco / Meshopt supported).
 *  2. Otherwise (or if it fails to load) → the procedural placeholder.
 * Both paths register the same named parts, so the rest of the scene is agnostic.
 */
export default function GuitarModel({ onParts, onReady }: Props) {
  const [source, setSource] = useState<Source>({ kind: 'checking' });

  useEffect(() => {
    let cancelled = false;
    fetch(MODEL_CONFIG.manifest, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((m: { guitar?: string | null } | null) => {
        if (cancelled) return;
        setSource(m?.guitar ? { kind: 'glb', url: MODEL_CONFIG.baseUrl + m.guitar } : { kind: 'procedural' });
      })
      .catch(() => !cancelled && setSource({ kind: 'procedural' }));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (source.kind === 'procedural') onReady?.();
  }, [source, onReady]);

  if (source.kind === 'checking') return null;
  if (source.kind === 'procedural') return <ProceduralGuitar onParts={onParts} />;

  return (
    <ModelErrorBoundary fallback={<ProceduralGuitar onParts={onParts} />} onError={onReady}>
      <Suspense fallback={null}>
        <GLTFGuitar url={source.url} onParts={onParts} onReady={onReady} />
      </Suspense>
    </ModelErrorBoundary>
  );
}

/* -------------------------------------------------------------------------- */

function GLTFGuitar({ url, onParts, onReady }: Props & { url: string }) {
  // drei wires up Draco (gstatic CDN decoder) and Meshopt automatically.
  const { scene } = useGLTF(url, true, true);

  const { root, parts } = useMemo(() => {
    const root = scene.clone(true);
    // `oriented` holds the corrective rotation; `centered` is translated; `wrapper` is scaled.
    const oriented = new THREE.Group();
    oriented.rotation.set(...MODEL_CONFIG.rotation);
    oriented.add(root);
    oriented.updateMatrixWorld(true);

    // Normalise size and position to match the procedural guitar's framing.
    const box = new THREE.Box3().setFromObject(oriented);
    const size = box.getSize(new THREE.Vector3());
    const s = MODEL_CONFIG.targetHeight / Math.max(size.y, 1e-6);
    const center = box.getCenter(new THREE.Vector3());
    const centered = new THREE.Group();
    centered.add(oriented);
    centered.position.set(-center.x, -box.min.y + MODEL_CONFIG.targetBottom / s, -center.z);
    const wrapper = new THREE.Group();
    wrapper.add(centered);
    wrapper.scale.setScalar(s);

    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    // Map named nodes to parts.
    const parts: PartRegistry = {};
    const taken = new Set<THREE.Object3D>();
    (Object.entries(MODEL_CONFIG.partPatterns) as [PartName, RegExp][]).forEach(([name, re]) => {
      root.traverse((o) => {
        if (!parts[name] && !taken.has(o) && re.test(o.name)) {
          parts[name] = o;
          taken.add(o);
        }
      });
    });
    if (!parts.body) parts.body = root; // no naming → whole model acts as the body

    // Body materials become "finishable"; highlight parts get emissive-capable clones.
    const prep = (obj: THREE.Object3D | undefined, fn: (m: THREE.MeshStandardMaterial) => void) =>
      obj?.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const cloned = list.map((m) => {
          const c = (m as THREE.MeshStandardMaterial).clone();
          if ('emissive' in c) fn(c);
          return c;
        });
        mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
      });

    prep(parts.body, (m) => {
      m.userData.finishable = true;
      m.userData.originalColor = m.color.clone();
    });
    (Object.keys(PART_META) as PartName[])
      .filter((n) => PART_META[n].highlight)
      .forEach((n) =>
        prep(parts[n], (m) => {
          m.userData.highlight = true;
          m.emissive = new THREE.Color('#6fb2ff');
          m.emissiveIntensity = 0;
        }),
      );

    return { root: wrapper, parts };
  }, [scene]);

  useEffect(() => {
    onParts(parts);
    onReady?.();
  }, [parts, onParts, onReady]);

  return <primitive object={root} />;
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn('[3D stage] guitar model failed to load — using procedural placeholder.', err);
    this.props.onError?.();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
