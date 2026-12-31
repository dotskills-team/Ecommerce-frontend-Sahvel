'use client';

import Link from 'next/link';
import { photo } from '@/lib/asset';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { useLang } from './Lang';

/** Main photo, the second one on hover if there is one, and the sizes to add straight to the bag (mouse and keyboard only). */
export function ProductCard({ product }: { product: Product }) {
  const { t, of, cash } = useLang();
  const p = of(product);
  return (
    <article
      className="card"
      style={{ '--tint': p.tint } as React.CSSProperties}
      onPointerEnter={(e) => {
        // the colour spreads from where the mouse comes in
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
        e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
      }}
    >
      <div className="card-photo">
        {p.photos.slice(0, 2).map((name) => <img key={name} src={photo(name)} alt="" loading="lazy" />)}
        <div className="card-sizes">
          {p.sizes.map((s) => (
            <AddButton key={s} disabled={p.available && !p.available.includes(s)} items={[{ productId: p.id, size: s }]} className="" done="✓" label={t(`Add ${p.name}, size ${s}, to bag`, `${p.name}, সাইজ ${s}, ব্যাগে রাখুন`)}>{s}</AddButton>
          ))}
        </div>
      </div>
      <h3><Link href={`/product/${p.id}`}>{p.name}</Link></h3>
      <p className="card-fabric">{p.fabric}</p>
      <p className="price">{cash(p.price)} {p.was && <s>{cash(p.was)}</s>}{p.available?.length === 0 && <span className="sold-out">{t('Sold out', 'স্টকে নেই')}</span>}</p>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return <ul className="grid">{products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>;
}
