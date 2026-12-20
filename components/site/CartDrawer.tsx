'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart } from '@/lib/cart';
import { formatPrice } from '@/lib/products';
import ProductImage from '@/components/shop/ProductImage';
import { CartIcon, CloseIcon, TruckIcon } from './Icons';

export default function CartDrawer() {
  const { isOpen, close, lines, subtotal, setQty, remove, lastAdded, count } = useCart();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  useEffect(() => {
    if (!isOpen) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, close]);

  // Navigating (e.g. to checkout or a product) closes the drawer.
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => closeRef.current(), [path]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div className="drawer-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} aria-hidden />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 36 }}
          >
            <div className="drawer__head">
              <h2 className="drawer__title">
                Your cart <span className="drawer__count">({count} {count === 1 ? 'item' : 'items'})</span>
              </h2>
              <button ref={closeBtn} type="button" className="icon-btn" onClick={close} aria-label="Close cart">
                <CloseIcon />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="drawer__empty">
                <span className="drawer__empty-icon">
                  <CartIcon size={30} />
                </span>
                <p>Your cart is empty.</p>
                <Link href="/shop" className="btn btn--primary">
                  Start shopping
                </Link>
              </div>
            ) : (
              <>
                <p className="drawer__ship">
                  <TruckIcon size={15} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                  Your order qualifies for free insured delivery.
                </p>
                <ul className="drawer__lines">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li
                        key={l.key}
                        className={`line${l.key === lastAdded ? ' line--new' : ''}`}
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 30, height: 0, paddingTop: 0, paddingBottom: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <Link href={`/product/${l.id}`} className="line__thumb">
                          <ProductImage product={l.product} sizes="76px" />
                        </Link>
                        <div>
                          <div className="line__top">
                            <div>
                              <Link href={`/product/${l.id}`} className="line__name">
                                {l.product.name}
                              </Link>
                              <p className="line__meta">{l.finish}</p>
                            </div>
                            <span className="line__price">{formatPrice(l.lineTotal)}</span>
                          </div>
                          <div className="line__bottom">
                            <div className="qty qty--sm" aria-label={`Quantity of ${l.product.name}`}>
                              <button type="button" onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease quantity">
                                −
                              </button>
                              <span aria-live="polite">{l.qty}</span>
                              <button type="button" onClick={() => setQty(l.key, l.qty + 1)} aria-label="Increase quantity" disabled={l.qty >= 9}>
                                +
                              </button>
                            </div>
                            <button type="button" className="link-btn" onClick={() => remove(l.key)}>
                              Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="drawer__foot">
                  <div className="drawer__row">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <p className="drawer__note">Inclusive of all taxes. Delivery options are chosen at checkout.</p>
                  <Link href="/checkout" className="btn btn--primary btn--lg btn--block">
                    Proceed to checkout
                  </Link>
                  <button type="button" className="btn btn--outline btn--block" onClick={close}>
                    Continue shopping
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
