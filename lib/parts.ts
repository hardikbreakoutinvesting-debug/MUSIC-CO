import type * as THREE from 'three';

export type PartName = 'body' | 'neck' | 'neckPickup' | 'bridgePickup' | 'bridge' | 'strings' | 'controls';
export type PartRegistry = Partial<Record<PartName, THREE.Object3D>>;

type Vec3 = [number, number, number];

export type PartMeta = {
  /** Exploded-view displacement in guitar space (applied × explode). */
  offset: Vec3;
  /** Floating label, anchored in guitar space (before displacement). */
  label?: { title: string; detail: string; anchor: Vec3; side: 'left' | 'right'; hideOnMobile?: boolean };
  /** Emissive highlight during the exploded view. */
  highlight?: boolean;
};

export const PART_META: Record<PartName, PartMeta> = {
  body: { offset: [0, -0.18, -0.12] },
  neck: {
    offset: [0, 0.78, 0.18],
    label: { title: 'Roasted maple neck', detail: 'Quartersawn · 22 stainless frets', anchor: [0.12, 2.2, 0.15], side: 'right' },
  },
  neckPickup: {
    offset: [1.12, 0.34, 0.5],
    label: { title: 'SN-90 Neck', detail: 'Alnico V · 7.8 kΩ', anchor: [0.2, 0.27, 0.16], side: 'right' },
  },
  bridgePickup: {
    offset: [1.2, -0.04, 0.58],
    label: { title: 'SN-90 Bridge', detail: 'Alnico V · 9.1 kΩ', anchor: [0.2, -0.24, 0.16], side: 'right' },
  },
  bridge: {
    offset: [-0.75, -0.42, 0.5],
    highlight: true,
    label: { title: 'Locking bridge', detail: 'Machined brass saddles', anchor: [-0.17, -0.6, 0.17], side: 'left', hideOnMobile: true },
  },
  strings: {
    offset: [0, 0.38, 0.42],
    highlight: true,
    label: { title: 'Pure nickel strings', detail: '.010 – .046 · 25.5" scale', anchor: [-0.08, 1.6, 0.18], side: 'left' },
  },
  controls: {
    offset: [0.95, -0.5, 0.4],
    label: { title: 'Hand-wired controls', detail: 'CTS pots · 3-way switch', anchor: [0.44, -0.6, 0.17], side: 'right', hideOnMobile: true },
  },
};

export const PART_NAMES = Object.keys(PART_META) as PartName[];
