'use client';

import { useState } from 'react';
import { productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { defaultSize, SizePicker } from './SizePicker';
import { useTaken } from './useTaken';

/** One big photo. Choosing another tee washes it over the old one. */
export function OneTee({ tees }: { tees: Product[] }) {
  const { take, takenId, dialog } = useTaken();
  const [now, setNow] = useState(0);
  const [before, setBefore] = useState(0);
  const [size, setSize] = useState(defaultSize(tees[0].sizes));
  const p = tees[now];
  const choose = (i: number) => { if (i !== now) { setBefore(now); setNow(i); } };

  return (
    <section id="tees" className="tee">
      <h2 className="big">Tees</h2>
      <button className={`tee-photo${takenId ? ' taken' : ''}`} aria-label={`View ${p.name}`} onClick={(e) => take(p, e.currentTarget.lastElementChild!, size)}>
        {[before, now].map((i, layer) => (
          <img key={layer ? `now-${i}` : 'before'} className={layer ? 'wash' : undefined} src={productImage(tees[i])} alt="" width={p.image.width} height={p.image.height} draggable={false} />
        ))}
      </button>
      <div className="tee-side">
        <h3>{p.name}</h3>
        <p className="price">{money(p.price)}</p>
        <div className="swatches" role="group" aria-label="Tees">
          {tees.map((t, i) => (
            <button key={t.id} aria-label={t.name} aria-pressed={i === now} onClick={() => choose(i)}><img src={productImage(t)} alt="" /></button>
          ))}
        </div>
        <SizePicker name="tee-size" label={p.name} sizes={p.sizes} value={size} onChange={setSize} />
        <AddButton items={[{ productId: p.id, size }]}>Add to bag</AddButton>
      </div>
      {dialog}
    </section>
  );
}
