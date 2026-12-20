import type { Metadata, Viewport } from 'next';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import { CartProvider } from '@/lib/cart';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import CartDrawer from '@/components/site/CartDrawer';
import Providers from '@/components/site/Providers';
import './globals.css';
import './stage.css';

// One variable family at several widths (condensed headlines, normal text, expanded wordmark) + a mono for labels.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-plex-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Chirag Music Co. — Musical Instruments Online', template: '%s · Chirag Music Co.' },
  description: 'Shop guitars, pianos, keyboards, drums, strings, wind and studio gear. Free insured delivery across India.',
};

export const viewport: Viewport = {
  themeColor: '#f3efe7',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${archivo.variable} ${plexMono.variable}`}>
      <body>
        <Providers>
          <CartProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
            <CartDrawer />
          </CartProvider>
        </Providers>
      </body>
    </html>
  );
}
