'use client';

import Link from 'next/link';
import { useState } from 'react';
import ProductImage from './ProductImage';
import Stars from './Stars';
import Price from './Price';
import { CheckIcon } from '@/components/site/Icons';
import type { Product } from '@/lib/products';
import { useCart } from '@/lib/cart';

export default function ProductCard({ product, sizes }: { product: Product; sizes?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  const addToCart = () => {
    add(product.id);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="pcard">
      <Link href={`/product/${product.id}`} className="pcard__media" aria-label={`${product.name}: view details`}>
        <ProductImage product={product} sizes={sizes} />
        <span className="badges">
          {product.off && <span className="badge badge--off">-{product.off}%</span>}
          {product.badge && <span className={`badge badge--${product.badge.toLowerCase()}`}>{product.badge}</span>}
          {product.has3D && <span className="badge badge--3d">3D view</span>}
        </span>
      </Link>
      <div className="pcard__body">
        <p className="pcard__cat">{product.sub}</p>
        <h3 className="pcard__name">
          <Link href={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="pcard__sub">{product.subtitle}</p>
        <Stars rating={product.rating} reviews={product.reviews} />
        <Price product={product} />
        <p className={`pcard__ship${product.inStock ? '' : ' pcard__ship--wait'}`}>
          {product.inStock ? 'In stock · Free delivery' : product.availability}
        </p>
        <button type="button" className={`btn btn--primary btn--sm btn--block pcard__add${added ? ' is-added' : ''}`} onClick={addToCart}>
          {added ? (
            <>
              <CheckIcon /> Added
            </>
          ) : (
            'Add to cart'
          )}
        </button>
      </div>
    </article>
  );
}
