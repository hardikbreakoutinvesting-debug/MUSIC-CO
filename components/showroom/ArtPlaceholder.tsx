'use client';

import { useId } from 'react';
import type { LightSetup, Silhouette } from '@/lib/catalog';

/**
 * Stand-in for category photography. It renders the category's lighting setup
 * (beam, wall pool, floor reflection, rim highlights, grain) around a simple
 * instrument silhouette, so layouts and art direction can be judged before the
 * shoot. Replace by setting `image` in lib/catalog.ts.
 */

const FLOOR = 520;
/** Fixed dust positions [x offset, y, radius, delay] so server and client render identically. */
const DUST: [number, number, number, number][] = [
  [20, 420, 1.6, 0], [80, 300, 2.2, 1.4], [140, 460, 1.2, 2.6], [200, 250, 1.8, 0.8], [260, 380, 2.4, 3.2],
  [310, 200, 1.4, 1.9], [60, 180, 1.2, 4.1], [170, 340, 1.6, 5.2], [240, 470, 1.3, 2.2], [290, 300, 1.9, 4.6],
];
const INK = '#04070b';
const KEYS = '#9fb6c9';
const GOLD = '#c5a477';

type LightSpec = {
  pool: { cx: number; cy: number; rx: number; ry: number; opacity: number };
  beam?: string; // polygon points
  floorGlow: { cx: number; rx: number; opacity: number };
  /** Rim gradient direction (x1,y1 → x2,y2 in objectBoundingBox) and whether both edges are lit. */
  rim: [number, number, number, number, boolean?];
};

const LIGHTS: Record<LightSetup, LightSpec> = {
  'top-back': {
    pool: { cx: 560, cy: 250, rx: 460, ry: 320, opacity: 0.6 },
    beam: '585,-20 655,-20 790,540 360,540',
    floorGlow: { cx: 520, rx: 420, opacity: 0.3 },
    rim: [0.5, 0, 0.5, 1],
  },
  'raking-right': {
    pool: { cx: 860, cy: 360, rx: 380, ry: 380, opacity: 0.5 },
    floorGlow: { cx: 700, rx: 460, opacity: 0.22 },
    rim: [1, 0.3, 0, 0.6],
  },
  overhead: {
    pool: { cx: 500, cy: 320, rx: 300, ry: 220, opacity: 0.25 },
    beam: '470,-20 530,-20 660,540 340,540',
    floorGlow: { cx: 500, rx: 300, opacity: 0.45 },
    rim: [0.5, 0, 0.5, 1],
  },
  window: {
    pool: { cx: 180, cy: 300, rx: 260, ry: 420, opacity: 0.55 },
    beam: '-40,40 160,-20 760,540 120,560',
    floorGlow: { cx: 360, rx: 420, opacity: 0.25 },
    rim: [0, 0.4, 1, 0.6],
  },
  rim: {
    pool: { cx: 500, cy: 280, rx: 520, ry: 260, opacity: 0.32 },
    floorGlow: { cx: 500, rx: 360, opacity: 0.2 },
    rim: [0, 0.5, 1, 0.5, true],
  },
};

/** Placement (scale) per silhouette in a 1000×700 frame. Shapes are drawn in a 300×300 box, base at y=300. */
const SCALE: Record<Silhouette, number> = {
  piano: 1.2,
  grand: 1.4,
  synth: 1.2,
  guitar: 1.45,
  drums: 1.4,
  wind: 1.3,
  strings: 1.45,
  studio: 1.35,
  accessories: 1.2,
};

