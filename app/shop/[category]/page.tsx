import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { T } from '@/components/Lang';
import { ShopPage } from '@/components/ShopPage';
import { getCategory } from '@/lib/catalog';
import { categories } from '@/lib/categories';
import { site } from '@/lib/site';

type Props = { params: Promise<{ category: string }> };
const find = async (params: Props['params']) => {
  const { category } = await params;
  return categories.find((c) => c.id === category);
};

export const generateStaticParams = () => categories.map((c) => ({ category: c.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await find(params);
  return c ? { title: `${c.name} | ${site.name}` } : {};
}

export default async function Page({ params }: Props) {
  const c = await find(params);
  if (!c) notFound();
  return <ShopPage title={<T en={c.name} bn={c.bn.name} />} current={c.id} products={await getCategory(c.id)} />;
}
