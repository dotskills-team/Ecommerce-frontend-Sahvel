import { Banner, CategoryWall, lowest, NewIn, ProductSection, WordBanner } from '@/components/HomeSections';
import { T } from '@/components/Lang';
// import { LookStage } from '@/components/LookStage';
import { Rail } from '@/components/Rail';
// import { getLookPieces, getLooks } from '@/lib/looks';
import { count } from '@/lib/money';
import { getCategory, getNew, getRail } from '@/lib/catalog';

export default async function HomePage() {
  const [rail, fresh, jackets, shirts, trousers, knitwear, tees, blazers] = await Promise.all([
    getRail(), getNew(),
    getCategory('jackets'), getCategory('shirts'), getCategory('trousers'), getCategory('knitwear'), getCategory('tees'), getCategory('blazers'),
  ]);
  // const [looks, lookPieces] = await Promise.all([getLooks(), getLookPieces()]);
  const jeans = trousers.filter((p) => p.name.includes('Jeans'));
  const notes = Object.fromEntries(Object.entries({ jackets, shirts, trousers, knitwear, tees, blazers }).map(([id, list]) => [id, {
    en: list.length ? `${list.length} pieces, from ${lowest(list)}` : 'Coming soon', bn: list.length ? `${count(list.length, 'bn')}টি, ${lowest(list, 'bn')} থেকে` : 'শিগগিরই আসছে',
  }]));
  return (
    <main>
      <Rail products={rail} />
      {/* The 3D looks, switched off for now. To bring them back, uncomment this and the three lines above.
      <LookStage looks={looks} products={lookPieces} />
      */}
      <CategoryWall notes={notes} />
      <NewIn products={fresh} />
      <WordBanner title={<T en="Knitwear" bn="সোয়েটার" />} text={<T en={`Jumpers, hoodies and soft layers for winter. From ${lowest(knitwear)}.`} bn={`শীতের সোয়েটার, হুডি আর নরম কাপড়। দাম ${lowest(knitwear, 'bn')} থেকে।`} />} href="/shop/knitwear" link={<T en="Shop knitwear" bn="সোয়েটার দেখুন" />} back="#b5ddd5" photos={['navy-knit', 'poncho', 'hoodie', 'mohair']} />
      <ProductSection title={<T en="Jackets & coats" bn="জ্যাকেট ও কোট" />} href="/shop/jackets" link={<T en="See all jackets" bn="সব জ্যাকেট দেখুন" />} products={jackets.slice(0, 4)} />
      <div className="banner-pair">
        <Banner title={<T en="Polos & tees" bn="পোলো ও টি-শার্ট" />} text={<T en={`Plain colours, soft cotton. From ${lowest(tees)}.`} bn={`এক রঙের নরম সুতি। দাম ${lowest(tees, 'bn')} থেকে।`} />} href="/shop/tees" link={<T en="Shop tees" bn="টি-শার্ট দেখুন" />} back="#ecc868" photos={['polo-blue', 'polo-green', 'polo-coral']} />
        <Banner title={<T en="Jeans" bn="জিন্স" />} text={<T en={`Straight, slim and loose. From ${lowest(jeans)}.`} bn={`সোজা, স্লিম আর ঢিলা কাট। দাম ${lowest(jeans, 'bn')} থেকে।`} />} href="/shop/trousers" link={<T en="Shop trousers" bn="প্যান্ট দেখুন" />} back="#a8bddb" photos={['jeans-black', 'jeans-light']} />
      </div>
      <ProductSection title={<T en="Blazers" bn="ব্লেজার" />} href="/shop/blazers" link={<T en="See all blazers" bn="সব ব্লেজার দেখুন" />} products={blazers.slice(0, 4)} />
    </main>
  );
}
