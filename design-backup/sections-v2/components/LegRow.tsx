'use client';

import { productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { useTaken } from './useTaken';

/** Three trousers on three colours, sliding past each other while the page scrolls. */
export function LegRow({ products }: { products: Product[] }) {
  const { take, takenId, dialog } = useTaken();
  return (
    <section id="trousers" className="legs">
      <h2 className="big">Trousers</h2>
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            <button className={takenId === p.id ? 'taken' : undefined} aria-label={`View ${p.name}, ${money(p.price)}`} onClick={(e) => take(p, e.currentTarget.firstElementChild!)}>
              <img src={productImage(p)} alt="" width={p.image.width} height={p.image.height} loading="lazy" />
              <span className="legs-tag"><strong>{p.name}</strong><span className="price">{money(p.price)}</span></span>
            </button>
          </li>
        ))}
      </ul>
      {dialog}
    </section>
  );
}
