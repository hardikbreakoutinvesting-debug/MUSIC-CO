'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import ProductCard from './ProductCard';
import { ChevronIcon } from '@/components/site/Icons';
import type { Product } from '@/lib/products';

/** Horizontally scrolling row of product cards with previous/next buttons. */
export default function ProductRail({ products, label }: { products: Product[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <div className="rail" role="region" aria-label={label}>
      <button type="button" className="rail__btn rail__btn--prev" onClick={() => move(-1)} disabled={edges.start} aria-label="Previous products">
        <ChevronIcon dir="left" />
      </button>
      <div className="rail__track" ref={track} onScroll={update}>
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <button type="button" className="rail__btn rail__btn--next" onClick={() => move(1)} disabled={edges.end} aria-label="Next products">
        <ChevronIcon />
      </button>
    </div>
  );
}
