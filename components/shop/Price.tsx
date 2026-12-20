import { formatPrice, type Product } from '@/lib/products';

export default function Price({ product, qty = 1, large }: { product: Pick<Product, 'price' | 'mrp' | 'off'>; qty?: number; large?: boolean }) {
  return (
    <span className={`price${large ? ' price--lg' : ''}`}>
      <span className="price__now">{formatPrice(product.price * qty)}</span>
      {product.mrp && (
        <>
          <span className="price__mrp">
            <span className="visually-hidden">MRP </span>
            {formatPrice(product.mrp * qty)}
          </span>
          <span className="price__off">{product.off}% off</span>
        </>
      )}
    </span>
  );
}
