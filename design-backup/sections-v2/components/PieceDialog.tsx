'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { asset, productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { Modal } from './Modal';
import { defaultSize, SizePicker } from './SizePicker';

export type Taken = { product: Product; from: DOMRect; /** size already chosen on the page */ size?: string };

export function PieceDialog({ taken, onClose }: { taken: Taken | null; onClose: () => void }) {
  return (
    <Modal open={!!taken} onClose={onClose} label={taken?.product.name ?? 'Piece'} className="piece">
      {taken && <Piece key={taken.product.id} {...taken} onClose={onClose} />}
    </Modal>
  );
}

function Piece({ product: p, from, size: chosen, onClose }: Taken & { onClose: () => void }) {
  const [size, setSize] = useState(chosen ?? defaultSize(p.sizes));
  const [angle, setAngle] = useState(0);
  const [held, setHeld] = useState(false);
  const flyer = useRef<HTMLDivElement>(null);
  const start = useRef({ x: 0, angle: 0 });

  // Fly from the piece's place on the rail to the hand.
  useLayoutEffect(() => {
    const el = flyer.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const to = el.getBoundingClientRect();
    const scale = from.height / to.height;
    el.animate(
      [
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${scale})` },
        { transform: 'none' },
      ],
      { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  }, [from]);

  const settle = () => { setHeld(false); setAngle((a) => Math.round(a / 180) * 180); };
  const back = Math.abs(Math.round(angle / 180)) % 2 === 1;

  return (
    <div className="piece-body">
      <button className="close wide" onClick={onClose}>Put back</button>
      <div
        className="hand"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = { x: e.clientX, angle }; setHeld(true); }}
        onPointerMove={(e) => held && setAngle(start.current.angle + (e.clientX - start.current.x) * 0.7)}
        onPointerUp={settle}
        onPointerCancel={settle}
      >
        <div ref={flyer} className="flyer" style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }}>
          <div className={`turner${held ? ' held' : ''}`} style={{ transform: `rotateY(${angle}deg)` }}>
            <img src={productImage(p)} alt={`${p.name}, front`} draggable={false} />
            <img src={asset(`/products/${p.id}-b.webp`)} alt={`${p.name}, back`} draggable={false} />
          </div>
        </div>
      </div>
      <div className="piece-info">
        <h2>{p.name}</h2>
        <p>{p.detail} {p.fabric}.</p>
        <p className="price">{money(p.price)}</p>
        <SizePicker name="piece-size" label={p.name} sizes={p.sizes} value={size} onChange={setSize} />
        <AddButton items={[{ productId: p.id, size }]}>Add to bag</AddButton>
        <button className="line wide" onClick={() => setAngle((a) => a + 180)}>{back ? 'See the front' : 'See the back'}</button>
      </div>
    </div>
  );
}
