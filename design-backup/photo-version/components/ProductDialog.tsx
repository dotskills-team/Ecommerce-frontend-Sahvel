'use client';

import { useState } from 'react';
import { ui } from '@/lib/i18n';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { useLang } from './LangProvider';
import { Modal } from './Modal';
import { Photo } from './Photo';
import { defaultSize, SizePicker } from './SizePicker';

export function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { t } = useLang();
  return (
    <Modal open={!!product} onClose={onClose} label={product ? t(product.name) : ''} className="sheet">
      {product && <Details key={product.id} product={product} onClose={onClose} />}
    </Modal>
  );
}

function Details({ product: p, onClose }: { product: Product; onClose: () => void }) {
  const { t, lang } = useLang();
  const [size, setSize] = useState(defaultSize(p.sizes));
  return (
    <div className="sheet-body">
      <Photo product={p} alt={t(p.name)} />
      <div className="sheet-info">
        <button className="close" onClick={onClose}>{t(ui.close)}</button>
        <h2>{t(p.name)}</h2>
        <p className="price">{money(p.price, lang)}</p>
        <p>{t(p.detail)}</p>
        <SizePicker name="sheet-size" label={t(p.name)} sizes={p.sizes} value={size} onChange={setSize} />
        <AddButton items={[{ productId: p.id, size }]}>{t(ui.add)}</AddButton>
      </div>
    </div>
  );
}
