'use client';

import { useState } from 'react';
import { query, useApi, useSlow } from '../api';
import type { Page, StockProduct } from '../types';
import { Field, Thumb, useWords } from './kit';

export type Piece = StockProduct & { salePrice?: number };
/** Search a product and tap one of its sizes. `forSale` shows selling prices and only lets you take what is in stock. */
export function ProductPicker({ onPick, forSale }: { onPick: (p: Piece, size: string) => void; forSale?: boolean }) {
  const { lang, t, num, cash } = useWords();
  const [q, setQ] = useState('');
  const { data } = useApi<Page<Piece>>(`/admin/${forSale ? 'orders/pieces' : 'catalog/products'}${query({ q: useSlow(q), limit: 20 })}`);
  return (
    <div className="stack" style={{ gap: '.5rem' }}>
      <Field label={t('Find a piece (name or barcode), then tap a size', 'কাপড় খুঁজুন (নাম বা বারকোড), তারপর সাইজে চাপ দিন')} type="search" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="choices">
        {data?.items.map((p) => (
          <div className="choice" key={p._id}>
            <span className="with-photo"><Thumb src={p.photos[0]} tint={p.tint} /><span>{lang === 'bn' ? p.bn.name : p.name}{forSale && <small>{cash(p.salePrice ?? p.price)}</small>}</span></span>
            <span className="chips">{p.variants.map((v) => <button type="button" key={v.size} className="chip" disabled={forSale && v.stock < 1} onClick={() => onPick(p, v.size)}>{v.size} <small className="muted">{num(v.stock)}</small></button>)}</span>
          </div>
        ))}
        {data && !data.items.length && <p className="empty-note">{t('Nothing found.', 'কিছু পাওয়া যায়নি।')}</p>}
      </div>
    </div>
  );
}
