'use client';

import { useState } from 'react';
import { photo } from '@/lib/asset';
import { count } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { useLang } from './Lang';
import { defaultSize, SizePicker } from './SizePicker';

/** The photos and the buying side of a product page. */
export function ProductView({ product, children }: { product: Product; children: React.ReactNode }) {
  const { lang, t, of, cash } = useLang();
  const p = of(product);
  const [shown, setShown] = useState(0);
  const [size, setSize] = useState(defaultSize(p.sizes, p.available));
  const [qty, setQty] = useState(1);
  const soldOut = p.available ? !p.available.includes(size) : false;

  return (
    <div className="product">
      <div className="gallery">
        <div className="gallery-main" style={{ background: p.tint }}><img src={photo(p.photos[shown])} alt={p.photos.length > 1 ? t(`${p.name}, photo ${shown + 1}`, `${p.name}, ছবি ${count(shown + 1, 'bn')}`) : p.name} /></div>
        {p.photos.length > 1 && (
          <div className="thumbs">
            {p.photos.map((name, i) => (
              <button key={name} onClick={() => setShown(i)} aria-pressed={i === shown} aria-label={t(`Show photo ${i + 1}`, `${count(i + 1, 'bn')} নম্বর ছবি দেখুন`)}><img src={photo(name)} alt="" /></button>
            ))}
          </div>
        )}
      </div>
      <div className="buy">
        {children}
        <h1>{p.name}</h1>
        <p className="price">{cash(p.price)} {p.was && <s>{cash(p.was)}</s>}</p>
        <p>{p.detail}</p>
        <p className="buy-label">{t('Size', 'সাইজ')}</p>
        <SizePicker name="size" label={p.name} sizes={p.sizes} available={p.available} value={size} onChange={setSize} />
        <div className="buy-row">
          <span className="qty">
            <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label={t('One less', 'একটি কমান')} disabled={qty === 1}>−</button>
            <output aria-label={t('Quantity', 'সংখ্যা')}>{count(qty, lang)}</output>
            <button onClick={() => setQty(qty + 1)} aria-label={t('One more', 'একটি বাড়ান')}>+</button>
          </span>
          <AddButton disabled={soldOut} items={Array.from({ length: qty }, () => ({ productId: p.id, size }))} done={t('Added to bag', 'ব্যাগে রাখা হয়েছে')}>{soldOut ? t('Sold out', 'স্টকে নেই') : t('Add to bag', 'ব্যাগে রাখুন')}</AddButton>
        </div>
        <dl>
          {p.fabric && <div><dt>{t('Fabric', 'কাপড়')}</dt><dd>{p.fabric}</dd></div>}
          <div><dt>{t('Sizes', 'সাইজ')}</dt><dd>{p.sizes.join(', ')}</dd></div>
        </dl>
      </div>
    </div>
  );
}
