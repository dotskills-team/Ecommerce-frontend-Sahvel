import { CategorySection } from '@/components/CategorySection';
import { CategoryTiles } from '@/components/CategoryTiles';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Looks } from '@/components/Looks';
import { getCategories, getLooks, getProducts } from '@/lib/catalog';

export default async function HomePage() {
  const [looks, products, categories] = await Promise.all([getLooks(), getProducts(), getCategories()]);
  return (
    <>
      <Header categories={categories} products={products} />
      <main>
        <Hero />
        <CategoryTiles categories={categories} products={products} />
        <Looks looks={looks} products={products} />
        {categories.map((c) => (
          <CategorySection key={c.id} category={c} products={products.filter((p) => p.category === c.id)} />
        ))}
      </main>
      <Footer categories={categories} />
    </>
  );
}
