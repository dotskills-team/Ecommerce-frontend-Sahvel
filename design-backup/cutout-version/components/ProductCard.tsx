'use client';

import Link from 'next/link';
import { productBack, productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';

/** Front photo, back on hover, and the sizes to add straight to the bag (mouse and keyboard only). */
export function ProductCard({ product: p }: { product: Product }) {
  const { width, height } = p.image;
  return (
    <article className="card">
      <div className="card-photo">
        <img src={productImage(p)} alt="" width={width} height={height} loading="lazy" />
        <img src={productBack(p)} alt="" width={width} height={height} loading="lazy" />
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
