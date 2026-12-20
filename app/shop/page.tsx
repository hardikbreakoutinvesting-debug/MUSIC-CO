import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import ShopResults from '@/components/shop/ShopResults';

export const metadata: Metadata = { title: 'All instruments' };

export default function ShopPage() {
  return (
    <main className="page container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span aria-hidden>/</span> <span aria-current="page">Shop</span>
      </nav>
      <Suspense fallback={null}>
        <ShopResults />
      </Suspense>
    </main>
  );
}
