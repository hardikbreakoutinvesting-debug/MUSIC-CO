'use client';

import { ReactNode, useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type Variants,
} from 'framer-motion';

export const EASE = [0.16, 1, 0.3, 1] as const;

/* -------------------------------------------------------------------------- */
/* Line-mask text reveal: each line slides up from behind a mask.              */
/* -------------------------------------------------------------------------- */
export function RevealLines({
  lines,
  as: Tag = 'h2',
  className,
  delay = 0,
}: {
  lines: ReactNode[];
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  delay?: number;
}) {
  // The heading itself is observed: the inner spans start translated out of
  // their overflow-hidden masks, so observing them could never report "in view".
  const M = motion[Tag];
  return (
    <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-4% 0px' }}>
      {lines.map((line, i) => (
        <span key={i} className="mask-line">
          <motion.span
            className="mask-line__inner"
            variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
            transition={{ duration: 1.1, delay: delay + i * 0.12, ease: EASE }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </M>
  );
}

/* -------------------------------------------------------------------------- */
/* Staggered entrance for groups (cards, list items, captions).                */
/* -------------------------------------------------------------------------- */
const groupV: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } };
export const itemV: Variants = {
  hidden: { opacity: 0, y: 34, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE } },
};

export function Stagger({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'ul' | 'section' }) {
  const M = as === 'ul' ? motion.ul : as === 'section' ? motion.section : motion.div;
  return (
    <M className={className} variants={groupV} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-8% 0px' }}>
      {children}
    </M>
  );
}

export function StaggerItem({ children, className, as = 'div' }: { children: ReactNode; className?: string; as?: 'div' | 'li' | 'article' }) {
  const M = as === 'li' ? motion.li : as === 'article' ? motion.article : motion.div;
  return (
    <M className={className} variants={itemV}>
      {children}
    </M>
  );
}

/* -------------------------------------------------------------------------- */
/* Marquee band that drifts on its own and speeds up with scroll velocity.     */
/* -------------------------------------------------------------------------- */
export function Marquee({ items, baseSpeed = 2.2 }: { items: string[]; baseSpeed?: number }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
  const boost = useTransform(velocity, [-2500, 0, 2500], [-5, 0, 5], { clamp: false });
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const b = boost.get();
    if (b < 0) dir.current = -1;
    else if (b > 0) dir.current = 1;
    let next = x.get() - dir.current * baseSpeed * (delta / 1000) * (1 + Math.abs(b));
    // Wrap within one copy (content duplicated below), as a percentage.
    if (next <= -50) next += 50;
    if (next > 0) next -= 50;
    x.set(next);
  });
  const translate = useTransform(x, (v) => `${v}%`);

  const row = items.map((t, i) => (
    <span key={i} className="marquee__item">
      {t}
      <span className="marquee__dot" aria-hidden />
    </span>
  ));
  return (
    <div className="marquee" aria-hidden>
      <motion.div className="marquee__track" style={{ x: translate }}>
        {row}
        {row}
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Spotlight that follows the cursor across a card (sets CSS vars).            */
/* -------------------------------------------------------------------------- */
export function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={`spotlight ${className ?? ''}`}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        ref.current!.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
        ref.current!.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Scroll-linked section tint: lerps background as a section passes through.   */
/* -------------------------------------------------------------------------- */
export function ScrollProgressLine() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end center'] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div ref={ref} className="progress-rule" style={{ scaleX }} aria-hidden />;
}
