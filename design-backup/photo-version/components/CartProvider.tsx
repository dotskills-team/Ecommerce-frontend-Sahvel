'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartLine, Product } from '@/lib/types';

type Cart = {
  lines: (CartLine & { product: Product })[];
  count: number;
  total: number;
  add: (items: { productId: string; size: string }[]) => void;
  setQty: (productId: string, size: string, qty: number) => void;
};

const CartContext = createContext<Cart | null>(null);
const KEY = 'sahvel-cart-v1';

function load(products: Product[]): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (l): l is CartLine =>
        Number.isInteger(l?.qty) && l.qty > 0 && products.some((p) => p.id === l.productId && p.sizes.includes(l.size)),
    );
  } catch {
    return [];
  }
}

/** Only ids, sizes and quantities are stored; prices always come from the catalogue. */
export function CartProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  const [saved, setSaved] = useState<CartLine[] | null>(null);

  useEffect(() => setSaved(load(products)), [products]);
  useEffect(() => {
    if (!saved) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
      /* private mode: the bag lasts until the tab closes */
    }
  }, [saved]);

  const add = useCallback<Cart['add']>((items) => {
    setSaved((prev) => {
      const next = [...(prev ?? [])];
      for (const { productId, size } of items) {
        const i = next.findIndex((l) => l.productId === productId && l.size === size);
        if (i < 0) next.push({ productId, size, qty: 1 });
        else next[i] = { ...next[i], qty: next[i].qty + 1 };
      }
      return next;
    });
  }, []);

  const setQty = useCallback<Cart['setQty']>((productId, size, qty) => {
    setSaved((prev) =>
      (prev ?? []).flatMap((l) => (l.productId !== productId || l.size !== size ? [l] : qty > 0 ? [{ ...l, qty }] : [])),
    );
  }, []);

  const value = useMemo<Cart>(() => {
    const lines = (saved ?? []).flatMap((l) => {
      const product = products.find((p) => p.id === l.productId);
      return product ? [{ ...l, product }] : [];
    });
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.product.price, 0),
      add,
      setQty,
    };
  }, [saved, products, add, setQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider');
  return cart;
}
