/**
 * Single source of truth for the scroll-driven experience.
 *
 * The GSAP master timeline (ScrollController) tweens these plain numbers with
 * `scrub`, and every 3D component reads them inside `useFrame`. Because the
 * values live outside React, scrolling never triggers React re-renders, and
 * because they are only ever written by a scrubbed timeline, every transition
 * is deterministic and fully reversible when scrolling upward.
 */
export type SceneState = {
  /** 0..1 — cinematic light-up on load (time-based intro, not scroll). */
  reveal: number;

  /** Guitar pivot transform (radians / world units). */
  rotX: number;
  rotY: number;
  rotZ: number;
  modelX: number;
  modelY: number;
  /** Shifts the guitar along its own length so the body (1) or whole instrument (0) is centred. */
  focusBody: number;
  /** 0..1 — strength of the idle float/sway. Fades out as scroll takes over. */
  float: number;

  /** Camera. */
  camX: number;
  camY: number;
  camZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  fov: number;

  /** Exploded view. */
  explode: number;
  /** Horizontal scale of exploded offsets (narrower on mobile). Set per breakpoint, not tweened. */
  explodeSpread: number;
  labels: number;
  highlight: number;

  /** Finishes: continuous index into FINISHES (0..FINISHES.length-1). */
  finish: number;
  /** User-selected finish in the product view, and how much it overrides the timeline. */
  userFinish: number;
  finishLock: number;

  /** Lighting / environment — each scene gets its own lighting composition. */
  keyLight: number;
  /** Horizontal angle of the front key light (radians, 0 = straight on, ±1.3 = raking). */
  keyAngle: number;
  rimLight: number;
  /** Volumetric top-back beam (the "night showroom" spotlight). */
  beam: number;
  /** X position of the beam source above the stage. */
  beamX: number;
  /** Light pool on the back wall — the navy gradient is produced by this light. */
  wall: number;
  /** Reflective floor visibility. */
  floor: number;
  /** Atmospheric haze density. */
  haze: number;
  envIntensity: number;
  particles: number;
};

export const INITIAL_STATE: SceneState = {
  reveal: 0,
  rotX: 0.08,
  rotY: -0.55,
  rotZ: 0.32,
  modelX: 0,
  modelY: 0,
  focusBody: 0,
  float: 1,
  camX: 0,
  camY: 0,
  camZ: 10.2,
  lookX: 0,
  lookY: 0,
  lookZ: 0,
  fov: 32,
  explode: 0,
  explodeSpread: 1,
  labels: 0,
  highlight: 0,
  finish: 0,
  userFinish: 0,
  finishLock: 0,
  keyLight: 0.8,
  keyAngle: -0.7,
  rimLight: 1.2,
  beam: 1,
  beamX: 2.6,
  wall: 1,
  floor: 1,
  haze: 1,
  envIntensity: 0.9,
  particles: 1,
};

/** Mutable singleton. Never replace the object — only mutate its fields. */
export const sceneState: SceneState = { ...INITIAL_STATE };

export function resetSceneState() {
  Object.assign(sceneState, INITIAL_STATE);
}

/* -------------------------------------------------------------------------- */
/* Lightweight pub/sub so DOM UI can react to *discrete* changes (e.g. the     */
/* current finish name) without re-rendering on every scroll tick.            */
/* -------------------------------------------------------------------------- */
type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeScene(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function notifyScene() {
  listeners.forEach((fn) => fn());
}

/* -------------------------------------------------------------------------- */
/* Product / finish data                                                       */
/* -------------------------------------------------------------------------- */
export type Finish = {
  name: string;
  /** Lacquer tint multiplied over the wood-grain texture. */
  color: string;
  /** Sunburst edge darkness (0..1). */
  burst: number;
  roughness: number;
  swatch: string;
};

/** Swatches are small product-colour chips (UI), not decorative backgrounds. */
export const FINISHES: Finish[] = [
  { name: 'Midnight Gloss', color: '#0a0d12', burst: 0, roughness: 0.12, swatch: 'linear-gradient(140deg, #2b3440 0%, #07090d 55%, #11161d 100%)' },
  { name: 'Abyss Burst', color: '#5b93bf', burst: 0.8, roughness: 0.2, swatch: 'radial-gradient(circle at 45% 40%, #6d9cc2, #0b1b2b 72%)' },
  { name: 'Smoked Ash', color: '#8d8378', burst: 0.6, roughness: 0.3, swatch: 'radial-gradient(circle at 45% 40%, #a69a8c, #2a2723 75%)' },
  { name: 'Arctic Pearl', color: '#dfe7ee', burst: 0.05, roughness: 0.16, swatch: 'linear-gradient(140deg, #ffffff 0%, #cfd9e2 60%, #a9b6c2 100%)' },
];

export const PRODUCT = {
  name: 'Meridian S-1',
  tagline: 'Handcrafted solid-body electric',
  id: 'meridian-s1',
  price: 239900,
  currency: 'INR',
  description:
    'Chambered swamp-ash body under eleven coats of hand-polished lacquer, a quartersawn roasted maple neck and our own SN-90 humbuckers. Built to disappear in your hands — and to be heard.',
  specs: [
    ['Body', 'Chambered swamp ash'],
    ['Neck', 'Roasted maple, modern C'],
    ['Fretboard', 'Ebony, 22 stainless frets'],
    ['Pickups', 'SN-90 humbuckers, wound in-house'],
    ['Scale', '25.5" / 648 mm'],
    ['Weight', '3.2 kg'],
  ] as [string, string][],
};

/* -------------------------------------------------------------------------- */
/* Scroll metadata (not tweened — written by ScrollTrigger.onUpdate).          */
/* -------------------------------------------------------------------------- */
export const scrollMeta = { progress: 0 };

/** Chapter boundaries in normalised pinned-scroll progress (matches ScrollController). */
export const CHAPTERS = [
  { id: '01', title: 'Entrance', start: 0 },
  { id: '02', title: 'Form', start: 0.04 },
  { id: '03', title: 'Anatomy', start: 2.6 / 10.6 },
  { id: '04', title: 'Craft', start: 5.2 / 10.6 },
  { id: '05', title: 'Yours', start: 8.0 / 10.6 },
];

/**
 * Static final composition, used when the user prefers reduced motion
 * (no pinning, no scrubbing — the guitar is simply presented beside the product).
 */
export function applyProductPose(mobile: boolean) {
  Object.assign(sceneState, INITIAL_STATE, {
    reveal: 1,
    float: 0,
    rotX: 0,
    rotY: Math.PI * 2,
    rotZ: mobile ? 0 : 0.14,
    modelX: mobile ? 0 : -1.55,
    modelY: mobile ? 1.2 : 0,
    camZ: mobile ? 14.5 : 9.2,
    lookY: mobile ? -0.6 : 0,
    fov: 32,
    finishLock: 1,
    keyLight: 1.05,
    keyAngle: -0.45,
    rimLight: 1.4,
    beam: 0.75,
    beamX: mobile ? 0.4 : -0.5,
    wall: 1,
    floor: 1,
    haze: 0.7,
    particles: 0.5,
  });
}
