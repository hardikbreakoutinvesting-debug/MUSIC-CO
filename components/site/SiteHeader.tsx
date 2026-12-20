'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CartIcon, ReturnIcon, SearchIcon, ShieldIcon, TruckIcon } from './Icons';
import ProductImage from '@/components/shop/ProductImage';
import { CATEGORIES } from '@/lib/catalog';
import { formatPrice, searchProducts } from '@/lib/products';
import { useCart } from '@/lib/cart';

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Chirag Music Co. home">
      CHIRAG MUSIC CO
      <span className="logo__dot" aria-hidden />
    </Link>
  );
}

function Search() {
  const router = useRouter();
  const path = usePathname();
  const box = useRef<HTMLFormElement>(null);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const results = useMemo(() => (q.trim().length >= 2 ? searchProducts(q) : []), [q]);
  const top = results.slice(0, 6);

  // Close on navigation and on outside click.
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && top[active]) router.push(`/product/${top[active].id}`);
    else if (q.trim()) router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, top.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === 'Escape') setOpen(false);
  };

  const showPanel = open && q.trim().length >= 2;
  return (
    <form className="search" role="search" onSubmit={submit} ref={box}>
      <div className="search__field">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          placeholder="Search guitars, pianos, microphones…"
          aria-label="Search products"
          autoComplete="off"
        />
        <button type="submit" aria-label="Search">
          <SearchIcon />
        </button>
      </div>
      <AnimatePresence>
        {showPanel && (
          <motion.div className="search__panel" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {top.length ? (
              <>
                <p className="search__hint">Products</p>
                {top.map((p, i) => (
                  <Link key={p.id} href={`/product/${p.id}`} className={`search__item${i === active ? ' is-active' : ''}`}>
                    <span className="search__thumb">
                      <ProductImage product={p} sizes="48px" />
                    </span>
                    <span>
                      <span className="search__name">{p.name}</span>
                      <span className="search__sub">{p.subtitle}</span>
                    </span>
                    <span className="search__price">{formatPrice(p.price)}</span>
                  </Link>
                ))}
                <Link href={`/shop?q=${encodeURIComponent(q.trim())}`} className="search__all">
                  See all {results.length} results for “{q.trim()}”
                </Link>
              </>
            ) : (
              <p className="search__empty">No products match “{q.trim()}”. Try “guitar”, “piano” or “microphone”.</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

export default function SiteHeader() {
  const { count, open } = useCart();
  const path = usePathname();
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const nav = [
    { href: '/shop', label: 'All instruments', exact: true },
    ...CATEGORIES.map((c) => ({ href: `/shop/${c.slug}`, label: c.name, exact: false })),
  ];

  return (
    <>
      <div className="topbar">
        <div className="container topbar__inner">
          <ul className="topbar__perks">
            <li>
              <TruckIcon size={15} /> Free insured delivery across India
            </li>
            <li>
              <ReturnIcon size={15} /> 30-day easy returns
            </li>
            <li>
              <ShieldIcon size={15} /> 2-year warranty
            </li>
          </ul>
          <span className="topbar__right">Showroom open 11:00 – 21:00, all week</span>
        </div>
      </div>

      <header className={`hdr${stuck ? ' is-stuck' : ''}`}>
        <div className="container hdr__main">
          <Logo />
          <Search />
          <div className="hdr__actions">
            <button className="cartbtn" type="button" onClick={open} aria-label={`Open cart, ${count} items`}>
              <CartIcon size={18} />
              Cart
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={count}
                  className="cartbtn__count"
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                >
                  {count}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </div>
        <nav className="catnav" aria-label="Categories">
          <div className="container catnav__inner">
            {nav.map((n) => {
              const active = n.exact ? path === n.href : path.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
                  {n.label}
                </Link>
              );
            })}
            <Link href="/deals" className={`catnav__deals${path === '/deals' ? ' is-active' : ''}`}>
              Deals
            </Link>
          </div>
        </nav>
      </header>
    </>
  );
}
