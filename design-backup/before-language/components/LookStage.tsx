'use client';

import { useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Look, LookPiece } from '@/lib/types';
import { AddButton } from './AddButton';
import { defaultSize, SizePicker } from './SizePicker';
import { Walker } from './Walker';

export function LookStage({ looks, products }: { looks: Look[]; products: LookPiece[] }) {
  const [current, setCurrent] = useState(Math.min(1, looks.length - 1));
  const [near, setNear] = useState(false);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const section = useRef<HTMLElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(section.current!);
    return () => io.disconnect();
  }, []);

  const look = looks[current];
  const pieces = look.productIds.flatMap((id) => products.find((p) => p.id === id) ?? []);
  const sizeOf = (p: LookPiece) => sizes[p.id] ?? defaultSize(p.sizes);
  const full = pieces.reduce((n, p) => n + p.price, 0);

  return (
    <section id="looks" ref={section} className="looks">
      <div
        className="stage"
        onPointerMove={(e) => {
          const m = marker.current!;
          m.style.translate = `${e.clientX}px ${e.clientY}px`;
          m.textContent = (e.target as HTMLElement).closest('.figure.side') ? 'View' : 'Drag';
        }}
      >
        {looks.map((l, i) => {
          const slot = (i - current + looks.length) % looks.length; // 0 centre, 1 right, last left
          const place = slot === 0 ? 'centre' : slot === 1 ? 'side right' : 'side left';
          return (
            <div key={l.id} className={`figure ${place}`}>
              <Walker id={l.id} alt={l.alt} active={slot === 0} near={near} />
              {slot !== 0 && <button className="pick" aria-label={`Show look: ${l.alt}`} onClick={() => setCurrent(i)} />}
            </div>
          );
        })}
        <span ref={marker} className="marker dark wide" aria-hidden>Drag</span>
      </div>

      <div className="panel" key={look.id}>
        <h2 className="wide">In this look<br />{look.title} · {look.wornBy}</h2>
        <ul className="mini-rail" style={{ '--n': pieces.length } as React.CSSProperties}>
          {pieces.map((p) => (
            <li key={p.id}>
              <div className="hang">
                <img src={asset(`/products/${p.id}.webp`)} alt={p.name} width={p.image.width} height={p.image.height} loading="lazy" style={{ '--cm': p.cm } as React.CSSProperties} />
              </div>
              <h3>{p.name}</h3>
              <p>{p.fabric}. {p.detail}</p>
              <p className="price">{money(p.price)}</p>
              <SizePicker name={`look-${p.id}`} label={p.name} sizes={p.sizes} value={sizeOf(p)} onChange={(s) => setSizes((o) => ({ ...o, [p.id]: s }))} />
              <AddButton items={[{ productId: p.id, size: sizeOf(p) }]} label={`Add ${p.name}`}>Add</AddButton>
            </li>
          ))}
        </ul>
        <AddButton className="complete wide" items={pieces.map((p) => ({ productId: p.id, size: sizeOf(p) }))} done="Look added to bag">
          <span>Add the whole look</span>
          <span>{money(full)}</span>
        </AddButton>
      </div>
    </section>
  );
}
