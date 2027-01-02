import '@/app/sections.css';
import '@/app/shop.css';
import { getCategories } from '@/lib/catalog';
import { getShop } from '@/lib/shop';
import { CategoriesProvider } from './Categories';
import { CartProvider } from './CartProvider';
import { Chat } from './Chat';
import { Footer } from './Footer';
import { Header } from './Header';

/** What every page of the website has around it. The dashboard does not use this. */
export async function StoreShell({ children }: { children: React.ReactNode }) {
  const [shop, categories] = await Promise.all([getShop(), getCategories()]);
  return (
    <CategoriesProvider list={categories}>
    <CartProvider>
      <Header />
      {children}
      <Footer shop={shop} categories={categories} />
      <Chat shop={{ ...shop, categories }} />
    </CartProvider>
    </CategoriesProvider>
  );
}
