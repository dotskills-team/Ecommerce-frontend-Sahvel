'use client';

import { useState } from 'react';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { ProductGrid } from './ProductCard';

const prices = [
  { id: 'low', label: `Under ${money(1500)}`, test: (n: number) => n < 1500 },
  { id: 'mid', label: `${money(1500)} to ${money(3000)}`, test: (n: number) => n >= 1500 && n <= 3000 },
  { id: 'high', label: `Over ${money(3000)}`, test: (n: number) => n > 3000 },
];
const letters = ['S', 'M', 'L', 'XL', 'XXL'];
const rank = (s: string) => (letters.includes(s) ? letters.indexOf(s) : 100 + Number(s));

export function ShopList({ products }: { products: Product[] }) {
  const [search, setSearch] = useState('');
  const [size, setSize] = useState('');
  const [price, setPrice] = useState('');
  const [sort, setSort] = useState('');

  const sizes = [...new Set(products.flatMap((p) => p.sizes))].sort((a, b) => rank(a) - rank(b));
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = products.filter((p) => {
    const text = `${p.name} ${p.fabric} ${p.detail} ${p.category}`.toLowerCase();
    return words.every((w) => text.includes(w)) && (!size || p.sizes.includes(size)) && (!price || prices.find((x) => x.id === price)!.test(p.price));
  });
  if (sort) found.sort((a, b) => (sort === 'up' ? a.price - b.price : b.price - a.price));
  const clear = () => { setSearch(''); setSize(''); setPrice(''); };

  return (
    <>
      <div className="filters" role="search">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search clothes" aria-label="Search clothes" />
        <select value={size} onChange={(e) => setSize(e.target.value)} aria-label="Size">
          <option value="">All sizes</option>
          {sizes.map((s) => <option key={s} value={s}>Size {s}</option>)}
        </select>
        <select value={price} onChange={(e) => setPrice(e.target.value)} aria-label="Price">
          <option value="">All prices</option>
          {prices.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="">Sort by</option>
          <option value="up">Price, low to high</option>
          <option value="down">Price, high to low</option>
        </select>
        <p role="status">{found.length} {found.length === 1 ? 'piece' : 'pieces'}</p>
      </div>
      {found.length ? <ProductGrid products={found} /> : (
        <div className="nothing">
          <p>No clothes match these filters.</p>
          <button className="line wide" onClick={clear}>Clear filters</button>
        </div>
      )}
    </>
  );
}