export default function ArtPlaceholder({
  silhouette,
  light,
  label,
  aspect = '10 / 7',
  animated = true,
}: {
  silhouette: Silhouette;
  light: LightSetup;
  label: string;
  /** Frame aspect ratio ("w / h"): wide frames widen the room instead of cropping the instrument. */
  aspect?: string;
  /** Ambient motion: beam sway, breathing light pool, drifting dust. */
  animated?: boolean;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const L = LIGHTS[light];
  const s = SCALE[silhouette];
  const tx = 500 - 150 * s;
  const ty = FLOOR - 300 * s;
  const id = (n: string) => `${n}-${uid}`;
  const [x1, y1, x2, y2, both] = L.rim;
  const [aw, ah] = aspect.split('/').map((n) => parseFloat(n));
  const W = Math.max(1000, (700 * aw) / ah);
  const vx = -(W - 1000) / 2;

  return (
    <svg className={`art-placeholder${animated ? ' is-animated' : ''}`} viewBox={`${vx} 0 ${W} 700`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${label} — placeholder image`}>
      <defs>
        <radialGradient id={id('pool')}>
          <stop offset="0" stopColor="#3b6d93" stopOpacity="1" />
          <stop offset="0.45" stopColor="#1d4566" stopOpacity="0.55" />
          <stop offset="1" stopColor="#0b1b2b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('beam')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a9cdeb" stopOpacity="0.5" />
          <stop offset="0.7" stopColor="#6f9fc6" stopOpacity="0.12" />
          <stop offset="1" stopColor="#6f9fc6" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id('floor')}>
          <stop offset="0" stopColor="#6d9cc2" stopOpacity="1" />
          <stop offset="1" stopColor="#0b1b2b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id('floorBase')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d2134" />
          <stop offset="1" stopColor="#050c15" />
        </linearGradient>
        <linearGradient id={id('rim')} x1={x1} y1={y1} x2={x2} y2={y2}>
          <stop offset="0" stopColor="#cfe3f5" stopOpacity="0.7" />
          <stop offset={both ? '0.35' : '0.55'} stopColor="#4a83a8" stopOpacity="0.25" />
          <stop offset={both ? '0.65' : '1'} stopColor="#4a83a8" stopOpacity={both ? '0.25' : '0'} />
          {both && <stop offset="1" stopColor="#cfe3f5" stopOpacity="0.7" />}
        </linearGradient>
        <linearGradient id={id('reflFade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={id('reflMask')}>
          <rect x={vx} y={FLOOR} width={W} height="180" fill={`url(#${id('reflFade')})`} />
        </mask>
        <filter id={id('soft')} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <filter id={id('grain')}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <g id={id('inst')}>
          <InstrumentShape kind={silhouette} />
        </g>
      </defs>

      {/* Night room: wall lit by the setup's key source */}
      <rect x={vx} width={W} height="700" fill="#071321" />
      <ellipse className="art-pool" cx={L.pool.cx} cy={L.pool.cy} rx={L.pool.rx} ry={L.pool.ry} fill={`url(#${id('pool')})`} opacity={L.pool.opacity} />

      {/* Floor */}
      <rect x={vx} y={FLOOR} width={W} height={700 - FLOOR} fill={`url(#${id('floorBase')})`} />
      <ellipse cx={L.floorGlow.cx} cy={FLOOR + 14} rx={L.floorGlow.rx} ry="46" fill={`url(#${id('floor')})`} opacity={L.floorGlow.opacity} />

      {/* Volumetric beam */}
      {L.beam && (
        <g className="art-beam">
          <polygon points={L.beam} fill={`url(#${id('beam')})`} filter={`url(#${id('soft')})`} />
        </g>
      )}

      {/* Dust motes drifting through the light */}
      {animated && (
        <g className="art-dust">
          {DUST.map(([x, y, r, d], i) => (
            <circle key={i} cx={L.floorGlow.cx - 160 + x} cy={y} r={r} style={{ animationDelay: `${d}s` }} />
          ))}
        </g>
      )}

      {/* Reflection on the gloss floor */}
      <g mask={`url(#${id('reflMask')})`}>
        <g transform={`translate(${tx} ${FLOOR * 2 - ty}) scale(${s} ${-s})`}>
          <use href={`#${id('inst')}`} />
        </g>
      </g>

      {/* Instrument with rim highlights */}
      <g transform={`translate(${tx} ${ty}) scale(${s})`} stroke={`url(#${id('rim')})`} strokeWidth={1.1 / s} strokeLinejoin="round">
        <use href={`#${id('inst')}`} />
      </g>

      {/* Film grain */}
      <rect x={vx} width={W} height="700" filter={`url(#${id('grain')})`} opacity="0.09" style={{ mixBlendMode: 'overlay' }} />
    </svg>
  );
}

export function InstrumentShape({ kind }: { kind: Silhouette }) {
  const line = { fill: 'none', stroke: INK, strokeLinecap: 'round' as const };
  switch (kind) {
    case 'piano':
      return (
        <g fill={INK}>
          <rect x="22" y="18" width="256" height="10" rx="2" />
          <rect x="30" y="28" width="240" height="122" />
          <rect x="70" y="110" width="160" height="22" fill="#0a131d" />
          <rect x="16" y="148" width="268" height="20" rx="2" />
          <rect x="24" y="151" width="252" height="6" fill={KEYS} opacity="0.75" stroke="none" />
          <rect x="34" y="168" width="232" height="114" />
          <rect x="26" y="282" width="20" height="18" />
          <rect x="254" y="282" width="20" height="18" />
          {[136, 148, 160].map((x) => (
            <rect key={x} x={x} y="288" width="6" height="10" rx="1" fill={GOLD} opacity="0.85" stroke="none" />
          ))}
        </g>
      );
    case 'grand':
      // Side profile, lid raised on its prop stick.
      return (
        <g fill={INK}>
          <path d="M58 146 L292 146 L128 22 Z" fill="#0b1724" />
          <path d="M210 146 L176 66" {...line} strokeWidth="3" />
          <path d="M14 140 L60 112 L66 118 L24 146 Z" />
          <path d="M8 146 L280 146 Q298 146 298 164 L298 182 Q298 194 284 194 L8 194 Z" />
          <rect x="0" y="152" width="58" height="12" rx="2" />
          <rect x="4" y="155" width="50" height="5" fill={KEYS} opacity="0.75" stroke="none" />
          <rect x="22" y="194" width="16" height="96" />
          <rect x="258" y="194" width="16" height="96" />
          <path d="M140 194 L134 284 M156 194 L162 284" {...line} strokeWidth="4" />
          <rect x="126" y="282" width="44" height="6" rx="2" />
          {[134, 145, 156].map((x) => (
            <rect key={x} x={x} y="288" width="7" height="8" rx="1" fill={GOLD} opacity="0.85" stroke="none" />
          ))}
          <rect x="18" y="290" width="24" height="10" rx="2" />
          <rect x="254" y="290" width="24" height="10" rx="2" />
        </g>
      );
    case 'synth':
      return (
        <g fill={INK}>
          <path d="M70 214 L125 300 M125 214 L70 300 M175 214 L230 300 M230 214 L175 300" {...line} strokeWidth="6" />
          <rect x="0" y="168" width="300" height="48" rx="6" />
          <rect x="14" y="196" width="272" height="13" fill={KEYS} opacity="0.7" stroke="none" />
          {Array.from({ length: 8 }, (_, i) => (
            <circle key={i} cx={24 + i * 16} cy="181" r="4" fill={KEYS} opacity="0.35" stroke="none" />
          ))}
          <rect x="200" y="176" width="70" height="10" rx="2" fill="#16314a" stroke="none" />
        </g>
      );
    case 'guitar':
      return (
        <g fill={INK}>
          <path d="M150 266 L112 300 M150 266 L188 300" {...line} strokeWidth="5" />
          <rect x="144" y="30" width="12" height="134" />
          <path d="M140 32 L160 32 L163 4 L137 4 Z" />
          <path d="M150 292 C100 292 88 262 92 238 C95 218 110 213 108 198 C106 183 92 175 98 158 C104 143 122 145 132 153 L168 153 C178 145 196 143 202 158 C208 175 194 183 192 198 C190 213 205 218 208 238 C212 262 200 292 150 292 Z" />
          <rect x="136" y="200" width="28" height="9" rx="2" fill="#16314a" stroke="none" />
          <rect x="136" y="232" width="28" height="9" rx="2" fill="#16314a" stroke="none" />
        </g>
      );
    case 'drums':
      return (
        <g fill={INK}>
          <path d="M40 112 L40 300 M262 94 L262 300 M58 222 L48 300 M58 222 L72 300 M245 238 L238 300 M245 238 L256 300" {...line} strokeWidth="3" />
          <ellipse cx="40" cy="110" rx="54" ry="6" transform="rotate(-8 40 110)" fill="#1a2c3c" />
          <ellipse cx="262" cy="92" rx="58" ry="6" transform="rotate(6 262 92)" fill="#1a2c3c" />
          <ellipse cx="110" cy="160" rx="34" ry="24" />
          <ellipse cx="192" cy="156" rx="36" ry="25" />
          <rect x="22" y="208" width="72" height="22" rx="4" />
          <rect x="212" y="212" width="66" height="34" rx="5" />
          <circle cx="150" cy="236" r="62" />
          <circle cx="150" cy="236" r="50" fill="none" stroke="#1d3a55" strokeWidth="2" />
        </g>
      );
    case 'wind':
      return (
        <g fill={INK}>
          <path d="M128 18 C150 14 168 24 168 44 L176 200 C179 248 200 284 236 280 C266 276 272 240 256 218 L244 224 C252 240 248 262 232 264 C210 266 196 245 194 205 L186 52 C185 36 170 28 150 32 L130 34 Z" />
          {[70, 100, 130, 160, 190].map((y) => (
            <circle key={y} cx={186} cy={y} r="5" fill={GOLD} opacity="0.55" stroke="none" />
          ))}
          <ellipse cx="246" cy="222" rx="14" ry="6" fill="#0d2134" />
        </g>
      );
    case 'strings':
      return (
        <g fill={INK}>
          <circle cx="150" cy="16" r="10" />
          <rect x="145" y="22" width="10" height="104" />
          <path d="M150 120 C110 120 95 140 100 165 C104 185 118 190 118 200 C118 210 95 220 92 250 C88 283 120 296 150 296 C180 296 212 283 208 250 C205 220 182 210 182 200 C182 190 196 185 200 165 C205 140 190 120 150 120 Z" />
          <path d="M128 200 C124 214 132 226 128 238 M172 200 C176 214 168 226 172 238" fill="none" stroke="#1d3a55" strokeWidth="2.5" />
          <path d="M150 296 L150 300" {...line} strokeWidth="3" />
        </g>
      );
    case 'studio':
      return (
        <g fill={INK}>
          <path d="M150 278 L96 300 M150 278 L204 300 M150 278 L150 300" {...line} strokeWidth="5" />
          <rect x="147" y="160" width="6" height="120" />
          <rect x="144" y="136" width="12" height="28" />
          <ellipse cx="150" cy="92" rx="48" ry="12" fill="none" stroke={INK} strokeWidth="5" />
          <rect x="122" y="18" width="56" height="122" rx="28" />
          {[44, 56, 68, 80].map((y) => (
            <line key={y} x1="128" x2="172" y1={y} y2={y} stroke={KEYS} strokeOpacity="0.18" strokeWidth="1.5" />
          ))}
          <rect x="140" y="104" width="20" height="4" rx="1" fill={GOLD} opacity="0.7" stroke="none" />
        </g>
      );
    case 'accessories':
      return (
        <g fill={INK}>
          <ellipse cx="150" cy="296" rx="62" ry="6" />
          <rect x="146" y="96" width="8" height="200" />
          <path d="M92 156 C92 66 208 66 208 156" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />
          <rect x="74" y="140" width="34" height="66" rx="14" />
          <rect x="192" y="140" width="34" height="66" rx="14" />
          <rect x="86" y="148" width="4" height="50" rx="2" fill={KEYS} opacity="0.25" stroke="none" />
        </g>
      );
  }
}
