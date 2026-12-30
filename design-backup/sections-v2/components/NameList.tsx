'use client';

import { useState } from 'react';
import { productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { useTaken } from './useTaken';

const STRIPS = 5;

/** Names in giant type. Pointing at one opens its photo in vertical strips. */
export function NameList({ products }: { products: Product[] }) {
  const { take, takenId, dialog } = useTaken();
  const [[now, before], setShown] = useState([0, 0]);
  const show = (i: number) => setShown(([n, b]) => (i === n ? [n, b] : [i, n]));
  const p = products[now];
  return (
    <section id="shirts" className="names">
      <div className="names-list">
        <h2 className="wide">Shirts &amp; Dresses</h2>
        <ul>
          {products.map((x, i) => (
            <li key={x.id}>
              <button
                className={i === now ? 'on' : undefined}
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') show(i); }}
                onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) show(i); }}
                onClick={(e) => { if (i === now) take(x, e.currentTarget.closest('section')!.querySelector('.names-photo img')!); else show(i); }}
              >
                {x.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button className={takenId ? 'names-photo taken' : 'names-photo'} aria-label={`View ${p.name}, ${money(p.price)}`} onClick={(e) => take(p, e.currentTarget.firstElementChild!)}>
        <img src={productImage(products[before])} alt="" />
        {Array.from({ length: STRIPS }, (_, i) => (
          <img key={`${p.id}-${i}`} className="strip" src={productImage(p)} alt="" style={{ '--i': i, '--n': STRIPS } as React.CSSProperties} />
        ))}
        <span className="names-tag"><span>{p.fabric}. {p.detail}</span><span className="price">{money(p.price)}</span></span>
      </button>
      {dialog}
    </section>
  );
}
