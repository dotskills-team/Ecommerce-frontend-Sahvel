import '@/app/sections.css';
import '@/app/shop.css';
import { getShop } from '@/lib/shop';
import { CartProvider } from './CartProvider';
import { Chat } from './Chat';
import { Footer } from './Footer';
import { Header } from './Header';

/** What every page of the website has around it. The dashboard does not use this. */
export async function StoreShell({ children }: { children: React.ReactNode }) {
  const shop = await getShop();
  return (
    <CartProvider>
      <Header />
      {children}
      <Footer contact={shop.contact} />
      <Chat shop={shop} />
    </CartProvider>
  );
}
