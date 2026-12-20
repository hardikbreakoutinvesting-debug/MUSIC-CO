'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence, motion } from 'framer-motion';
import ScrollController, { PanelRefs } from './ScrollController';
import ProductInformation from '@/components/ui/ProductInformation';
import { ChapterIndicator, ComponentsCopy, CraftCopy, HeroCopy, RotationCopy, ScrollHint } from '@/components/ui/SceneCopy';
import { useIsMobile, usePrefersReducedMotion, useWebGLSupport } from '@/lib/hooks';
import { applyProductPose } from '@/lib/sceneState';

// Three.js + R3F are code-split and only loaded on the client.
const GuitarScene = dynamic(() => import('@/components/three/GuitarScene'), { ssr: false, loading: () => null });

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

type Props = {
  /**
   * Embedded on the storefront home page: the stage sits under the sticky store
   * header (instead of filling the viewport) and the store sections follow it.
   */
  embedded?: boolean;
};

export default function GuitarExperience({ embedded = false }: Props) {
  const reducedMotion = usePrefersReducedMotion();
  const isMobile = useIsMobile();
  const webgl = useWebGLSupport();

  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);

  const stageRef = useRef<HTMLDivElement>(null);
  const panels: PanelRefs = {
    hero: useRef<HTMLDivElement>(null),
    rotation: useRef<HTMLDivElement>(null),
    components: useRef<HTMLDivElement>(null),
    craft: useRef<HTMLDivElement>(null),
    product: useRef<HTMLDivElement>(null),
    progress: useRef<HTMLDivElement>(null),
    scrollHint: useRef<HTMLDivElement>(null),
  };

  // Stop the render loop whenever the stage is entirely off-screen.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  // Reduced motion: static product composition, no pinning or scrubbing.
  useIsoLayoutEffect(() => {
    if (reducedMotion) applyProductPose(isMobile);
  }, [reducedMotion, isMobile]);

  const handleReady = useCallback(() => setReady(true), []);

  // Embedded: keep the stage exactly as tall as the space below the store header.
  useIsoLayoutEffect(() => {
    if (!embedded) return;
    const header = document.querySelector<HTMLElement>('.hdr');
    if (!header) return;
    const root = document.documentElement;
    let last = -1;
    const sync = () => {
      const h = header.offsetHeight;
      if (h === last) return;
      last = h;
      root.style.setProperty('--hdr-real', `${h}px`);
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(header);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--hdr-real');
    };
  }, [embedded]);

  const Root = embedded ? 'div' : 'main';
  /* ----------------------------- No WebGL at all ---------------------------- */
  if (webgl === false) {
    return (
      <Root id="top" className="experience experience--fallback">
        <section className="fallback">
          <div className="fallback__art" aria-hidden />
          <HeroCopy ready staticLayout />
          <ProductInformation staticLayout />
        </section>
      </Root>
    );
  }

  /* --------------------------- Reduced-motion layout ------------------------ */
  if (reducedMotion) {
    return (
      <Root id="top" className="experience experience--reduced">
        <section ref={stageRef} className="stage stage--static">
          <div className="stage__canvas">
            {webgl && <GuitarScene active={active} isMobile={isMobile} reducedMotion onReady={handleReady} />}
          </div>
          <div className="stage__overlay">
            <ProductInformation staticLayout />
          </div>
        </section>
        <section className="story-static">
          <HeroCopy ready staticLayout />
          <RotationCopy staticLayout />
          <ComponentsCopy staticLayout />
          <CraftCopy staticLayout />
        </section>
      </Root>
    );
  }

  /* ------------------------------ Full experience --------------------------- */
  return (
    <Root id="top" className="experience">
      <section ref={stageRef} className="stage" aria-label="Meridian S-1 — interactive 3D story">
        <div className="stage__canvas">
          {webgl && <GuitarScene active={active} isMobile={isMobile} reducedMotion={false} onReady={handleReady} />}
        </div>

        <AnimatePresence>
          {!ready && (
            <motion.div className="loader" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
              <span className="loader__line" />
              <span className="loader__text">Tuning the studio</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="stage__overlay">
          <HeroCopy ref={panels.hero} ready={ready} />
          <RotationCopy ref={panels.rotation} />
          <ComponentsCopy ref={panels.components} />
          <CraftCopy ref={panels.craft} />
          <ProductInformation ref={panels.product} />
          <ScrollHint ref={panels.scrollHint} ready={ready} />
          <ChapterIndicator />
          {embedded && (
            <a className="stage__skip" href="#shop">
              Skip to shop <span aria-hidden>↓</span>
            </a>
          )}
          <div className="progress" aria-hidden>
            <div ref={panels.progress} className="progress__bar" />
          </div>
        </div>
      </section>

      <ScrollController stageRef={stageRef} panels={panels} embedded={embedded} />
    </Root>
  );
}
