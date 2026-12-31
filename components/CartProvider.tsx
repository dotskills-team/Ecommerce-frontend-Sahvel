'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadProducts } from '@/lib/products';
import type { CartLine, Product } from '@/lib/types';

type Cart = {
  lines: (CartLine & { product: Product })[];
  count: number;
  total: number;
  add: (items: { productId: string; size: string }[]) => void;
  /** false until the saved bag and its products have been read */
  ready: boolean;
  clear: () => void;
  setQty: (productId: string, size: string, qty: number) => void;
};

const CartContext = createContext<Cart | null>(null);
const KEY = 'sahvel-cart-v1';

function load(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (l): l is CartLine =>
        Number.isInteger(l?.qty) && l.qty > 0 && typeof l.productId === 'string' && typeof l.size === 'string',
    );
  } catch {
    return [];
  }
}

/** Only ids, sizes and quantities are stored; prices always come from the catalogue. */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [saved, setSaved] = useState<CartLine[] | null>(null);

  useEffect(() => setSaved(load()), []);
  // an empty bag needs no product list
  const needed = !products && !!saved?.length;
  useEffect(() => {
    if (!needed) return;
    let off = false;
    let timer: ReturnType<typeof setTimeout>;
    const read = () => loadProducts().then((list) => { if (!off) setProducts(list); }, () => { if (!off) timer = setTimeout(read, 3000); });
    void read();
    return () => { off = true; clearTimeout(timer); };
  }, [needed]);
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
      const product = products?.find((p) => p.id === l.productId && p.sizes.includes(l.size));
      return product ? [{ ...l, product }] : [];
    });
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.product.price, 0),
      ready: saved !== null && !needed,
      clear: () => setSaved([]),
      add,
      setQty,
    };
  }, [saved, products, needed, add, setQty]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider');
  return cart;
}
