'use client';

import { useState } from 'react';
import { ui } from '@/lib/i18n';
import { money } from '@/lib/money';
import type { Look, Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { useLang } from './LangProvider';
import { Photo } from './Photo';
import { defaultSize, SizePicker } from './SizePicker';

export function Looks({ looks, products }: { looks: Look[]; products: Product[] }) {
  const { t, lang } = useLang();
  const [current, setCurrent] = useState(0);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const look = looks[current];
  const pieces = look.productIds.flatMap((id) => products.find((p) => p.id === id) ?? []);
  const sizeOf = (p: Product) => sizes[p.id] ?? defaultSize(p.sizes);

  return (
    <section id="looks" className="looks">
      <div className="look-photos">
        {looks.map((l, i) => (
          <button key={l.id} aria-pressed={i === current} aria-label={`${t(ui.view)}: ${t(l.name)}`} onClick={() => setCurrent(i)}>
            <Photo product={{ id: l.photo, focus: '50% 40%' }} alt="" />
          </button>
        ))}
      </div>
      <div className="look-info">
        <h2>{t(ui.looks)}</h2>
        <p>{t(look.name)}</p>
        <ul>
          {pieces.map((p) => (
            <li key={p.id}>
              <Photo product={p} alt="" />
              <div>
                <div className="product-title">
                  <h3>{t(p.name)}</h3>
                  <p>{money(p.price, lang)}</p>
                </div>
                <SizePicker name={`look-${p.id}`} label={t(p.name)} sizes={p.sizes} value={sizeOf(p)} onChange={(s) => setSizes((o) => ({ ...o, [p.id]: s }))} />
              </div>
            </li>
          ))}
        </ul>
        <AddButton className="button split" items={pieces.map((p) => ({ productId: p.id, size: sizeOf(p) }))} done={t(ui.lookAdded)}>
          <span>{t(ui.addLook)}</span>
          <span>{money(pieces.reduce((n, p) => n + p.price, 0), lang)}</span>
        </AddButton>
      </div>
    </section>
  );
}
