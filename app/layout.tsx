import type { Metadata, Viewport } from 'next';
import { Anek_Bangla, Archivo } from 'next/font/google';
import { langScript } from '@/components/langScript';
import { site } from '@/lib/site';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-latin', display: 'swap' });
const bangla = Anek_Bangla({ subsets: ['bengali'], axes: ['wdth'], variable: '--font-bangla', display: 'swap', preload: false });

export const metadata: Metadata = { title: `${site.name} clothing`, description: site.description };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f6f5f8' };

/** Shared by the website, app/(store), and the dashboard, app/(admin). */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${bangla.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: langScript }} />
        {children}
      </body>
    </html>
  );
}
