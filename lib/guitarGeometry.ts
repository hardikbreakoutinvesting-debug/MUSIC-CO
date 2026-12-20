import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Procedural electric guitar geometry, in "guitar space":
 *   +Y runs from the strap button (≈ -0.98) to the headstock tip (≈ 3.83),
 *   +Z is the playing face, X is across the body.
 * Built once, merged per material so the whole instrument is ~20 draw calls.
 */

export const GUITAR_DIMENSIONS = {
  bottom: -0.98,
  top: 3.83,
  /** Y of the whole instrument's visual centre. */
  center: 1.42,
  /** Y of the body's visual centre (used for the craftsmanship close-up). */
  bodyCenter: -0.12,
  nutY: 3.0,
  bridgeY: -0.55,
  bodyFront: 0.115,
};

const SCALE_LENGTH = GUITAR_DIMENSIONS.nutY - GUITAR_DIMENSIONS.bridgeY; // 3.55 units ≈ 25.5"
const FRET_COUNT = 22;

export const fretY = (n: number) => GUITAR_DIMENSIONS.nutY - SCALE_LENGTH * (1 - Math.pow(2, -n / 12));

/* ---------------------------------- body ---------------------------------- */

function bodyShape() {
  // Original offset double-cutaway outline (longer treble horn, deeper waist on bass side).
  const s = new THREE.Shape();
  s.moveTo(0, -0.95);
  s.bezierCurveTo(0.55, -0.95, 0.84, -0.74, 0.81, -0.34);
  s.bezierCurveTo(0.78, -0.04, 0.57, 0.06, 0.6, 0.32);
  s.bezierCurveTo(0.63, 0.6, 0.74, 0.86, 0.56, 0.99);
  s.bezierCurveTo(0.42, 1.08, 0.3, 0.86, 0.19, 0.6);
  s.lineTo(-0.19, 0.6);
  s.bezierCurveTo(-0.3, 0.78, -0.4, 0.9, -0.53, 0.86);
  s.bezierCurveTo(-0.69, 0.8, -0.67, 0.55, -0.63, 0.3);
  s.bezierCurveTo(-0.59, 0.05, -0.81, -0.05, -0.83, -0.36);
  s.bezierCurveTo(-0.85, -0.76, -0.55, -0.95, 0, -0.95);
  return s;
}

/** Re-map UVs to a single 0..1 tile over a bounding rect so wood grain spans the part. */
function planarUV(geo: THREE.BufferGeometry, minX: number, maxX: number, minY: number, maxY: number) {
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - minX) / (maxX - minX);
    uv[i * 2 + 1] = (pos.getY(i) - minY) / (maxY - minY);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

export function createBodyGeometry() {
  const geo = new THREE.ExtrudeGeometry(bodyShape(), {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 6,
    curveSegments: 64,
  });
  geo.translate(0, 0, -0.08);
  planarUV(geo, -0.9, 0.9, -1.0, 1.1);
  geo.computeVertexNormals();
  return geo;
}

/* ---------------------------------- neck ---------------------------------- */

function taper(y0: number, y1: number, hw0: number, hw1: number) {
  const s = new THREE.Shape();
  s.moveTo(-hw0, y0);
  s.lineTo(hw0, y0);
  s.lineTo(hw1, y1);
  s.lineTo(-hw1, y1);
  s.closePath();
  return s;
}

export function createNeckGeometry() {
  const geo = new THREE.ExtrudeGeometry(taper(0.36, 3.0, 0.118, 0.1), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
  });
  geo.translate(0, 0, 0.035);
  planarUV(geo, -0.4, 0.4, 0.3, 3.1);
  return geo;
}

export function createHeadstockGeometry() {
  const h = new THREE.Shape();
  h.moveTo(-0.1, 2.97);
  h.lineTo(0.1, 2.97);
  h.bezierCurveTo(0.13, 3.15, 0.21, 3.3, 0.2, 3.55);
  h.bezierCurveTo(0.19, 3.73, 0.1, 3.83, 0.0, 3.83);
  h.bezierCurveTo(-0.1, 3.83, -0.19, 3.73, -0.2, 3.55);
  h.bezierCurveTo(-0.21, 3.3, -0.13, 3.15, -0.1, 2.97);
  const geo = new THREE.ExtrudeGeometry(h, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 32,
  });
  geo.translate(0, 0, 0.065);
  return geo;
}

