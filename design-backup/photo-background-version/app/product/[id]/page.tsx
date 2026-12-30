import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductSection } from '@/components/HomeSections';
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
        <nav className="crumbs" aria-label="Breadcrumb"><Link href="/shop">Shop</Link> / <Link href={`/shop/${category.id}`}>{category.name}</Link></nav>
      </ProductView>
      <ProductSection title="You may also like" href={`/shop/${category.id}`} link={`See all ${category.short.toLowerCase()}`} products={related} />
    </main>
  );
}
