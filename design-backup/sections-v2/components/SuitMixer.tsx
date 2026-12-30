'use client';

import { useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { AddButton } from './AddButton';
import { defaultSize, SizePicker } from './SizePicker';

type ReelProps = { items: Product[]; at: number; onMove: (to: number) => void; label: string; className: string };

function Reel({ items, at, onMove, label, className }: ReelProps) {
  const start = useRef<number | null>(null);
  const n = items.length;
  return (
    <div
      className={`reel ${className}`}
      role="group"
      aria-label={label}
      onPointerDown={(e) => { start.current = e.clientX; }}
      onPointerUp={(e) => {
        const d = start.current === null ? 0 : e.clientX - start.current;
        start.current = null;
        if (Math.abs(d) > 30) onMove(at + (d < 0 ? 1 : -1));
      }}
      onPointerCancel={() => { start.current = null; }}
    >
      {items.map((p, i) => {
        const now = ((at % n) + n) % n;
        let slot = (i - now + n) % n;
        if (slot > n / 2) slot -= n;
        return (
          <img
            key={p.id} src={asset(`/products/${p.id}.webp`)} alt={slot === 0 ? p.name : ''} width={p.image.width} height={p.image.height} loading="lazy" draggable={false}
            className={slot === 0 ? 'now' : Math.abs(slot) === 1 ? 'near' : undefined}
            style={{ '--slot': slot, '--cm': p.cm, '--hook': p.image.hook } as React.CSSProperties}
          />
        );
      })}
      <button className="reel-arrow" aria-label={`Previous: ${label}`} onClick={() => onMove(at - 1)}>←</button>
      <button className="reel-arrow next" aria-label={`Next: ${label}`} onClick={() => onMove(at + 1)}>→</button>
    </div>
  );
}

/** Blazers above, trousers below: each row slides on its own until the two make a suit. */
export function SuitMixer({ blazers, trousers }: { blazers: Product[]; trousers: Product[] }) {
  const [top, setTop] = useState(0);
  const [bottom, setBottom] = useState(0);
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const pick = (list: Product[], i: number) => list[((i % list.length) + list.length) % list.length];
  const suit = [pick(blazers, top), pick(trousers, bottom)];
  const sizeOf = (p: Product) => sizes[p.id] ?? defaultSize(p.sizes);

  return (
    <section id="blazers" className="mixer">
      <div className="mixer-stage">
        <Reel className="over" label="Blazers" items={blazers} at={top} onMove={setTop} />
        <Reel className="under" label="Trousers" items={trousers} at={bottom} onMove={setBottom} />
      </div>
      <div className="mixer-side">
        <h2 className="big">Blazers</h2>
        <p className="wide">Slide the top. Slide the bottom.<br />Stop when it is your suit.</p>
        <ul>
          {suit.map((p) => (
            <li key={p.id}>
              <p><strong>{p.name}</strong><span className="price">{money(p.price)}</span></p>
              <SizePicker name={`suit-${p.id}`} label={p.name} sizes={p.sizes} value={sizeOf(p)} onChange={(s) => setSizes((o) => ({ ...o, [p.id]: s }))} />
            </li>
          ))}
        </ul>
        <AddButton className="complete wide" items={suit.map((p) => ({ productId: p.id, size: sizeOf(p) }))} done="Suit added to bag">
          <span>Add both</span>
          <span>{money(suit[0].price + suit[1].price)}</span>
        </AddButton>
      </div>
    </section>
  );
}
