'use client';

import { useState } from 'react';
import { productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { defaultSize, SizePicker } from './SizePicker';
import { useTaken } from './useTaken';

/** Full-screen panels that pile up while the page scrolls: each jacket slides over the one before. */
export function JacketStack({ products }: { products: Product[] }) {
  const { take, takenId, dialog } = useTaken();
  const [sizes, setSizes] = useState<Record<string, string>>({});
  return (
    <section id="jackets" className="stack">
      <h2 className="big">Jackets &amp; Coats</h2>
      <ul>
        {products.map((p) => {
          const size = sizes[p.id] ?? defaultSize(p.sizes);
          return (
            <li key={p.id}>
              <article>
                <button className={takenId === p.id ? 'stack-photo taken' : 'stack-photo'} aria-label={`View ${p.name}`} onClick={(e) => take(p, e.currentTarget.firstElementChild!, size)}>
                  <img src={productImage(p)} alt="" width={p.image.width} height={p.image.height} loading="lazy" style={{ '--hook': p.image.hook } as React.CSSProperties} />
                </button>
                <div className="stack-info">
                  <h3>{p.name}</h3>
                  <p>{p.fabric}. {p.detail}</p>
                  <p className="price">{money(p.price)}</p>
                  <SizePicker name={`stack-${p.id}`} label={p.name} sizes={p.sizes} value={size} onChange={(s) => setSizes((o) => ({ ...o, [p.id]: s }))} />
                  <AddButton items={[{ productId: p.id, size }]} label={`Add ${p.name}`}>Add to bag</AddButton>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      {dialog}
    </section>
  );
}
