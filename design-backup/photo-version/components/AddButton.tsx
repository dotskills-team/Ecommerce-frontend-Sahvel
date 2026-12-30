'use client';

import { useEffect, useState } from 'react';
import { ui } from '@/lib/i18n';
import { useCart } from './CartProvider';
import { useLang } from './LangProvider';

type Props = { items: { productId: string; size: string }[]; className?: string; children: React.ReactNode; done?: React.ReactNode; label?: string };

export function AddButton({ items, className = 'button', children, done, label }: Props) {
  const { add } = useCart();
  const { t } = useLang();
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 1400);
    return () => clearTimeout(t);
  }, [added]);
  return (
    <button className={className} aria-label={label} onClick={() => { add(items); setAdded((n) => n + 1); }}>
      {added ? <span role="status">{done ?? t(ui.added)}</span> : children}
    </button>
  );
}
