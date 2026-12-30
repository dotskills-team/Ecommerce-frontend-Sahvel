import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Archivo } from 'next/font/google';
import { CartProvider } from '@/components/CartProvider';
import { Chat } from '@/components/Chat';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { langScript } from '@/components/langScript';
import { getProducts } from '@/lib/catalog';
import { site } from '@/lib/site';
import './globals.css';
import './sections.css';
import './shop.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-latin', display: 'swap' });
const bangla = Anek_Bangla({ subsets: ['bengali'], axes: ['wdth'], variable: '--font-bangla', display: 'swap', preload: false });

export const metadata: Metadata = { title: `${site.name} clothing`, description: site.description };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f6f5f8' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const products = await getProducts();
  return (
    <html lang="en" className={`${archivo.variable} ${bangla.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
        <CartProvider products={products}>
          <Header />
          {children}
          <Footer />
          <Chat products={products} />
        </CartProvider>
      </body>
    </html>
  );
}
