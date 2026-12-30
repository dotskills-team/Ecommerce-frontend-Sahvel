import type { Metadata } from 'next';
import { T } from '@/components/Lang';
import { ShopPage } from '@/components/ShopPage';
import { getProducts } from '@/lib/catalog';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: `All clothes | ${site.name}` };

export default async function Page() {
  return <ShopPage title={<T en="All clothes" bn="সব কাপড়" />} products={await getProducts()} />;
}
