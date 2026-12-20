'use client';

import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { CHAPTERS, FINISHES, sceneState, scrollMeta } from '@/lib/sceneState';
import { useSceneValue } from '@/lib/hooks';

/* --------------------------------- Scene 1 -------------------------------- */

const lineVariants = {
  hidden: { y: '110%' },
  show: (i: number) => ({ y: '0%', transition: { duration: 1.3, delay: 0.9 + i * 0.18, ease: [0.16, 1, 0.3, 1] as const } }),
};

export const HeroCopy = forwardRef<HTMLDivElement, { ready: boolean; staticLayout?: boolean }>(function HeroCopy(
  { ready, staticLayout },
  ref,
) {
  const animate = ready || staticLayout ? 'show' : 'hidden';
  return (
    <div ref={ref} className={`panel panel--hero${staticLayout ? ' is-static' : ''}`}>
      <motion.p
        className="eyebrow"
        initial={{ opacity: 0, letterSpacing: '0.6em' }}
        animate={ready || staticLayout ? { opacity: 1, letterSpacing: '0.32em' } : undefined}
        transition={{ duration: 1.6, delay: 0.6, ease: 'easeOut' }}
      >
        Chirag Music Co. · Meridian S-1
      </motion.p>
      <h1 className="hero__title">
        {['More than music.', "It's your identity."].map((line, i) => (
          <span key={line} className="hero__mask">
            <motion.span
              className={`hero__line${i === 1 ? ' hero__line--accent' : ''}`}
              custom={i}
              variants={lineVariants}
              initial={staticLayout ? 'show' : 'hidden'}
              animate={animate}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h1>
      <motion.p
        className="hero__sub"
        initial={{ opacity: 0, y: 12 }}
        animate={ready || staticLayout ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 1, delay: 1.7, ease: 'easeOut' }}
      >
        A solid-body electric, built by hand for the player you are becoming.
      </motion.p>
    </div>
  );
});

export const ScrollHint = forwardRef<HTMLDivElement, { ready: boolean }>(function ScrollHint({ ready }, ref) {
  return (
    <div ref={ref} className="scroll-hint" aria-hidden>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ delay: 2.4, duration: 1 }}>
        <span>Scroll to explore</span>
        <span className="scroll-hint__track">
          <span className="scroll-hint__thumb" />
        </span>
      </motion.div>
    </div>
  );
});

/* --------------------------------- Scene 2 -------------------------------- */

export const RotationCopy = forwardRef<HTMLDivElement, { staticLayout?: boolean }>(function RotationCopy({ staticLayout }, ref) {
  return (
    <div ref={ref} className={`panel panel--rotation${staticLayout ? ' is-static' : ''}`}>
      <p className="eyebrow">02 — Form</p>
      <h2 className="panel__title">
        Every angle,
        <br />
        <em>considered.</em>
      </h2>
      <p className="panel__body">
        Sculpted contours, a carved heel and a body balanced to sit perfectly — standing or seated. Turn it over. There is no
        wrong side.
      </p>
    </div>
  );
});

/* --------------------------------- Scene 3 -------------------------------- */

const COMPONENTS = [
  { k: 'Neck', v: 'Roasted maple, hand-rolled edges, ebony board with 22 stainless frets.' },
  { k: 'Pickups', v: 'SN-90 humbuckers, wound in-house — glassy cleans, throaty drive.' },
  { k: 'Bridge & strings', v: 'Locking bridge with brass saddles. Sustain you can feel in your chest.' },
  { k: 'Electronics', v: 'Hand-wired CTS pots and a 3-way switch. Nothing you don’t need.' },
];

export const ComponentsCopy = forwardRef<HTMLDivElement, { staticLayout?: boolean }>(function ComponentsCopy(
  { staticLayout },
  ref,
) {
  return (
    <div ref={ref} className={`panel panel--components${staticLayout ? ' is-static' : ''}`}>
      <p className="eyebrow">03 — Anatomy</p>
      <h2 className="panel__title">
        Built from
        <br />
        <em>the inside out.</em>
      </h2>
      <ul className="component-list">
        {COMPONENTS.map((c, i) => (
          <li key={c.k} data-component-item>
            <span className="component-list__idx">{String(i + 1).padStart(2, '0')}</span>
            <span>
              <strong>{c.k}</strong>
              <span>{c.v}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
});

/* --------------------------------- Scene 4 -------------------------------- */

export const CraftCopy = forwardRef<HTMLDivElement, { staticLayout?: boolean }>(function CraftCopy({ staticLayout }, ref) {
  const current = useSceneValue(() => Math.round(sceneState.finish), 0);
  return (
    <div ref={ref} className={`panel panel--craft${staticLayout ? ' is-static' : ''}`}>
      <p className="eyebrow">04 — Craft</p>
      <h2 className="panel__title">
        Grain you can
        <br />
        <em>almost feel.</em>
      </h2>
      <p className="panel__body">
        Each body is bookmatched from a single board of swamp ash, then hand-rubbed through eleven coats of nitrocellulose.
        No two are alike — yours will age with you.
      </p>
      <ul className="finish-list" aria-label="Available finishes">
        {FINISHES.map((f, i) => (
          <li key={f.name} className={i === current && !staticLayout ? 'is-current' : ''}>
            <span className="finish-list__swatch" style={{ background: f.swatch }} />
            {f.name}
          </li>
        ))}
      </ul>
    </div>
  );
});

/* ----------------------------- Chapter indicator --------------------------- */

export function ChapterIndicator() {
  const idx = useSceneValue(() => {
    const p = scrollMeta.progress;
    let i = 0;
    CHAPTERS.forEach((c, j) => p >= c.start && (i = j));
    return i;
  }, 0);
  return (
    <nav className="chapters" aria-label="Story progress">
      {CHAPTERS.map((c, i) => (
        <span key={c.id} className={`chapters__item${i === idx ? ' is-active' : ''}${i < idx ? ' is-past' : ''}`}>
          <span className="chapters__id">{c.id}</span>
          <span className="chapters__title">{c.title}</span>
        </span>
      ))}
    </nav>
  );
}
