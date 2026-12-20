'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { sceneState } from '@/lib/sceneState';

type Props = { parallax?: boolean };

/**
 * Drives the camera from scroll state. Position, look-at target and FOV all come
 * from the scrubbed timeline; the only time-based element is a small, damped
 * pointer parallax that never accumulates (so reversing scroll always lands on
 * exactly the same framing).
 */
export default function CameraController({ parallax = true }: Props) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const look = useMemo(() => new THREE.Vector3(), []);
  const offset = useMemo(() => new THREE.Vector2(), []);

  useFrame(({ pointer }, dt) => {
    const s = sceneState;
    if (parallax) {
      // Parallax strength scales with distance so close-ups don't swing wildly.
      const amt = THREE.MathUtils.clamp(s.camZ / 9, 0.2, 1) * 0.28;
      offset.x = THREE.MathUtils.damp(offset.x, pointer.x * amt, 3, dt);
      offset.y = THREE.MathUtils.damp(offset.y, pointer.y * amt * 0.6, 3, dt);
    }
    camera.position.set(s.camX + offset.x, s.camY + offset.y, s.camZ);
    look.set(s.lookX, s.lookY, s.lookZ);
    camera.lookAt(look);
    if (Math.abs(camera.fov - s.fov) > 1e-3) {
      camera.fov = s.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
