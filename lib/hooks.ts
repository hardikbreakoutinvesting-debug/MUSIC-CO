'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { subscribeScene } from './sceneState';

export function useMediaQuery(query: string, serverFallback = false) {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => serverFallback,
  );
}

export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
export const useIsMobile = () => useMediaQuery('(max-width: 899.98px)');

/** Re-renders only when the selected (discrete) value changes. */
export function useSceneValue<T>(select: () => T, server: T): T {
  return useSyncExternalStore(subscribeScene, select, () => server);
}

/** null while unknown (SSR / first paint), then true/false. */
export function useWebGLSupport() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl');
      setOk(!!gl);
    } catch {
      setOk(false);
    }
  }, []);
  return ok;
}