export function createFretboardGeometry() {
  const geo = new THREE.ExtrudeGeometry(taper(0.4, 3.0, 0.112, 0.096), {
    depth: 0.022,
    bevelEnabled: false,
  });
  geo.translate(0, 0, 0.128);
  planarUV(geo, -0.12, 0.12, 0.4, 3.0);
  return geo;
}

const boardHalfWidth = (y: number) => THREE.MathUtils.lerp(0.112, 0.096, (y - 0.4) / 2.6);

export function createFretsGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (let n = 1; n <= FRET_COUNT; n++) {
    const y = fretY(n);
    const w = boardHalfWidth(y) * 2;
    const g = new THREE.CylinderGeometry(0.006, 0.006, w, 6, 1);
    g.rotateZ(Math.PI / 2);
    g.translate(0, y, 0.152);
    parts.push(g);
  }
  return mergeGeometries(parts)!;
}

export function createInlaysGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const dot = (x: number, y: number) => {
    const g = new THREE.CylinderGeometry(0.016, 0.016, 0.004, 20);
    g.rotateX(Math.PI / 2);
    g.translate(x, y, 0.1505);
    parts.push(g);
  };
  for (const n of [3, 5, 7, 9, 15, 17, 19, 21]) dot(0, (fretY(n - 1) + fretY(n)) / 2);
  const y12 = (fretY(11) + fretY(12)) / 2;
  dot(-0.045, y12);
  dot(0.045, y12);
  return mergeGeometries(parts)!;
}

export function createNutGeometry() {
  const g = new THREE.BoxGeometry(0.2, 0.025, 0.03);
  g.translate(0, 3.0, 0.155);
  return g;
}

/* ---------------------------------- tuners -------------------------------- */

export const TUNER_POSTS: [number, number][] = [
  [-0.145, 3.24], [-0.155, 3.44], [-0.15, 3.64],
  [0.145, 3.24], [0.155, 3.44], [0.15, 3.64],
];

export function createTunersGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (const [x, y] of TUNER_POSTS) {
    const bushing = new THREE.CylinderGeometry(0.028, 0.028, 0.012, 20);
    bushing.rotateX(Math.PI / 2);
    bushing.translate(x, y, 0.13);
    const post = new THREE.CylinderGeometry(0.012, 0.012, 0.06, 12);
    post.rotateX(Math.PI / 2);
    post.translate(x, y, 0.16);
    const side = Math.sign(x);
    const housing = new RoundedBoxGeometry(0.08, 0.07, 0.05, 2, 0.012);
    housing.translate(x, y, 0.02);
    const shaft = new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8);
    shaft.rotateZ(Math.PI / 2);
    shaft.translate(x + side * 0.08, y, 0.02);
    const key = new THREE.CylinderGeometry(0.035, 0.035, 0.014, 20);
    key.rotateZ(Math.PI / 2);
    key.scale(1, 1.15, 0.85);
    key.translate(x + side * 0.15, y, 0.02);
    parts.push(bushing, post, housing, shaft, key);
  }
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
}

/* ---------------------------------- strings ------------------------------- */

function cylinderBetween(a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const g = new THREE.CylinderGeometry(r, r, len, 6, 1, true);
  g.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

export function createStringsGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const gauges = [0.0066, 0.0056, 0.0047, 0.0038, 0.0031, 0.0026];
  // Order: low E (bass side, -X) → high E. Tuners 0-2 are bass side.
  const postOrder = [0, 1, 2, 5, 4, 3];
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const bridge = new THREE.Vector3(THREE.MathUtils.lerp(-0.092, 0.092, t), GUITAR_DIMENSIONS.bridgeY, 0.178);
    const tail = new THREE.Vector3(bridge.x, -0.74, 0.16);
    const nut = new THREE.Vector3(THREE.MathUtils.lerp(-0.076, 0.076, t), GUITAR_DIMENSIONS.nutY, 0.172);
    const [px, py] = TUNER_POSTS[postOrder[i]];
    const post = new THREE.Vector3(px, py, 0.175);
    parts.push(
      cylinderBetween(tail, bridge, gauges[i]),
      cylinderBetween(bridge, nut, gauges[i]),
      cylinderBetween(nut, post, gauges[i]),
    );
  }
  return mergeGeometries(parts)!;
}

