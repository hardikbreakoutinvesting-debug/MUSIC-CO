'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import CategoryView from './CategoryView';
import { CATEGORIES } from '@/lib/catalog';
import { PRODUCTS, searchProducts } from '@/lib/products';

const LABELS = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.name]));

/** /shop — everything, or search results when ?q= is present. */
export default function ShopResults() {
  const q = (useSearchParams().get('q') ?? '').trim();
  const products = q ? searchProducts(q) : PRODUCTS;
  const groups = CATEGORIES.map((c) => c.slug).filter((s) => products.some((p) => p.category === s));

  return (
    <>
      <header className="plp-head plp-head--plain">
        <div className="plp-head__body">
          <h1 className="plp-head__title">{q ? `Results for “${q}”` : 'All instruments'}</h1>
          <p className="plp-head__text">
            {q ? `${products.length} ${products.length === 1 ? 'product' : 'products'} found.` : `${PRODUCTS.length} instruments across ${CATEGORIES.length} categories. Prices include GST.`}
          </p>
        </div>
      </header>
      {q && products.length === 0 ? (
        <div className="empty">
          <h3>We couldn’t find anything for “{q}”</h3>
          <p>Check the spelling, or browse a category instead.</p>
          <Link href="/shop" className="btn btn--primary">
            Browse all instruments
          </Link>
        </div>
      ) : (
        <CategoryView key={q} products={products} groups={groups} groupBy="category" groupTitle="Category" groupLabels={LABELS} />
      )}
    </>
  );
}
