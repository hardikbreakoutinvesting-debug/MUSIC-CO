'use client';

import { RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { INITIAL_STATE, notifyScene, sceneState, SceneState, scrollMeta } from '@/lib/sceneState';

gsap.registerPlugin(ScrollTrigger, useGSAP);
// Mobile URL-bar show/hide shouldn't trigger a full refresh (prevents pin jumps).
ScrollTrigger.config({ ignoreMobileResize: true });

export type PanelRefs = {
  hero: RefObject<HTMLDivElement | null>;
  rotation: RefObject<HTMLDivElement | null>;
  components: RefObject<HTMLDivElement | null>;
  craft: RefObject<HTMLDivElement | null>;
  product: RefObject<HTMLDivElement | null>;
  progress: RefObject<HTMLDivElement | null>;
  scrollHint: RefObject<HTMLDivElement | null>;
};

type Props = {
  stageRef: RefObject<HTMLDivElement | null>;
  panels: PanelRefs;
  /** Pin below the sticky store header instead of at the very top of the viewport. */
  embedded?: boolean;
};

/**
 * Timeline map (timeline seconds — the whole thing is scrubbed, so these are
 * proportions of the pinned scroll distance, not real time):
 *
 *   0.0 ─ 2.6   Scene 2  scroll-driven rotation + dolly-in   (Scene 1 hero exits 0 → 0.7)
 *   2.6 ─ 5.2   Scene 3  exploded view, labels, string/bridge highlight
 *   5.2 ─ 8.0   Scene 4  craftsmanship close-up, finish cycle
 *   8.0 ─ 10.0  Scene 5  reassemble, front-facing, product information
 *  10.0 ─ 10.6  hold on the product view before un-pinning
 */
const SCENES = { rotation: 0, components: 2.6, craft: 5.2, product: 8.0, end: 10.6 };

/** Total pinned scroll distance, in viewport heights. */
const PIN_DISTANCE_VH = 7;

export default function ScrollController({ stageRef, panels, embedded = false }: Props) {
  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;

      const mm = gsap.matchMedia();
      const headerOffset = () => (embedded ? (document.querySelector<HTMLElement>('.hdr')?.offsetHeight ?? 0) : 0);

      // `?debug` exposes live state for automated scroll-sync tests.
      if (window.location.search.includes('debug')) {
        (window as unknown as Record<string, unknown>).__sonora = { sceneState, scrollMeta, ScrollTrigger };
        // Headless/software renderers run at ~1 fps; keep tweens on wall-clock time for tests.
        gsap.ticker.lagSmoothing(0);
      }

      mm.add(
        {
          desktop: '(min-width: 900px)',
          mobile: '(max-width: 899.98px)',
        },
        (ctx) => {
          const { mobile } = ctx.conditions as { desktop: boolean; mobile: boolean };

          // Rebuild from a clean slate on every breakpoint change (keeps `reveal`,
          // which belongs to the load-time intro, untouched).
          const reveal = sceneState.reveal;
          Object.assign(sceneState, INITIAL_STATE, { reveal });
          if (mobile) {
            sceneState.camZ = 15;
            sceneState.rotZ = 0.22;
            sceneState.modelY = 1.55;
            sceneState.explodeSpread = 0.55;
          } else {
            // Hero: guitar sits right of centre, clear of the headline.
            sceneState.modelX = 2.3;
          }

          // Responsive layout helpers: on mobile the guitar stays centred and the
          // camera sits further back; copy panels dock to the bottom of the screen.
          const mx = (v: number) => (mobile ? 0 : v);
          const cz = (desktop: number, mob = desktop * 1.3) => (mobile ? mob : desktop);
          const my = (desktop: number, mob: number) => (mobile ? mob : desktop);

          const tl = gsap.timeline({
            defaults: { ease: 'sine.inOut' },
            scrollTrigger: {
              trigger: stage,
              start: () => `top ${headerOffset()}px`,
              end: () => `+=${window.innerHeight * PIN_DISTANCE_VH}`,
              pin: true,
              pinSpacing: true,
              scrub: 1, // 1s catch-up smooths wheel steps without feeling detached
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                stage.style.setProperty('--progress', self.progress.toFixed(4));
              },
            },
            onUpdate: () => {
              // Timeline (scrubbed) progress, so UI chapters match what's on screen.
              scrollMeta.progress = tl.progress();
              notifyScene();
            },
          });

          const S = (vars: Partial<SceneState> & gsap.TweenVars, at: number, duration: number) =>
            tl.to(sceneState, { ...vars, duration }, at);

          const panelIn = (el: Element | null, at: number, duration = 0.5) =>
            el && tl.fromTo(el, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration, ease: 'power2.out' }, at);
          const panelOut = (el: Element | null, at: number, duration = 0.45) =>
            el && tl.to(el, { autoAlpha: 0, y: -40, duration, ease: 'power2.in' }, at);

          /* ---------------------------- Scene 1 → 2 ---------------------------- */
          if (panels.hero.current) {
            tl.to(panels.hero.current, { autoAlpha: 0, y: -60, duration: 0.7, ease: 'power1.in' }, 0);
          }
          if (panels.scrollHint.current) {
            tl.to(panels.scrollHint.current, { autoAlpha: 0, duration: 0.3 }, 0);
          }

          /* ------------------------------ Scene 2 ------------------------------ */
          // A full revolution around the vertical axis, locked to scroll.
          S({ rotY: INITIAL_STATE.rotY + Math.PI * 2 - 0.35, ease: 'none' }, SCENES.rotation, 2.6);
          S({ rotZ: 0.12, rotX: 0.02, float: 0, modelX: 0, modelY: 0 }, SCENES.rotation, 2.0);
          S({ camZ: cz(8.4, 11.6), camX: mx(0.5), camY: 0.25, lookY: 0.15, fov: 30 }, SCENES.rotation, 2.6);
          // Lighting: the overhead beam sweeps right → left across the stage as the guitar turns.
          S({ beamX: -2.4, ease: 'none' }, SCENES.rotation, 2.6);
          S({ keyLight: 0.95, keyAngle: -0.2, rimLight: 1.8, envIntensity: 1.1, haze: 0.85 }, SCENES.rotation, 2.6);
          panelIn(panels.rotation.current, 0.7);
          panelOut(panels.rotation.current, 2.1);

          /* ------------------------------ Scene 3 ------------------------------ */
          const c = SCENES.components;
          S({ rotY: Math.PI * 2 - 0.42, rotZ: mobile ? 0.12 : 0.06, rotX: 0.0 }, c, 1.2);
          S({ modelX: mx(-1.5), modelY: my(-0.42, 0.95) }, c, 1.2);
          S({ camZ: cz(12.2, 17), camX: 0, camY: 0, lookY: 0, fov: 32 }, c, 1.2);
          S({ explode: 1, ease: 'power2.inOut' }, c + 0.4, 1.4);
          S({ labels: 1 }, c + 1.1, 0.8);
          S({ highlight: 1 }, c + 1.2, 0.9);
          // Lighting: clean, even and readable — beam and haze recede, front key comes up.
          S({ keyLight: 1.35, keyAngle: 0.25, rimLight: 2.0, beam: 0.3, beamX: -1.5, wall: 0.55, haze: 0.35, particles: 0.6 }, c, 1.5);
          panelIn(panels.components.current, c + 0.5);
          const items = panels.components.current?.querySelectorAll('[data-component-item]');
          if (items?.length) {
            tl.fromTo(items, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, stagger: 0.12, duration: 0.4, ease: 'power2.out' }, c + 0.9);
          }
          panelOut(panels.components.current, SCENES.craft - 0.15);

          /* ------------------------------ Scene 4 ------------------------------ */
          const k = SCENES.craft;
          S({ explode: 0, labels: 0, highlight: 0, ease: 'power2.inOut' }, k, 0.8);
          S({ focusBody: 1, ease: 'power2.inOut' }, k + 0.2, 1.2);
          S({ rotY: Math.PI * 2 + 0.38, rotZ: -0.42, rotX: 0.28, ease: 'power2.inOut' }, k + 0.2, 1.4);
          S({ modelX: mx(0.75), modelY: my(0, 0.35) }, k + 0.2, 1.2);
          S({ camZ: cz(3.4, 5.2), camY: 0.15, lookY: 0, fov: 28, ease: 'power2.inOut' }, k + 0.2, 1.4);
          // Lighting: a low raking side light grazes the lacquer to reveal grain and reflections.
          S({ keyLight: 2.4, keyAngle: -0.95, rimLight: 1.5, envIntensity: 1.3, beam: 0, wall: 0.3, floor: 0, haze: 0.25, particles: 0.35 }, k + 0.2, 1.2);
          // Cycle through every finish while the camera slowly drifts across the body.
          S({ finish: 1 }, k + 0.3, 0.8);
          S({ finish: 2 }, k + 1.5, 0.5);
          S({ finish: 3 }, k + 2.3, 0.5);
          S({ rotY: Math.PI * 2 + 0.6, camX: mx(-0.25), ease: 'none' }, k + 1.6, 1.2);
          panelIn(panels.craft.current, k + 0.7);
          panelOut(panels.craft.current, SCENES.product - 0.1);

          /* ------------------------------ Scene 5 ------------------------------ */
          const p = SCENES.product;
          S({ focusBody: 0, ease: 'power2.inOut' }, p, 1.2);
          S({ rotY: Math.PI * 2, rotZ: mobile ? 0.0 : 0.14, rotX: 0, ease: 'power2.inOut' }, p, 1.4);
          S({ modelX: mx(-1.55), modelY: my(0, 1.2) }, p, 1.4);
          S({ camZ: cz(9.2, 14.5), camX: 0, camY: 0, lookY: my(0, -0.6), fov: 32, ease: 'power2.inOut' }, p, 1.4);
          S({ finish: 0 }, p, 1.0);
          S({ finishLock: 1 }, p + 1.0, 0.4);
          // Lighting: a product spotlight directly above the guitar; the reflective floor returns.
          S({ keyLight: 1.05, keyAngle: -0.45, rimLight: 1.4, envIntensity: 1.0, beam: 0.75, beamX: mx(-0.5) || 0.4, wall: 1, floor: 1, haze: 0.7, particles: 0.8 }, p, 1.4);
          panelIn(panels.product.current, p + 0.9, 0.7);

          // Hold the final composition briefly before the section un-pins.
          tl.to({}, { duration: SCENES.end - tl.duration() > 0 ? SCENES.end - tl.duration() : 0.01 });

          /* --------------------------- progress bar ---------------------------- */
          if (panels.progress.current) {
            tl.fromTo(panels.progress.current, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: tl.duration() }, 0);
          }

          return () => {
            // matchMedia reverts tweens/ScrollTriggers automatically; restore state.
            const r = sceneState.reveal;
            Object.assign(sceneState, INITIAL_STATE, { reveal: r });
          };
        },
      );

      return () => mm.revert();
    },
    { scope: stageRef, dependencies: [] },
  );

  return null;
}
