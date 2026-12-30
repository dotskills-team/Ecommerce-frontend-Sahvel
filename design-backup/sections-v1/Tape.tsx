'use client';

import { useState } from 'react';
import { productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { useTaken } from './useTaken';

/** Trousers sorted by a tape measure: only the pieces in your waist size stay on the rail. */
export function Tape({ products }: { products: Product[] }) {
  const { take, takenId, dialog } = useTaken();
  const waists = [...new Set(products.flatMap((p) => p.sizes))].map(Number).sort((a, b) => a - b);
  const [at, setAt] = useState(Math.floor(waists.length / 2));
  const waist = String(waists[at]);
  const fits = products.filter((p) => p.sizes.includes(waist)).length;

  return (
    <section id="trousers" className="tape">
      <ul>
        {products.map((p, i) => {
          const fit = p.sizes.includes(waist);
          return (
            <li key={p.id} className={fit ? 'fit' : undefined} style={{ '--i': i } as React.CSSProperties}>
              <button className={takenId === p.id ? 'taken' : undefined} disabled={!fit} aria-label={`View ${p.name}`} onClick={(e) => take(p, e.currentTarget.firstElementChild!, waist)}>
                <img src={productImage(p)} style={{ objectPosition: p.photo }} alt="" width={p.image.width} height={p.image.height} loading="lazy" draggable={false} />
              </button>
              <p><strong>{p.name}</strong><span className="price">{money(p.price)}</span></p>
            </li>
          );
        })}
      </ul>
      <div className="section-head">
        <h2 className="big">Trousers</h2>
        <p className="wide" role="status">Waist {waist}<br />{fits} of {products.length} in your size</p>
      </div>
      <div className="tape-measure" style={{ '--n': waists.length, '--at': at } as React.CSSProperties}>
        <ol aria-hidden>{waists.map((w, i) => <li key={w} className={i === at ? 'on' : undefined}>{w}</li>)}</ol>
        <input type="range" min={0} max={waists.length - 1} step={1} value={at} aria-label="Waist size in inches" aria-valuetext={`${waist} inches`} onChange={(e) => setAt(Number(e.target.value))} />
      </div>
      {dialog}
    </section>
  );
}
