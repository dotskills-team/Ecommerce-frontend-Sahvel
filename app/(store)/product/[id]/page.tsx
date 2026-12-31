import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductSection } from '@/components/HomeSections';
import { T } from '@/components/Lang';
import { ProductView } from '@/components/ProductView';
import { getCategory, getNew, getProduct, getProducts } from '@/lib/catalog';
import { categories } from '@/lib/categories';
import { site } from '@/lib/site';

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = async () => (await getProducts()).map((p) => ({ id: p.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id);
  return p ? { title: `${p.name} | ${site.name}`, description: `${p.detail} ${p.fabric}.` } : {};
}

export default async function Page({ params }: Props) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  const category = categories.find((c) => c.id === p.category)!;
  // the same category first, then the rest of the shop
  const others = [...(await getCategory(p.category)), ...(await getNew()).filter((x) => x.category !== p.category)];
  const related = others.filter((x) => x.id !== p.id).slice(0, 4);
  return (
    <main className="page product-page">
      <ProductView key={p.id} product={p}>
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/shop"><T en="Shop" bn="দোকান" /></Link> / <Link href={`/shop/${category.id}`}><T en={category.name} bn={category.bn.name} /></Link></nav>
      </ProductView>
      <ProductSection title={<T en="You may also like" bn="আরও দেখতে পারেন" />} href={`/shop/${category.id}`} link={<T en={`See all ${category.short.toLowerCase()}`} bn={`সব ${category.bn.short} দেখুন`} />} products={related} />
    </main>
  );
}
