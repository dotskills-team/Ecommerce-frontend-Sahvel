'use client';

import { useState } from 'react';
import { ui } from '@/lib/i18n';
import { money } from '@/lib/money';
import type { Category, Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { useLang } from './LangProvider';
import { Photo } from './Photo';
import { ProductDialog } from './ProductDialog';
import { defaultSize, SizePicker } from './SizePicker';

export function CategorySection({ category: c, products }: { category: Category; products: Product[] }) {
  const { t, lang } = useLang();
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [shown, setShown] = useState<Product | null>(null);
  if (!products.length) return null;
  const sizeOf = (p: Product) => sizes[p.id] ?? defaultSize(p.sizes);

  return (
    <section id={c.id} className="category" aria-labelledby={`${c.id}-title`}>
      <h2 id={`${c.id}-title`}>{t(c.name)}</h2>
      <ul className={`products${products.length % 3 ? '' : ' three'}`}>
        {products.map((p) => (
          <li key={p.id}>
            <button className="frame" aria-label={`${t(ui.view)}: ${t(p.name)}`} onClick={() => setShown(p)}>
              <Photo product={p} alt="" />
            </button>
            <div className="product-title">
              <h3>{t(p.name)}</h3>
              <p>{money(p.price, lang)}</p>
            </div>
            <SizePicker name={`category-${p.id}`} label={t(p.name)} sizes={p.sizes} value={sizeOf(p)} onChange={(s) => setSizes((o) => ({ ...o, [p.id]: s }))} />
            <AddButton items={[{ productId: p.id, size: sizeOf(p) }]} label={`${t(ui.add)}: ${t(p.name)}`}>{t(ui.add)}</AddButton>
          </li>
        ))}
      </ul>
      <ProductDialog product={shown} onClose={() => setShown(null)} />
    </section>
  );
}
