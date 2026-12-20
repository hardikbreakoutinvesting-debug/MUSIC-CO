'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ProductCard from './ProductCard';
import { CloseIcon } from '@/components/site/Icons';
import type { Product } from '@/lib/products';

type Sort = 'featured' | 'price-asc' | 'price-desc' | 'discount' | 'rating' | 'name';

const PRICE_BANDS = [
  { id: 'u25', label: 'Under ₹25,000', min: 0, max: 25000 },
  { id: '25-100', label: '₹25,000 – ₹1,00,000', min: 25000, max: 100000 },
  { id: '100-300', label: '₹1,00,000 – ₹3,00,000', min: 100000, max: 300000 },
  { id: 'o300', label: 'Over ₹3,00,000', min: 300000, max: Infinity },
];
const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Product listing: filter sidebar (type, price, availability, offers),
 * applied-filter chips, sort and an animated grid.
 */
export default function CategoryView({
  products,
  groups,
  groupBy = 'sub',
  groupTitle = 'Type',
  groupLabels,
  defaultSort = 'featured',
}: {
  products: Product[];
  groups: string[];
  groupBy?: 'sub' | 'category';
  groupTitle?: string;
  /** Display names for group keys (e.g. category slug → name). */
  groupLabels?: Record<string, string>;
  defaultSort?: Sort;
}) {
  const [group, setGroup] = useState<string[]>([]);
  const [band, setBand] = useState<string | null>(null);
  const [inStock, setInStock] = useState(false);
  const [onSale, setOnSale] = useState(false);
  const [sort, setSort] = useState<Sort>(defaultSort);

  const label = (g: string) => groupLabels?.[g] ?? g;
  const bands = PRICE_BANDS.filter((b) => products.some((p) => p.price >= b.min && p.price < b.max));

  const visible = useMemo(() => {
    const b = PRICE_BANDS.find((x) => x.id === band);
    const list = products.filter(
      (p) =>
        (!group.length || group.includes(p[groupBy])) &&
        (!b || (p.price >= b.min && p.price < b.max)) &&
        (!inStock || p.inStock) &&
        (!onSale || !!p.mrp),
    );
    const s = [...list];
    if (sort === 'price-asc') s.sort((a, c) => a.price - c.price);
    else if (sort === 'price-desc') s.sort((a, c) => c.price - a.price);
    else if (sort === 'discount') s.sort((a, c) => (c.off ?? 0) - (a.off ?? 0));
    else if (sort === 'rating') s.sort((a, c) => c.rating - a.rating);
    else if (sort === 'name') s.sort((a, c) => a.name.localeCompare(c.name));
    else s.sort((a, c) => (a.featured ?? 99) - (c.featured ?? 99));
    return s;
  }, [products, group, groupBy, band, inStock, onSale, sort]);

  const toggleGroup = (g: string) => setGroup((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]));
  const clear = () => {
    setGroup([]);
    setBand(null);
    setInStock(false);
    setOnSale(false);
  };

  const chips: { key: string; text: string; off: () => void }[] = [
    ...group.map((g) => ({ key: `g-${g}`, text: label(g), off: () => toggleGroup(g) })),
    ...(band ? [{ key: 'band', text: PRICE_BANDS.find((b) => b.id === band)!.label, off: () => setBand(null) }] : []),
    ...(inStock ? [{ key: 'stock', text: 'In stock', off: () => setInStock(false) }] : []),
    ...(onSale ? [{ key: 'sale', text: 'On offer', off: () => setOnSale(false) }] : []),
  ];

  return (
    <div className="plp">
      <details className="filters" open>
        <summary className="filters__head">
          Filters
          {chips.length > 0 && (
            <button
              type="button"
              className="link-btn"
              onClick={(e) => {
                e.preventDefault();
                clear();
              }}
            >
              Clear all
            </button>
          )}
        </summary>

        {groups.length > 1 && (
          <div className="fgroup">
            <p className="fgroup__title">{groupTitle}</p>
            {groups.map((g) => (
              <label key={g} className="fopt">
                <input type="checkbox" checked={group.includes(g)} onChange={() => toggleGroup(g)} />
                {label(g)}
                <span className="fopt__count">{products.filter((p) => p[groupBy] === g).length}</span>
              </label>
            ))}
          </div>
        )}

        {bands.length > 1 && (
          <div className="fgroup">
            <p className="fgroup__title">Price</p>
            {bands.map((b) => (
              <label key={b.id} className="fopt">
                <input type="radio" name="price-band" checked={band === b.id} onChange={() => setBand(b.id)} />
                {b.label}
                <span className="fopt__count">{products.filter((p) => p.price >= b.min && p.price < b.max).length}</span>
              </label>
            ))}
          </div>
        )}

        <div className="fgroup">
          <p className="fgroup__title">Availability & offers</p>
          <label className="fopt">
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
            In stock, ready to ship
            <span className="fopt__count">{products.filter((p) => p.inStock).length}</span>
          </label>
          <label className="fopt">
            <input type="checkbox" checked={onSale} onChange={(e) => setOnSale(e.target.checked)} />
            On offer
            <span className="fopt__count">{products.filter((p) => p.mrp).length}</span>
          </label>
        </div>
      </details>

      <div>
        <div className="plp__bar">
          <p className="plp__count" aria-live="polite">
            <strong>{visible.length}</strong> {visible.length === 1 ? 'product' : 'products'}
          </p>
          <label className="select">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="discount">Biggest discount</option>
              <option value="rating">Top rated</option>
              <option value="name">Name A–Z</option>
            </select>
          </label>
        </div>

        {chips.length > 0 && (
          <div className="applied">
            {chips.map((c) => (
              <button key={c.key} type="button" className="applied__chip" onClick={c.off} aria-label={`Remove filter ${c.text}`}>
                {c.text} <CloseIcon size={12} />
              </button>
            ))}
          </div>
        )}

        {visible.length === 0 ? (
          <div className="empty">
            <h3>No products match these filters</h3>
            <p>Try removing a filter to see more instruments.</p>
            <button type="button" className="btn btn--outline" onClick={clear}>
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid grid--3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.5, delay: Math.min(i, 8) * 0.04, ease: EASE } }}
                  exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
                  transition={{ layout: { duration: 0.45, ease: EASE } }}
                >
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
