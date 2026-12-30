'use client';

import Link from 'next/link';
import { photo } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';

/** Main photo, the second one on hover if there is one, and the sizes to add straight to the bag (mouse and keyboard only). */
export function ProductCard({ product: p }: { product: Product }) {
  return (
    <article className="card">
      <div className="card-photo">
        {p.photos.slice(0, 2).map((name) => <img key={name} src={photo(name)} alt="" width={960} height={1200} loading="lazy" />)}
        <div className="card-sizes">
          {p.sizes.map((s) => (
            <AddButton key={s} items={[{ productId: p.id, size: s }]} className="" done="✓" label={`Add ${p.name}, size ${s}, to bag`}>{s}</AddButton>
          ))}
        </div>
      </div>
      <h3><Link href={`/product/${p.id}`}>{p.name}</Link></h3>
      <p className="card-fabric">{p.fabric}</p>
      <p className="price">{money(p.price)}</p>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return <ul className="grid">{products.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>;
}
