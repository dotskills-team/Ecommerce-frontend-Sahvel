import type { Metadata, Viewport } from 'next';
import { Hanken_Grotesk, Hind_Siliguri } from 'next/font/google';
import { CartProvider } from '@/components/CartProvider';
import { LangProvider } from '@/components/LangProvider';
import { getProducts } from '@/lib/catalog';
import { site } from '@/lib/site';
import './globals.css';

const latin = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-latin', display: 'swap' });
const bangla = Hind_Siliguri({ subsets: ['bengali'], weight: ['300', '400', '500', '600'], variable: '--font-bangla', display: 'swap', preload: false });

export const metadata: Metadata = { title: `${site.name} clothing`, description: site.description };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#1d1418' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getProducts();
  return (
    <html lang="en" className={`${latin.variable} ${bangla.variable}`} suppressHydrationWarning>
      <body>
        <LangProvider>
          <CartProvider products={products}>{children}</CartProvider>
        </LangProvider>
      </body>
    </html>
  );
}
