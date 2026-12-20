import type { Metadata, Viewport } from 'next';
import { Poppins, Righteous } from 'next/font/google';
import { CartProvider } from '@/lib/cart';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import CartDrawer from '@/components/site/CartDrawer';
import Providers from '@/components/site/Providers';
import './globals.css';
import './stage.css';

// Font pairing from the UI/UX Pro Max design system: Righteous for headlines, Poppins for text.
const righteous = Righteous({ subsets: ['latin'], weight: '400', variable: '--f-righteous', display: 'swap' });
const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-poppins', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Chirag Music Co. — Musical Instruments Online', template: '%s · Chirag Music Co.' },
  description: 'Shop guitars, pianos, keyboards, drums, strings, wind and studio gear. Free insured delivery across India.',
};

export const viewport: Viewport = {
  themeColor: '#0f0f23',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${righteous.variable} ${poppins.variable}`}>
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
