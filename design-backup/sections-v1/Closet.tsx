'use client';

import { useState } from 'react';
import { productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { useTaken } from './useTaken';

/** A row of narrow photos: the one you touch slides open. */
export function Closet({ products }: { products: Product[] }) {
  const { take, takenId, dialog } = useTaken();
  const [open, setOpen] = useState(Math.floor(products.length / 2));
  return (
    <section id="shirts" className="closet">
      <div className="section-head">
        <h2 className="big">Shirts &amp; Dresses</h2>
        <p className="wide">Slide along the row.<br />Tap the open photo to see it.</p>
      </div>
      <ul>
        {products.map((p, i) => (
          <li key={p.id} className={i === open ? 'open' : undefined}>
            <button
              className={takenId === p.id ? 'taken' : undefined}
              aria-label={`View ${p.name}, ${money(p.price)}`}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(i); }}
              onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setOpen(i); }}
              onClick={(e) => { if (i === open) take(p, e.currentTarget.querySelector('img')!); else setOpen(i); }}
            >
              <img src={productImage(p)} alt="" width={p.image.width} height={p.image.height} loading="lazy" draggable={false} style={{ objectPosition: p.photo }} />
              <span className="tag"><strong>{p.name}</strong><span className="price">{money(p.price)}</span></span>
            </button>
          </li>
        ))}
      </ul>
      {dialog}
    </section>
  );
}
