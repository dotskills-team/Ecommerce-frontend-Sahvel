import { Categories } from '@/components/Categories';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { JacketStack } from '@/components/JacketStack';
import { LegRow } from '@/components/LegRow';
import { LookStage } from '@/components/LookStage';
import { NameList } from '@/components/NameList';
import { OneTee } from '@/components/OneTee';
import { Rail } from '@/components/Rail';
import { SuitMixer } from '@/components/SuitMixer';
import { getLooks, getProducts, getRail, getSection } from '@/lib/catalog';

export default async function HomePage() {
  const [rail, looks, products, jackets, shirts, trousers, tees, blazers, suitTrousers] = await Promise.all([
    getRail(), getLooks(), getProducts(),
    getSection('jackets'), getSection('shirts'), getSection('trousers'), getSection('tees'), getSection('blazers'), getSection('suitTrousers'),
  ]);
  return (
    <>
      <Header />
      <main>
        <Rail products={rail} />
        <LookStage looks={looks} products={products} />
        <Categories />
        <JacketStack products={jackets} />
        <NameList products={shirts} />
        <LegRow products={trousers} />
        <OneTee tees={tees} />
        <SuitMixer blazers={blazers} trousers={suitTrousers} />
      </main>
      <Footer />
    </>
  );
}
