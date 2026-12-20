import Link from 'next/link';
import { Logo } from './SiteHeader';
import { CATEGORIES } from '@/lib/catalog';

export default function SiteFooter() {
  return (
    <footer className="ftr">
      <div className="container ftr__top">
        <div>
          <Logo />
          <p className="ftr__about">
            Instruments for players who care how things are made. Set up by our technicians, delivered insured to your door.
          </p>
        </div>
        <div>
          <p className="ftr__head">Shop</p>
          <ul className="ftr__cols2">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="ftr__head">Discover</p>
          <ul>
            <li><Link href="/deals">Deals</Link></li>
            <li><Link href="/shop">All instruments</Link></li>
            <li><Link href="/">Meridian S-1 in 3D</Link></li>
            <li><Link href="/credits">Photo credits</Link></li>
          </ul>
        </div>
        <div>
          <p className="ftr__head">Our promise</p>
          <ul>
            <li>Free insured delivery across India</li>
            <li>30-day easy returns</li>
            <li>2-year warranty</li>
            <li>Showroom open 11:00 – 21:00</li>
          </ul>
        </div>
      </div>
      <div className="container ftr__bottom">
        <span>© {new Date().getFullYear()} Chirag Music Co. Prices in ₹, inclusive of GST.</span>
        <span>Demo storefront: products, prices, ratings and photos are sample content. No payments are taken.</span>
      </div>
      <span className="ftr__mega" aria-hidden>
        CHIRAG MUSIC CO.
      </span>
    </footer>
  );
}
