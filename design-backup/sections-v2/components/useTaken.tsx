'use client';

import { useState } from 'react';
import type { Product } from '@/lib/types';
import { PieceDialog, type Taken } from './PieceDialog';

/** Lets a section open a piece: it flies from its place on the page into the dialog. */
export function useTaken() {
  const [taken, setTaken] = useState<Taken | null>(null);
  return {
    takenId: taken?.product.id,
    take: (product: Product, img: Element, size?: string) => setTaken({ product, from: img.getBoundingClientRect(), size }),
    dialog: <PieceDialog taken={taken} onClose={() => setTaken(null)} />,
  };
}