/* ---------------------------------- pickups ------------------------------- */

export function createPickupGeometries(y: number) {
  const ring = new RoundedBoxGeometry(0.4, 0.2, 0.018, 3, 0.03);
  ring.translate(0, y, GUITAR_DIMENSIONS.bodyFront + 0.009);
  const cover = new RoundedBoxGeometry(0.34, 0.135, 0.04, 3, 0.012);
  cover.translate(0, y, GUITAR_DIMENSIONS.bodyFront + 0.03);
  const poles: THREE.BufferGeometry[] = [];
  for (const row of [-0.032, 0.032]) {
    for (let i = 0; i < 6; i++) {
      const p = new THREE.CylinderGeometry(0.0115, 0.0115, 0.012, 14);
      p.rotateX(Math.PI / 2);
      p.translate(THREE.MathUtils.lerp(-0.088, 0.088, i / 5), y + row, GUITAR_DIMENSIONS.bodyFront + 0.052);
      poles.push(p);
    }
  }
  return { ring, cover, poles: mergeGeometries(poles)! };
}

/* ---------------------------------- bridge -------------------------------- */

export function createBridgeGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const y = GUITAR_DIMENSIONS.bridgeY;
  const z = GUITAR_DIMENSIONS.bodyFront;
  const base = new RoundedBoxGeometry(0.3, 0.045, 0.03, 2, 0.008);
  base.translate(0, y, z + 0.04);
  parts.push(base);
  for (const sx of [-0.16, 0.16]) {
    const post = new THREE.CylinderGeometry(0.018, 0.018, 0.06, 16);
    post.rotateX(Math.PI / 2);
    post.translate(sx, y, z + 0.03);
    parts.push(post);
  }
  for (let i = 0; i < 6; i++) {
    const saddle = new RoundedBoxGeometry(0.03, 0.035, 0.022, 2, 0.006);
    saddle.translate(THREE.MathUtils.lerp(-0.092, 0.092, i / 5), y + (i % 2 ? 0.004 : -0.004), z + 0.06);
    parts.push(saddle);
  }
  const tail = new RoundedBoxGeometry(0.36, 0.065, 0.04, 3, 0.016);
  tail.translate(0, -0.74, z + 0.03);
  parts.push(tail);
  for (const sx of [-0.17, 0.17]) {
    const stud = new THREE.CylinderGeometry(0.02, 0.02, 0.05, 16);
    stud.rotateX(Math.PI / 2);
    stud.translate(sx, -0.74, z + 0.025);
    parts.push(stud);
  }
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
}

/* --------------------------------- controls ------------------------------- */

export const KNOB_POSITIONS: [number, number][] = [
  [0.44, -0.42],
  [0.53, -0.62],
  [0.33, -0.72],
];

export function createKnobsGeometry() {
  const bodies: THREE.BufferGeometry[] = [];
  const caps: THREE.BufferGeometry[] = [];
  const z = GUITAR_DIMENSIONS.bodyFront;
  for (const [x, y] of KNOB_POSITIONS) {
    const k = new THREE.CylinderGeometry(0.05, 0.056, 0.055, 28);
    k.rotateX(Math.PI / 2);
    k.translate(x, y, z + 0.028);
    bodies.push(k);
    const c = new THREE.CylinderGeometry(0.03, 0.03, 0.006, 28);
    c.rotateX(Math.PI / 2);
    c.translate(x, y, z + 0.058);
    caps.push(c);
  }
  // Pickup selector toggle on the upper bass horn.
  const tip = new THREE.SphereGeometry(0.022, 16, 12);
  tip.translate(-0.47, 0.64, z + 0.09);
  bodies.push(tip);
  const ring = new THREE.CylinderGeometry(0.04, 0.04, 0.008, 24);
  ring.rotateX(Math.PI / 2);
  ring.translate(-0.47, 0.6, z + 0.004);
  caps.push(ring);
  const lever = new THREE.CylinderGeometry(0.006, 0.006, 0.1, 8);
  lever.rotateX(Math.PI / 2 - 0.35);
  lever.translate(-0.47, 0.62, z + 0.045);
  caps.push(lever);
  return {
    knobs: mergeGeometries(bodies.map((g) => (g.index ? g.toNonIndexed() : g)))!,
    caps: mergeGeometries(caps.map((g) => (g.index ? g.toNonIndexed() : g)))!,
  };
}
