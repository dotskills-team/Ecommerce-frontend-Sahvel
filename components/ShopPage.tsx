import Link from 'next/link';
import { getCategories } from '@/lib/catalog';
import type { Product } from '@/lib/types';
import { T } from './Lang';
import { ShopList } from './ShopList';

export async function ShopPage({ title, current, products }: { title: React.ReactNode; current?: string; products: Product[] }) {
  const categories = await getCategories();
  return (
    <main className="page">
      <h1>{title}</h1>
      <nav className="tabs" aria-label="Categories / ক্যাটাগরি">
        <Link href="/shop" aria-current={current ? undefined : 'page'}><T en="All" bn="সব" /></Link>
        {categories.map((c) => <Link key={c.id} href={`/shop/${c.id}`} aria-current={c.id === current ? 'page' : undefined}><T en={c.name} bn={c.bn.name} /></Link>)}
      </nav>
      <ShopList key={current ?? 'all'} products={products} />
    </main>
  );
}
