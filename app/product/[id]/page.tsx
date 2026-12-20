import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductDetail from '@/components/shop/ProductDetail';
import { PRODUCTS, productById } from '@/lib/products';

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const p = productById(id);
  return { title: p ? p.name : 'Not found', description: p?.subtitle };
}

export default async function ProductPage({ params }: Params) {
  const { id } = await params;
  const product = productById(id);
  if (!product) notFound();
  return <ProductDetail id={product.id} />;
}
