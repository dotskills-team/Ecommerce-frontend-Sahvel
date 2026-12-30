'use client';

import { useState } from 'react';
import { photo } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { defaultSize, SizePicker } from './SizePicker';

/** The photos and the buying side of a product page. */
export function ProductView({ product: p, children }: { product: Product; children: React.ReactNode }) {
  const [shown, setShown] = useState(0);
  const [size, setSize] = useState(defaultSize(p.sizes));
  const [qty, setQty] = useState(1);

  return (
    <div className="product">
      <div className="gallery">
        <div className="gallery-main"><img src={photo(p.photos[shown])} alt={p.photos.length > 1 ? `${p.name}, photo ${shown + 1}` : p.name} width={960} height={1200} /></div>
        {p.photos.length > 1 && (
          <div className="thumbs">
            {p.photos.map((name, i) => (
              <button key={name} onClick={() => setShown(i)} aria-pressed={i === shown} aria-label={`Show photo ${i + 1}`}><img src={photo(name)} alt="" width={960} height={1200} /></button>
            ))}
          </div>
        )}
      </div>
      <div className="buy">
        {children}
        <h1>{p.name}</h1>
        <p className="price">{money(p.price)}</p>
        <p>{p.detail}</p>
        <p className="buy-label">Size</p>
        <SizePicker name="size" label={p.name} sizes={p.sizes} value={size} onChange={setSize} />
        <div className="buy-row">
          <span className="qty">
            <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="One less" disabled={qty === 1}>−</button>
            <output aria-label="Quantity">{qty}</output>
            <button onClick={() => setQty(qty + 1)} aria-label="One more">+</button>
          </span>
          <AddButton items={Array.from({ length: qty }, () => ({ productId: p.id, size }))} done="Added to bag">Add to bag</AddButton>
        </div>
        <dl>
          <div><dt>Fabric</dt><dd>{p.fabric}</dd></div>
          <div><dt>Sizes</dt><dd>{p.sizes.join(', ')}</dd></div>
        </dl>
      </div>
    </div>
  );
}
