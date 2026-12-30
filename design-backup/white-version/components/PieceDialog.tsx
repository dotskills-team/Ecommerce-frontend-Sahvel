'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import { money } from '@/lib/money';
import { ui } from '@/lib/i18n';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { useLang } from './LangProvider';
import { Modal } from './Modal';
import { defaultSize, SizePicker } from './SizePicker';

type Taken = { product: Product; from: DOMRect };

export function PieceDialog({ taken, onClose }: { taken: Taken | null; onClose: () => void }) {
  const { t } = useLang();
  return (
    <Modal open={!!taken} onClose={onClose} label={taken ? t(taken.product.name) : ''} className="piece">
      {taken && <Piece key={taken.product.id} {...taken} onClose={onClose} />}
    </Modal>
  );
}

function Piece({ product: p, from, onClose }: Taken & { onClose: () => void }) {
  const { t, lang } = useLang();
  const [size, setSize] = useState(defaultSize(p.sizes));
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
      <button className="close" onClick={onClose}>{t(ui.close)}</button>
      <div
        className="hand"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); start.current = { x: e.clientX, angle }; setHeld(true); }}
        onPointerMove={(e) => held && setAngle(start.current.angle + (e.clientX - start.current.x) * 0.7)}
        onPointerUp={settle}
        onPointerCancel={settle}
      >
        <div ref={flyer} className="flyer" style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }}>
          <div className={`turner${held ? ' held' : ''}`} style={{ transform: `rotateY(${angle}deg)` }}>
            <img src={asset(`/products/${p.id}.webp`)} alt={`${t(p.name)}, ${t(ui.front)}`} draggable={false} />
            <img src={asset(`/products/${p.id}-b.webp`)} alt={`${t(p.name)}, ${t(ui.back)}`} draggable={false} />
          </div>
        </div>
      </div>
      <div className="piece-info">
        <h2>{t(p.name)}</h2>
        <p>{t(p.detail)}</p>
        <p className="soft">{t(p.fabric)}</p>
        <p className="price">{money(p.price, lang)}</p>
        <SizePicker name="piece-size" label={t(p.name)} sizes={p.sizes} value={size} onChange={setSize} />
        <AddButton items={[{ productId: p.id, size }]}>{t(ui.add)}</AddButton>
        <button className="line" onClick={() => setAngle((a) => a + 180)}>{t(back ? ui.seeFront : ui.seeBack)}</button>
      </div>
    </div>
  );
}
