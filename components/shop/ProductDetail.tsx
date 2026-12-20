'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ProductImage from './ProductImage';
import ProductCard from './ProductCard';
import Stars from './Stars';
import Price from './Price';
import { ArrowIcon, CheckIcon, CubeIcon, ReturnIcon, ShieldIcon, TruckIcon } from '@/components/site/Icons';
import { categoryBySlug } from '@/lib/catalog';
import { formatPrice, productById, productsByCategory } from '@/lib/products';
import { useCart } from '@/lib/cart';

/** Gallery views: the full photo plus two zoomed-in detail crops of it. */
const VIEWS = [
  { label: 'Full view', zoom: 1, origin: '50% 50%' },
  { label: 'Detail', zoom: 1.9, origin: '35% 35%' },
  { label: 'Close-up', zoom: 2.4, origin: '62% 62%' },
];
const TABS = ['Description', 'Specifications', 'Delivery & returns'] as const;

export default function ProductDetail({ id }: { id: string }) {
  const product = productById(id)!;
  const cat = categoryBySlug(product.category);
  const { add } = useCart();
  const router = useRouter();

  const [view, setView] = useState(0);
  const [finish, setFinish] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Description');

  const related = productsByCategory(product.category).filter((p) => p.id !== product.id).slice(0, 4);
  const finishName = product.finishes[finish]?.name;
  const v = VIEWS[view];

  const addToCart = () => {
    add(product.id, finishName, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };
  const buyNow = () => {
    add(product.id, finishName, qty);
    router.push('/checkout');
  };

  return (
    <main className="page container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span aria-hidden>/</span> <Link href="/shop">Shop</Link> <span aria-hidden>/</span>{' '}
        <Link href={`/shop/${cat.slug}`}>{cat.name}</Link> <span aria-hidden>/</span> <span aria-current="page">{product.name}</span>
      </nav>

      <div className="pdp__grid">
        {/* Gallery */}
        <div className="pgal">
          <div className="pgal__thumbs" role="tablist" aria-label="Product views">
            {VIEWS.map((t, i) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={i === view}
                aria-label={t.label}
                className={`pgal__thumb${i === view ? ' is-active' : ''}`}
                style={{ ['--zoom' as string]: t.zoom, ['--origin' as string]: t.origin }}
                onClick={() => setView(i)}
              >
                <ProductImage product={product} sizes="76px" />
              </button>
            ))}
          </div>
          <div
            className="pgal__main"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
              e.currentTarget.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={view} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div className="pgal__zoom" style={{ ['--zoom' as string]: v.zoom, ['--origin' as string]: v.origin }}>
                  <ProductImage product={product} sizes="(max-width: 980px) 100vw, 640px" priority />
                </div>
              </motion.div>
            </AnimatePresence>
            <span className="badges">
              {product.off && <span className="badge badge--off">-{product.off}%</span>}
              {product.badge && <span className={`badge badge--${product.badge.toLowerCase()}`}>{product.badge}</span>}
            </span>
            {product.has3D && (
              <Link href="/" className="btn btn--dark btn--sm pgal__3d">
                <CubeIcon size={16} /> View in 3D
              </Link>
            )}
          </div>
        </div>

        {/* Buy box */}
        <motion.div className="pinfo" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
          <p className="pinfo__brand">
            Chirag Music Co. · {cat.name} · {product.sub}
          </p>
          <h1 className="pinfo__title">{product.name}</h1>
          <p className="pinfo__sub">{product.subtitle}</p>
          <div className="pinfo__rating">
            <Stars rating={product.rating} reviews={product.reviews} showCount={false} />
            <span style={{ color: 'var(--muted)', fontSize: '0.86rem' }}>{product.reviews} ratings</span>
            <span className={`stock${product.inStock ? '' : ' stock--order'}`}>{product.availability}</span>
          </div>

          <div className="pinfo__pricebox">
            <Price product={product} large />
            <p className="pinfo__tax">Inclusive of all taxes · Free insured delivery</p>
            {product.mrp && <span className="pinfo__save">You save {formatPrice(product.mrp - product.price)}</span>}
          </div>

          <p className="pinfo__desc">{product.description}</p>

          {product.finishes.length > 0 && (
            <fieldset className="opt">
              <legend>
                Finish: <strong>{finishName}</strong>
              </legend>
              <div className="opt__row">
                {product.finishes.map((f, i) => (
                  <button
                    key={f.name}
                    type="button"
                    className={`opt__swatch${i === finish ? ' is-active' : ''}`}
                    style={{ background: f.swatch }}
                    aria-label={f.name}
                    aria-pressed={i === finish}
                    title={f.name}
                    onClick={() => setFinish(i)}
                  />
                ))}
              </div>
            </fieldset>
          )}

          <div className="buy">
            <div className="qty" aria-label="Quantity">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" disabled={qty <= 1}>
                −
              </button>
              <span aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(9, q + 1))} aria-label="Increase quantity" disabled={qty >= 9}>
                +
              </button>
            </div>
            <button type="button" className={`btn btn--outline btn--lg btn--addcart${added ? ' is-added' : ''}`} onClick={addToCart}>
              {added ? (
                <>
                  <CheckIcon /> Added to cart
                </>
              ) : (
                'Add to cart'
              )}
            </button>
            <button type="button" className="btn btn--primary btn--lg btn--buynow" onClick={buyNow}>
              Buy now
            </button>
          </div>

          <ul className="perks">
            <li>
              <TruckIcon /> Free insured delivery
            </li>
            <li>
              <ReturnIcon /> 30-day easy returns
            </li>
            <li>
              <ShieldIcon /> 2-year warranty
            </li>
          </ul>
        </motion.div>
      </div>

      {/* Details */}
      <section className="tabs" aria-label="Product details">
        <div className="tabs__list" role="tablist">
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={t === tab} className={`tabs__tab${t === tab ? ' is-active' : ''}`} onClick={() => setTab(t)}>
              {t}
              {t === tab && <motion.span layoutId="tab-ink" className="tabs__ink" transition={{ type: 'spring', stiffness: 480, damping: 38 }} />}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} className="tabs__panel" role="tabpanel" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {tab === 'Description' && (
              <>
                <p>{product.description}</p>
                <p>
                  Every Chirag Music Co. instrument is inspected and set up by our technicians before it ships, so it plays right out of the box.
                </p>
              </>
            )}
            {tab === 'Specifications' && (
              <table className="spec">
                <tbody>
                  {product.specs.map(([k, val]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{val}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Finishes</th>
                    <td>{product.finishes.map((f) => f.name).join(', ')}</td>
                  </tr>
                </tbody>
              </table>
            )}
            {tab === 'Delivery & returns' && (
              <ul className="dlist">
                <li>
                  <CheckIcon /> <span>{product.availability}. Free insured delivery across India; express and white-glove setup available at checkout.</span>
                </li>
                <li>
                  <CheckIcon /> <span>30-day returns: if it isn’t right, we collect it and refund you.</span>
                </li>
                <li>
                  <CheckIcon /> <span>2-year warranty on parts and workmanship.</span>
                </li>
              </ul>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      {related.length > 0 && (
        <section className="sec" aria-label="Related products">
          <div className="sec__head">
            <h2 className="sec__title">You may also like</h2>
            <Link href={`/shop/${cat.slug}`} className="sec__more">
              All {cat.name.toLowerCase()} <ArrowIcon />
            </Link>
          </div>
          <div className="grid grid--4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
