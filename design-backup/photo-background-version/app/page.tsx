import { Banner, CategoryTiles, lowest, ProductSection } from '@/components/HomeSections';
// import { LookStage } from '@/components/LookStage';
import { Rail } from '@/components/Rail';
// import { getLookPieces, getLooks } from '@/lib/looks';
import { getCategory, getNew, getProducts, getRail } from '@/lib/catalog';

export default async function HomePage() {
  const [rail, products, fresh, jackets, shirts, trousers, knitwear, blazers] = await Promise.all([
    getRail(), getProducts(), getNew(),
    getCategory('jackets'), getCategory('shirts'), getCategory('trousers'), getCategory('knitwear'), getCategory('blazers'),
  ]);
  // const [looks, lookPieces] = await Promise.all([getLooks(), getLookPieces()]);
  return (
    <main>
      <Rail products={rail} />
      {/* The 3D looks, switched off for now. To bring them back, uncomment this and the three lines above.
      <LookStage looks={looks} products={lookPieces} />
      */}
      <CategoryTiles products={products} />
      <ProductSection title="New in" href="/shop" link="Shop all" products={fresh} />
      <Banner title="Winter knitwear" text={`Jumpers, hoodies and soft layers. From ${lowest(knitwear)}.`} href="/shop/knitwear" link="Shop knitwear" image="banner-knit" />
      <ProductSection title="Jackets & coats" href="/shop/jackets" link="See all jackets" products={jackets.slice(0, 4)} />
      <div className="banner-pair">
        <Banner title="Shirts & dresses" text={`From ${lowest(shirts)}.`} href="/shop/shirts" link="Shop shirts" image="banner-rack" dark />
        <Banner title="Jeans & trousers" text={`From ${lowest(trousers)}.`} href="/shop/trousers" link="Shop trousers" image="banner-jeans" />
      </div>
      <ProductSection title="Blazers" href="/shop/blazers" link="See all blazers" products={blazers.slice(0, 4)} />
    </main>
  );
}
