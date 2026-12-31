'use client';

import { useState } from 'react';
import { count, money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { useLang } from './Lang';
import { ProductGrid } from './ProductCard';

const prices = [
  { id: 'low', en: `Under ${money(1500)}`, bn: `${money(1500, 'bn')}-এর কম`, test: (n: number) => n < 1500 },
  { id: 'mid', en: `${money(1500)} to ${money(3000)}`, bn: `${money(1500, 'bn')} থেকে ${money(3000, 'bn')}`, test: (n: number) => n >= 1500 && n <= 3000 },
  { id: 'high', en: `Over ${money(3000)}`, bn: `${money(3000, 'bn')}-এর বেশি`, test: (n: number) => n > 3000 },
];
/** cards drawn at first and with each press of "show more" */
const STEP = 60;
const letters = ['S', 'M', 'L', 'XL', 'XXL'];
const rank = (s: string) => (letters.includes(s) ? letters.indexOf(s) : 100 + Number(s));

export function ShopList({ products }: { products: Product[] }) {
  const { lang, t } = useLang();
  const [search, setSearch] = useState('');
  const [size, setSize] = useState('');
  const [price, setPrice] = useState('');
  const [sort, setSort] = useState('');
  const [shown, setShown] = useState(STEP);

  const sizes = [...new Set(products.flatMap((p) => p.sizes))].sort((a, b) => rank(a) - rank(b));
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((p) => {
    const text = `${p.name} ${p.fabric} ${p.detail} ${p.category} ${p.bn.name} ${p.bn.fabric} ${p.bn.detail}`.toLowerCase();
    return words.every((w) => text.includes(w)) && (!size || p.sizes.includes(size)) && (!price || prices.find((x) => x.id === price)!.test(p.price));
  });
  if (sort) found.sort((a, b) => (sort === 'up' ? a.price - b.price : b.price - a.price));
  const clear = () => { setSearch(''); setSize(''); setPrice(''); };

  return (
    <>
      <div className="filters" role="search">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Search clothes', 'কাপড় খুঁজুন')} aria-label={t('Search clothes', 'কাপড় খুঁজুন')} />
        <select value={size} onChange={(e) => setSize(e.target.value)} aria-label={t('Size', 'সাইজ')}>
          <option value="">{t('All sizes', 'সব সাইজ')}</option>
          {sizes.map((s) => <option key={s} value={s}>{t('Size', 'সাইজ')} {s}</option>)}
        </select>
        <select value={price} onChange={(e) => setPrice(e.target.value)} aria-label={t('Price', 'দাম')}>
          <option value="">{t('All prices', 'সব দাম')}</option>
          {prices.map((p) => <option key={p.id} value={p.id}>{t(p.en, p.bn)}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t('Sort', 'সাজান')}>
          <option value="">{t('Sort by', 'সাজান')}</option>
          <option value="up">{t('Price, low to high', 'দাম: কম থেকে বেশি')}</option>
          <option value="down">{t('Price, high to low', 'দাম: বেশি থেকে কম')}</option>
        </select>
        <p role="status">{t(`${found.length} ${found.length === 1 ? 'piece' : 'pieces'}`, `${count(found.length, lang)}টি কাপড়`)}</p>
      </div>
      {found.length ? (
        <>
          <ProductGrid products={found.slice(0, shown)} />
          {found.length > shown && <div className="nothing"><button className="line wide" onClick={() => setShown(shown + STEP)}>{t('Show more clothes', 'আরও কাপড় দেখুন')}</button></div>}
        </>
      ) : (
        <div className="nothing">
          <p>{t('No clothes match these filters.', 'এই বাছাইয়ে কোনো কাপড় নেই।')}</p>
          <button className="line wide" onClick={clear}>{t('Clear filters', 'বাছাই মুছুন')}</button>
        </div>
      )}
    </>
  );
}
