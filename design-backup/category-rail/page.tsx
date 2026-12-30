import { CategoryRail } from '@/components/CategoryRail';
import { Banner, lowest, NewIn, ProductSection, WordBanner } from '@/components/HomeSections';
// import { LookStage } from '@/components/LookStage';
import { Rail } from '@/components/Rail';
// import { getLookPieces, getLooks } from '@/lib/looks';
import { getCategory, getNew, getRail } from '@/lib/catalog';

export default async function HomePage() {
  const [rail, fresh, jackets, shirts, trousers, knitwear, tees, blazers] = await Promise.all([
    getRail(), getNew(),
    getCategory('jackets'), getCategory('shirts'), getCategory('trousers'), getCategory('knitwear'), getCategory('tees'), getCategory('blazers'),
  ]);
  // const [looks, lookPieces] = await Promise.all([getLooks(), getLookPieces()]);
  const notes = Object.fromEntries(Object.entries({ jackets, shirts, trousers, knitwear, tees, blazers }).map(([id, list]) => [id, `${list.length} pieces, from ${lowest(list)}`]));
  return (
    <main>
      <Rail products={rail} />
      {/* The 3D looks, switched off for now. To bring them back, uncomment this and the three lines above.
      <LookStage looks={looks} products={lookPieces} />
      */}
      <CategoryRail notes={notes} />
      <NewIn products={fresh} />
      <WordBanner title="Knitwear" text={`Jumpers, hoodies and soft layers for winter. From ${lowest(knitwear)}.`} href="/shop/knitwear" link="Shop knitwear" back="#b5ddd5" photos={['navy-knit', 'poncho', 'hoodie', 'mohair']} />
      <ProductSection title="Jackets & coats" href="/shop/jackets" link="See all jackets" products={jackets.slice(0, 4)} />
      <div className="banner-pair">
        <Banner title="Polos & tees" text={`Plain colours, soft cotton. From ${lowest(tees)}.`} href="/shop/tees" link="Shop tees" back="#ecc868" photos={['polo-blue', 'polo-green', 'polo-coral']} />
        <Banner title="Jeans" text={`Straight, slim and loose. From ${lowest(trousers.filter((p) => p.name.includes('Jeans')))}.`} href="/shop/trousers" link="Shop trousers" back="#a8bddb" photos={['jeans-black', 'jeans-light']} />
      </div>
      <ProductSection title="Blazers" href="/shop/blazers" link="See all blazers" products={blazers.slice(0, 4)} />
    </main>
  );
}
