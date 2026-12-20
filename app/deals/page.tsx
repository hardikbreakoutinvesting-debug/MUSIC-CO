import type { Metadata } from 'next';
import Link from 'next/link';
import CategoryView from '@/components/shop/CategoryView';
import { CATEGORIES } from '@/lib/catalog';
import { deals } from '@/lib/products';

export const metadata: Metadata = { title: 'Deals' };

export default function DealsPage() {
  const products = deals();
  const best = Math.max(...products.map((p) => p.off ?? 0));
  const labels = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.name]));
  const groups = CATEGORIES.map((c) => c.slug).filter((s) => products.some((p) => p.category === s));

  return (
    <main className="page container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span aria-hidden>/</span> <span aria-current="page">Deals</span>
      </nav>
      <header className="plp-head plp-head--plain">
        <div className="plp-head__body">
          <h1 className="plp-head__title">Deals</h1>
          <p className="plp-head__text">
            {products.length} instruments on offer, up to {best}% off MRP.
          </p>
        </div>
      </header>
      <CategoryView products={products} groups={groups} groupBy="category" groupTitle="Category" groupLabels={labels} defaultSort="discount" />
    </main>
  );
}
