import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Product } from '@/lib/products';
import { InstrumentShape } from '@/components/showroom/ArtPlaceholder';

/**
 * Product photo in a uniform tile. If a product has no photo yet, a neutral
 * studio-style illustration is drawn instead so the grid never has holes.
 */
export default function ProductImage({
  product,
  aspect = '1 / 1',
  sizes = '(max-width: 640px) 50vw, (max-width: 1180px) 33vw, 260px',
  priority,
  style,
}: {
  product: Pick<Product, 'name' | 'image' | 'silhouette'>;
  aspect?: string;
  sizes?: string;
  priority?: boolean;
  style?: CSSProperties;
}) {
  return (
    <div className="pimg" style={{ aspectRatio: aspect, ...style }}>
      {product.image ? (
        <Image src={product.image} alt={product.name} fill sizes={sizes} priority={priority} />
      ) : (
        <svg viewBox="0 0 400 400" role="img" aria-label={`${product.name} (illustration)`}>
          <defs>
            <radialGradient id="pimg-bg" cx="50%" cy="38%" r="75%">
              <stop offset="0" stopColor="#f3efe7" />
              <stop offset="1" stopColor="#dcd5c7" />
            </radialGradient>
          </defs>
          <rect width="400" height="400" fill="url(#pimg-bg)" />
          <ellipse cx="200" cy="338" rx="120" ry="12" fill="#151412" opacity="0.14" />
          <g transform="translate(65 50) scale(0.9)">
            <InstrumentShape kind={product.silhouette} />
          </g>
        </svg>
      )}
    </div>
  );
}
