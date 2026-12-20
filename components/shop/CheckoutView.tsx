'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ProductImage from './ProductImage';
import { formatPrice } from '@/lib/products';
import { useCart } from '@/lib/cart';

const DELIVERY = [
  { id: 'standard', name: 'Insured standard', note: '3–6 business days', price: 0 },
  { id: 'express', name: 'Express', note: '1–2 business days, metro cities', price: 1500 },
  { id: 'white-glove', name: 'White-glove + setup', note: 'Delivered, unboxed and set up by a technician', price: 4900 },
];
const EASE = [0.16, 1, 0.3, 1] as const;

export default function CheckoutView() {
  const { lines, subtotal, count, clear } = useCart();
  const [delivery, setDelivery] = useState('standard');
  const [placing, setPlacing] = useState(false);
  const [order, setOrder] = useState<{ no: string; total: number; items: number } | null>(null);

  const shipping = DELIVERY.find((d) => d.id === delivery)!.price;
  const savings = lines.reduce((n, l) => n + (l.product.mrp ? (l.product.mrp - l.product.price) * l.qty : 0), 0);
  const total = subtotal + shipping;

  const place = () => {
    setPlacing(true);
    window.setTimeout(() => {
      setOrder({ no: `SN-${Math.floor(100000 + Math.random() * 900000)}`, total, items: count });
      clear();
      setPlacing(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1100);
  };

  if (order) {
    return (
      <main className="page container">
        <motion.section className="confirm" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
          <svg className="confirm__tick" width="72" height="72" viewBox="0 0 64 64" aria-hidden>
            <motion.circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2.5"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: EASE }} />
            <motion.path d="M20 33l8 8 16-18" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.55, ease: 'easeOut' }} />
          </svg>
          <h1 className="confirm__title">Thank you, your order is placed</h1>
          <p className="confirm__text">We’re getting it ready. A technician will inspect and set up your instrument before it ships.</p>
          <p className="confirm__order">
            <span>Order <strong>{order.no}</strong></span>
            <span>{order.items} {order.items === 1 ? 'item' : 'items'}</span>
            <span>Total <strong>{formatPrice(order.total)}</strong></span>
          </p>
          <p className="confirm__note">This is a demonstration storefront: no payment was taken and nothing will be shipped.</p>
          <div className="confirm__actions">
            <Link href="/shop" className="btn btn--primary">Continue shopping</Link>
            <Link href="/" className="btn btn--outline">Back to home</Link>
          </div>
        </motion.section>
      </main>
    );
  }

  if (lines.length === 0) {
    return (
      <main className="page container">
        <section className="confirm">
          <h1 className="confirm__title">Your cart is empty</h1>
          <p className="confirm__text">Add an instrument to your cart to check out.</p>
          <div className="confirm__actions">
            <Link href="/shop" className="btn btn--primary">Browse instruments</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="page container checkout">
      <h1 className="checkout__title">Checkout</h1>
      <ol className="steps" aria-label="Checkout steps">
        <li className="is-done"><span>✓</span> Cart</li>
        <li className="is-current"><span>2</span> Delivery</li>
        <li><span>3</span> Confirmation</li>
      </ol>

      <div className="checkout__grid">
        <div>
          <p className="demo-banner" role="note">
            <strong>Demo store.</strong> No payment or personal details are collected. Placing the order simply shows the confirmation step.
          </p>
          <section className="panel-card">
            <h2 className="panel-card__title">Delivery method</h2>
            <fieldset className="delivery">
              <legend className="visually-hidden">Delivery method</legend>
              {DELIVERY.map((d) => (
                <label key={d.id} className={`delivery__opt${delivery === d.id ? ' is-active' : ''}`}>
                  <input type="radio" name="delivery" value={d.id} checked={delivery === d.id} onChange={() => setDelivery(d.id)} />
                  <span>
                    <span className="delivery__name">{d.name}</span>
                    <span className="delivery__note">{d.note}</span>
                  </span>
                  <span className={`delivery__price${d.price ? '' : ' delivery__price--free'}`}>{d.price ? formatPrice(d.price) : 'FREE'}</span>
                </label>
              ))}
            </fieldset>
          </section>
        </div>

        <aside className="panel-card summary" aria-label="Order summary">
          <h2 className="panel-card__title">Order summary ({count})</h2>
          <ul className="summary__lines">
            {lines.map((l) => (
              <li key={l.key} className="summary__line">
                <span className="summary__thumb">
                  <ProductImage product={l.product} sizes="56px" />
                  <span className="summary__qty">{l.qty}</span>
                </span>
                <span>
                  <span className="summary__name">{l.product.name}</span>
                  <span className="summary__finish">{l.finish}</span>
                </span>
                <span className="summary__price">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="totals">
            <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            {savings > 0 && <div className="is-save"><dt>You save on MRP</dt><dd>−{formatPrice(savings)}</dd></div>}
            <div className={shipping ? '' : 'is-save'}><dt>Delivery</dt><dd>{shipping ? formatPrice(shipping) : 'FREE'}</dd></div>
            <div className="totals__grand">
              <dt>Total <small>incl. GST</small></dt>
              <dd>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={total} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} style={{ display: 'inline-block' }}>
                    {formatPrice(total)}
                  </motion.span>
                </AnimatePresence>
              </dd>
            </div>
          </dl>
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={place} disabled={placing}>
            {placing ? 'Placing order…' : 'Place demo order'}
          </button>
          <p className="summary__fine">Nothing is charged for a demo order.</p>
        </aside>
      </div>
    </main>
  );
}
