'use client';

import { Fragment, forwardRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import Link from 'next/link';
import { FINISHES, PRODUCT, sceneState } from '@/lib/sceneState';
import { formatPrice } from '@/lib/products';
import { useCart } from '@/lib/cart';

type Props = {
  /** In the reduced-motion / static layouts the panel is visible from the start. */
  staticLayout?: boolean;
};


const ProductInformation = forwardRef<HTMLDivElement, Props>(function ProductInformation(
  { staticLayout },
  ref,
) {
  const [finish, setFinish] = useState(0);
  const cart = useCart();
  const [status, setStatus] = useState<'idle' | 'adding' | 'added'>('idle');

  const chooseFinish = (i: number) => {
    setFinish(i);
    // Tween the 3D lacquer to the chosen finish (scroll state's finishLock = 1 here).
    gsap.to(sceneState, { userFinish: i, duration: 0.9, ease: 'power2.inOut', overwrite: 'auto' });
  };

  const add = () => {
    if (status !== 'idle') return;
    setStatus('adding');
    window.setTimeout(() => {
      setStatus('added');
      cart.add(PRODUCT.id, FINISHES[finish].name, 1);
      window.setTimeout(() => setStatus('idle'), 2200);
    }, 650);
  };

  return (
    <div ref={ref} className={`panel panel--product${staticLayout ? ' is-static' : ''}`} aria-labelledby="product-name">
      <p className="eyebrow">05 — The instrument</p>
      <h2 id="product-name" className="product__name">
        {PRODUCT.name.split(' ').map((word, i) => (
          <Fragment key={i}>
            {i > 0 && ' '}
            <span style={{ whiteSpace: 'nowrap' }}>{word}</span>
          </Fragment>
        ))}
      </h2>
      <p className="product__tagline">{PRODUCT.tagline}</p>

      <div className="product__price-row">
        <span className="product__price">{formatPrice(PRODUCT.price)}</span>
        <span className="product__note">Incl. GST · Free insured delivery</span>
      </div>

      <p className="product__desc">{PRODUCT.description}</p>

      <fieldset className="finish-picker">
        <legend>
          Finish <span className="finish-picker__name">{FINISHES[finish].name}</span>
        </legend>
        <div className="finish-picker__row">
          {FINISHES.map((f, i) => (
            <motion.button
              key={f.name}
              type="button"
              className={`swatch${i === finish ? ' is-active' : ''}`}
              style={{ background: f.swatch }}
              aria-label={f.name}
              aria-pressed={i === finish}
              onClick={() => chooseFinish(i)}
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.92 }}
            />
          ))}
        </div>
      </fieldset>

      <dl className="specs">
        {PRODUCT.specs.map(([k, v]) => (
          <div key={k} className="specs__row">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <motion.button
        type="button"
        className={`cta cta--${status}`}
        onClick={add}
        whileHover={status === 'idle' ? { scale: 1.02 } : undefined}
        whileTap={status === 'idle' ? { scale: 0.97 } : undefined}
        aria-live="polite"
        layout
      >
        <span className="cta__shine" aria-hidden />
        <AnimatePresence mode="wait" initial={false}>
          {status === 'idle' && (
            <motion.span key="idle" className="cta__label" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>
              Add to cart <span className="cta__sep">—</span> {formatPrice(PRODUCT.price)}
            </motion.span>
          )}
          {status === 'adding' && (
            <motion.span key="adding" className="cta__label" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>
              <motion.span
                className="cta__spinner"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
              />
              Reserving yours…
            </motion.span>
          )}
          {status === 'added' && (
            <motion.span key="added" className="cta__label" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                <motion.path
                  d="M4 12.5l5 5L20 6.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                />
              </svg>
              Added to cart
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
      <p className="product__fine">
        Ships in 3–5 days, insured across India. Includes hardshell case.{' '}
        <Link href={`/product/${PRODUCT.id}`} className="link-inline">Full details</Link>
      </p>
    </div>
  );
});

export default ProductInformation;
