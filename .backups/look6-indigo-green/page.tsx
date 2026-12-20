import Image from 'next/image';
import Link from 'next/link';
import GuitarExperience from '@/components/experience/GuitarExperience';
import HeroCarousel, { type Slide } from '@/components/home/HeroCarousel';
import ProductRail from '@/components/shop/ProductRail';
import ProductCard from '@/components/shop/ProductCard';
import ProductImage from '@/components/shop/ProductImage';
import { Stagger, StaggerItem } from '@/components/motion/Motion';
import Amp from '@/components/site/Amp';
import { ArrowIcon, ReturnIcon, ShieldIcon, TruckIcon, WrenchIcon } from '@/components/site/Icons';
import { CATEGORIES } from '@/lib/catalog';
import { CATEGORY_IMAGES, HOME_IMAGES } from '@/lib/productImages';
import { PRODUCTS, deals, formatPrice, fromPrice, productsByCategory } from '@/lib/products';

export default function HomePage() {
  const onOffer = deals();
  const bestOff = Math.max(...onOffer.map((p) => p.off ?? 0));
  const bestsellers = PRODUCTS.filter((p) => p.badge === 'Bestseller' || p.badge === 'Flagship').slice(0, 8);
  const fresh = PRODUCTS.filter((p) => p.badge === 'New' || p.badge === 'Limited');

  const slides: Slide[] = [
    {
      tag: 'Season sale',
      tagKind: 'sale',
      title: `Up to ${bestOff}% off`,
      text: `${onOffer.length} guitars, pianos, keys and more at their best prices of the season.`,
      cta: 'Shop the deals',
      href: '/deals',
      image: HOME_IMAGES.sale,
    },
    {
      tag: 'Pianos',
      title: 'Find your piano',
      text: `Uprights, grands and digital pianos from ${formatPrice(fromPrice('pianos'))}, delivered and set up by our technicians.`,
      cta: 'Shop pianos',
      href: '/shop/pianos',
      image: HOME_IMAGES.pianos,
    },
    {
      tag: 'Guitars',
      tagKind: 'blue',
      title: 'Plug in. Play loud.',
      text: `Electric and acoustic guitars from ${formatPrice(fromPrice('guitars'))}, set up by our luthiers before they ship.`,
      cta: 'Shop guitars',
      href: '/shop/guitars',
      image: HOME_IMAGES.guitar,
    },
  ];

  return (
    <>
      {/* Scroll-driven 3D product story, pinned under the store header */}
      <div className="night night--embedded">
        <GuitarExperience embedded />
      </div>

      <main className="page" id="shop">
      {/* Offers carousel + two promo tiles */}
      <section className="container hero" aria-label="Offers">
        <HeroCarousel slides={slides} />
        <div className="hero__side">
          <Link href="/shop/studio" className="promo">
            <span className="promo__media">{HOME_IMAGES.studio && <Image src={HOME_IMAGES.studio} alt="" fill sizes="(max-width: 980px) 50vw, 420px" />}</span>
            <span className="tag">Studio</span>
            <span className="promo__title">Record at home</span>
            <span className="promo__text">Microphones, monitors and interfaces from {formatPrice(fromPrice('studio'))}</span>
            <span className="promo__cta">
              Shop studio <ArrowIcon />
            </span>
          </Link>
          <Link href="/shop/accessories" className="promo">
            <span className="promo__media">{HOME_IMAGES.accessories && <Image src={HOME_IMAGES.accessories} alt="" fill sizes="(max-width: 980px) 50vw, 420px" />}</span>
            <span className="tag">Essentials</span>
            <span className="promo__title">
              <Amp>{'Cases, cables & care'}</Amp>
            </span>
            <span className="promo__text">Everything around the instrument, from {formatPrice(fromPrice('accessories'))}</span>
            <span className="promo__cta">
              Shop accessories <ArrowIcon />
            </span>
          </Link>
        </div>
      </section>

      {/* Trust strip */}
      <section className="container" aria-label="Why shop with us">
        <div className="usp">
          {[
            [<TruckIcon key="i" />, 'Free insured delivery', 'On every order, across India'],
            [<ReturnIcon key="i" />, '30-day easy returns', 'Play it at home, risk free'],
            [<ShieldIcon key="i" />, '2-year warranty', 'On parts and workmanship'],
            [<WrenchIcon key="i" />, 'Expert setup', 'Inspected before it ships'],
          ].map(([icon, title, text]) => (
            <div key={title as string} className="usp__item">
              <span className="usp__icon">{icon}</span>
              <span>
                <span className="usp__title">{title}</span>
                <br />
                <span className="usp__text">{text}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container sec" aria-labelledby="cats-title">
        <div className="sec__head">
          <div>
            <h2 id="cats-title" className="sec__title">
              Shop by category
            </h2>
            <p className="sec__sub">Eight departments, one standard of craft.</p>
          </div>
          <Link href="/shop" className="sec__more">
            View all <ArrowIcon />
          </Link>
        </div>
        <Stagger className="cats">
          {CATEGORIES.map((c) => {
            const first = productsByCategory(c.slug)[0];
            const img = CATEGORY_IMAGES[c.slug];
            return (
              <StaggerItem key={c.slug}>
                <Link href={`/shop/${c.slug}`} className="cat">
                  <span className="cat__img">
                    {img ? <Image src={img} alt="" fill sizes="(max-width: 640px) 25vw, 160px" /> : <ProductImage product={first} sizes="160px" />}
                  </span>
                  <span className="cat__name">
                    <Amp>{c.name}</Amp>
                  </span>
                  <span className="cat__meta">{productsByCategory(c.slug).length} products</span>
                </Link>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* Deals */}
      <section className="sec--soft" aria-labelledby="deals-title">
        <div className="container">
          <div className="sec__head">
            <div>
              <h2 id="deals-title" className="sec__title">
                Deals of the week
              </h2>
              <p className="sec__sub">Up to {bestOff}% off MRP while stocks last.</p>
            </div>
            <Link href="/deals" className="sec__more">
              See all deals <ArrowIcon />
            </Link>
          </div>
          <ProductRail products={onOffer.slice(0, 10)} label="Deals of the week" />
        </div>
      </section>

      {/* Bestsellers */}
      <section className="container sec" aria-labelledby="best-title">
        <div className="sec__head">
          <div>
            <h2 id="best-title" className="sec__title">
              Bestsellers
            </h2>
            <p className="sec__sub">The instruments our customers choose most.</p>
          </div>
          <Link href="/shop" className="sec__more">
            Shop all <ArrowIcon />
          </Link>
        </div>
        <Stagger className="grid grid--4">
          {bestsellers.map((p) => (
            <StaggerItem key={p.id}>
              <ProductCard product={p} />
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* New arrivals */}
      {fresh.length > 0 && (
        <section className="container sec" aria-labelledby="new-title">
          <div className="sec__head">
            <div>
              <h2 id="new-title" className="sec__title">
                <Amp>{'New & limited'}</Amp>
              </h2>
              <p className="sec__sub">Just landed, and small-batch editions.</p>
            </div>
          </div>
          <ProductRail products={fresh} label="New and limited" />
        </section>
      )}

      {/* Promises */}
      <section className="container sec" aria-label="Our service">
        <Stagger className="promises">
          {[
            [<WrenchIcon key="i" size={26} />, 'Set up by technicians', 'Every instrument is inspected, tuned and adjusted on our bench before it leaves, so it plays right out of the box.'],
            [<ReturnIcon key="i" size={26} />, '30 days to decide', 'Play it at home, on stage, in the studio. If it isn’t the one, we collect it and refund you.'],
            [<TruckIcon key="i" size={26} />, 'Delivered with care', 'Free insured delivery across India, with white-glove delivery and setup available for pianos and drum kits.'],
          ].map(([icon, title, text]) => (
            <StaggerItem key={title as string} className="promise">
              <span className="usp__icon">{icon}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
      </main>
    </>
  );
}
