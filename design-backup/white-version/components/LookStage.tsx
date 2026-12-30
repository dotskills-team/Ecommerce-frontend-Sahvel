'use client';

import { useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import { money } from '@/lib/money';
import { ui } from '@/lib/i18n';
import type { Look, Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { useLang } from './LangProvider';
import { defaultSize, SizePicker } from './SizePicker';
import { Walker } from './Walker';

export function LookStage({ looks, products }: { looks: Look[]; products: Product[] }) {
  const { t, lang } = useLang();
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
  const sizeOf = (p: Product) => sizes[p.id] ?? defaultSize(p.sizes);
  const full = pieces.reduce((n, p) => n + p.price, 0);

  return (
    <section id="looks" ref={section} className="looks">
      <div
        className="stage"
        onPointerMove={(e) => {
          const m = marker.current!;
          m.style.translate = `${e.clientX}px ${e.clientY}px`;
          m.textContent = (e.target as HTMLElement).closest('.figure.side') ? t(ui.view) : t(ui.drag);
        }}
      >
        {looks.map((l, i) => {
          const slot = (i - current + looks.length) % looks.length; // 0 centre, 1 right, last left
          const place = slot === 0 ? 'centre' : slot === 1 ? 'side right' : 'side left';
          return (
            <div key={l.id} className={`figure ${place}`}>
              <Walker id={l.id} alt={t(l.alt)} active={slot === 0} near={near} />
              {slot !== 0 && <button className="pick" aria-label={`${t(ui.view)}: ${t(l.title)}`} onClick={() => setCurrent(i)} />}
            </div>
          );
        })}
        <span ref={marker} className="marker" aria-hidden>{t(ui.drag)}</span>
      </div>

      <div className="panel" key={look.id}>
        <h2>{t(look.title)}</h2>
        <ul>
          {pieces.map((p) => (
            <li key={p.id}>
              <span className="photo">
                <img src={asset(`/products/${p.id}.webp`)} alt="" width={p.image.width} height={p.image.height} loading="lazy" />
              </span>
              <div>
                <div className="product-title">
                  <h3>{t(p.name)}</h3>
                  <p>{money(p.price, lang)}</p>
                </div>
                <p className="soft">{t(p.fabric)}</p>
                <SizePicker name={`look-${p.id}`} label={t(p.name)} sizes={p.sizes} value={sizeOf(p)} onChange={(s) => setSizes((o) => ({ ...o, [p.id]: s }))} />
                <AddButton className="line" items={[{ productId: p.id, size: sizeOf(p) }]} label={`${t(ui.add)}: ${t(p.name)}`}>{t(ui.add)}</AddButton>
              </div>
            </li>
          ))}
        </ul>
        <AddButton className="solid split" items={pieces.map((p) => ({ productId: p.id, size: sizeOf(p) }))} done={t(ui.lookAdded)}>
          <span>{t(ui.addLook)}</span>
          <span>{money(full, lang)}</span>
        </AddButton>
      </div>
    </section>
  );
}
