import { Banner, CategoryTiles, lowest, ProductSection } from '@/components/HomeSections';
// import { LookStage } from '@/components/LookStage';
import { Rail } from '@/components/Rail';
import { getCategory, /* getLooks, */ getNew, getProducts, getRail } from '@/lib/catalog';

export default async function HomePage() {
  const [rail, products, fresh, jackets, shirts, trousers, tees, blazers] = await Promise.all([
    getRail(), getProducts(), getNew(),
    getCategory('jackets'), getCategory('shirts'), getCategory('trousers'), getCategory('tees'), getCategory('blazers'),
  ]);
  // const looks = await getLooks();
  const pick = (...ids: string[]) => ids.map((id) => products.find((p) => p.id === id)!);
  return (
    <main>
      <Rail products={rail} />
      {/* The 3D looks, switched off for now. To bring them back, uncomment this and the three lines above.
      <LookStage looks={looks} products={products} />
      */}
      <CategoryTiles products={products} />
      <ProductSection title="New in" href="/shop" link="Shop all" products={fresh} />
      <Banner title="Winter jackets" text={`Leather, denim and a proper trench. From ${lowest(jackets)}.`} href="/shop/jackets" link="Shop jackets" back="#e2b7b0" pieces={pick('leather', 'trench', 'denim')} />
      <ProductSection title="Shirts & dresses" href="/shop/shirts" link="See all shirts" products={shirts.slice(0, 4)} />
      <div className="banner-pair">
        <Banner title="Blazers" text={`Wool and linen blends. From ${lowest(blazers)}.`} href="/shop/blazers" link="Shop blazers" back="#a8bddb" pieces={pick('beige')} />
        <Banner title="Plain tees" text={`Combed cotton, four colours. ${lowest(tees)} each.`} href="/shop/tees" link="Shop tees" back="#ecc868" pieces={pick('tee-red')} />
      </div>
      <ProductSection title="Trousers & jeans" href="/shop/trousers" link="See all trousers" products={trousers} />
    </main>
  );
}
