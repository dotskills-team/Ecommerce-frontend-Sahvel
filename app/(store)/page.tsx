import { Banner, Banners, CategoryWall, lowest, NewIn, ProductSection, WordBanner } from '@/components/HomeSections';
import { T } from '@/components/Lang';
// import { LookStage } from '@/components/LookStage';
import { Rail } from '@/components/Rail';
// import { getLookPieces, getLooks } from '@/lib/looks';
import { getCategories, getNew, getProducts, getRail } from '@/lib/catalog';
import { getShop } from '@/lib/shop';

export default async function HomePage() {
  const [rail, fresh, products, categories, shop] = await Promise.all([getRail(), getNew(), getProducts(), getCategories(), getShop()]);
  const of = (id: string) => products.filter((p) => p.category === id);
  const [jackets, trousers, knitwear, tees, blazers] = ['jackets', 'trousers', 'knitwear', 'tees', 'blazers'].map(of);
  // const [looks, lookPieces] = await Promise.all([getLooks(), getLookPieces()]);
  const jeans = trousers.filter((p) => p.name.includes('Jeans'));
  // the sections below were drawn for the first categories; one that the owner adds gets a row of its own
  const drawn = ['jackets', 'shirts', 'trousers', 'knitwear', 'tees', 'blazers'];
  const added = categories.filter((c) => !drawn.includes(c.id) && of(c.id).length > 0);
  return (
    <main>
      <Rail products={rail} />
      {/* The 3D looks, switched off for now. To bring them back, uncomment this and the three lines above.
      <LookStage looks={looks} products={lookPieces} />
      */}
      <Banners list={shop.home.banners} />
      <CategoryWall categories={categories} products={products} />
      <NewIn products={fresh} />
      {added.map((c) => <ProductSection key={c.id} title={<T en={c.name} bn={c.bn.name} />} href={`/shop/${c.id}`} link={<T en={`See all ${c.short}`} bn={`সব ${c.bn.short} দেখুন`} />} products={of(c.id).slice(0, 4)} />)}
      {knitwear.length > 0 && <WordBanner title={<T en="Knitwear" bn="সোয়েটার" />} text={<T en={`Jumpers, hoodies and soft layers for winter. From ${lowest(knitwear)}.`} bn={`শীতের সোয়েটার, হুডি আর নরম কাপড়। দাম ${lowest(knitwear, 'bn')} থেকে।`} />} href="/shop/knitwear" link={<T en="Shop knitwear" bn="সোয়েটার দেখুন" />} back="#b5ddd5" photos={['navy-knit', 'poncho', 'hoodie', 'mohair']} />}
      {jackets.length > 0 && <ProductSection title={<T en="Jackets & coats" bn="জ্যাকেট ও কোট" />} href="/shop/jackets" link={<T en="See all jackets" bn="সব জ্যাকেট দেখুন" />} products={jackets.slice(0, 4)} />}
      {tees.length > 0 && jeans.length > 0 && <div className="banner-pair">
        <Banner title={<T en="Polos & tees" bn="পোলো ও টি-শার্ট" />} text={<T en={`Plain colours, soft cotton. From ${lowest(tees)}.`} bn={`এক রঙের নরম সুতি। দাম ${lowest(tees, 'bn')} থেকে।`} />} href="/shop/tees" link={<T en="Shop tees" bn="টি-শার্ট দেখুন" />} back="#ecc868" photos={['polo-blue', 'polo-green', 'polo-coral']} />
        <Banner title={<T en="Jeans" bn="জিন্স" />} text={<T en={`Straight, slim and loose. From ${lowest(jeans)}.`} bn={`সোজা, স্লিম আর ঢিলা কাট। দাম ${lowest(jeans, 'bn')} থেকে।`} />} href="/shop/trousers" link={<T en="Shop trousers" bn="প্যান্ট দেখুন" />} back="#a8bddb" photos={['jeans-black', 'jeans-light']} />
      </div>}
      {blazers.length > 0 && <ProductSection title={<T en="Blazers" bn="ব্লেজার" />} href="/shop/blazers" link={<T en="See all blazers" bn="সব ব্লেজার দেখুন" />} products={blazers.slice(0, 4)} />}
    </main>
  );
}
