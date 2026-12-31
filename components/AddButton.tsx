'use client';

import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { useLang } from './Lang';

type Props = { items: { productId: string; size: string }[]; className?: string; children: React.ReactNode; done?: React.ReactNode; label?: string; disabled?: boolean };

export function AddButton({ items, className = 'solid wide', children, done, label, disabled }: Props) {
  const { add } = useCart();
  const { t: say } = useLang();
  const [added, setAdded] = useState(0);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 1400);
    return () => clearTimeout(t);
  }, [added]);
  return (
    <button className={className} disabled={disabled} aria-label={label} onClick={() => { add(items); setAdded((n) => n + 1); }}>
      {added ? <span role="status">{done ?? say('Added', 'রাখা হয়েছে')}</span> : children}
    </button>
  );
}
