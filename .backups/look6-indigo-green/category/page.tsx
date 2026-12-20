import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import CategoryView from '@/components/shop/CategoryView';
import Amp from '@/components/site/Amp';
import { CATEGORIES } from '@/lib/catalog';
import { CATEGORY_IMAGES } from '@/lib/productImages';
import { formatPrice, fromPrice, productsByCategory, subcategories } from '@/lib/products';

type Params = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  return { title: cat ? cat.name : 'Not found', description: cat?.blurb };
}

export default async function CategoryPage({ params }: Params) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) notFound();
  const products = productsByCategory(cat.slug);
  const image = CATEGORY_IMAGES[cat.slug];

  return (
    <main className="page container">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link> <span aria-hidden>/</span> <Link href="/shop">Shop</Link> <span aria-hidden>/</span>{' '}
        <span aria-current="page">{cat.name}</span>
      </nav>

      <header className="plp-head">
        {image && (
          <div className="plp-head__media">
            <Image src={image} alt="" fill sizes="(max-width: 1320px) 100vw, 1320px" priority />
          </div>
        )}
        <div className="plp-head__body">
          <h1 className="plp-head__title">
            <Amp>{cat.name}</Amp>
          </h1>
          <p className="plp-head__text">
            {cat.blurb} {products.length} models from {formatPrice(fromPrice(cat.slug))}.
          </p>
        </div>
      </header>

      <CategoryView products={products} groups={subcategories(cat.slug)} />
    </main>
  );
}
