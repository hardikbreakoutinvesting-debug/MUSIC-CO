'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowIcon, ChevronIcon } from '@/components/site/Icons';

export type Slide = {
  tag: string;
  tagKind?: 'sale' | 'blue';
  title: string;
  text: string;
  cta: string;
  href: string;
  image?: string;
};

const INTERVAL = 6000;

export default function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const go = (n: number) => setI((n + slides.length) % slides.length);

  useEffect(() => {
    if (paused || reduce) return;
    const t = window.setTimeout(() => setI((v) => (v + 1) % slides.length), INTERVAL);
    return () => window.clearTimeout(t);
  }, [i, paused, reduce, slides.length]);

  const s = slides[i];
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay },
  });

  return (
    <div
      className={`carousel${paused ? ' is-paused' : ''}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Offers"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={i}
          className="slide"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}`}
        >
          {s.image && (
            <motion.div className="slide__media" initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 6.5, ease: 'linear' }}>
              <Image src={s.image} alt="" fill sizes="(max-width: 980px) 100vw, 880px" priority={i === 0} />
            </motion.div>
          )}
          <div className="slide__body">
            <motion.span className={`tag${s.tagKind ? ` tag--${s.tagKind}` : ''}`} {...rise(0.15)}>
              {s.tag}
            </motion.span>
            <motion.h2 className="slide__title" {...rise(0.22)}>
              {s.title}
            </motion.h2>
            <motion.p className="slide__text" {...rise(0.3)}>
              {s.text}
            </motion.p>
            <motion.div {...rise(0.38)}>
              <Link href={s.href} className="btn btn--light btn--lg">
                {s.cta} <ArrowIcon />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="carousel__dots">
        {slides.map((_, n) => (
          <button key={n} type="button" className={`carousel__dot${n === i ? ' is-active' : ''}`} onClick={() => go(n)} aria-label={`Show offer ${n + 1}`} aria-current={n === i}>
            <span />
          </button>
        ))}
      </div>
      <div className="carousel__arrows">
        <button type="button" onClick={() => go(i - 1)} aria-label="Previous offer">
          <ChevronIcon dir="left" />
        </button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Next offer">
          <ChevronIcon />
        </button>
      </div>
    </div>
  );
}
