'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import type { Product } from '@/lib/types';
import { Showpiece } from './Showpiece';

export function Rail({ products }: { products: Product[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });
  const [shown, setShown] = useState<number | null>(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const home = useCallback((id: string) => scroller.current?.querySelector(`[data-piece="${id}"]`)?.getBoundingClientRect(), []);

  // Hangers lag behind the rail: a damped spring driven by scroll speed.
  useEffect(() => {
    const el = scroller.current!;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let last = el.scrollLeft, angle = 0, speed = 0, frame = 0;
    const tick = () => {
      const push = el.scrollLeft - last;
      last = el.scrollLeft;
      speed = (speed + push * 0.09 - angle * 0.07) * 0.9;
      angle = Math.max(-14, Math.min(14, angle + speed));
      el.style.setProperty('--sway', `${angle.toFixed(2)}deg`);
      frame = Math.abs(angle) + Math.abs(speed) > 0.02 || drag.current.active ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
    el.addEventListener('scroll', wake, { passive: true });
    return () => { el.removeEventListener('scroll', wake); cancelAnimationFrame(frame); };
  }, []);

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (marker.current) marker.current.style.translate = `${e.clientX}px ${e.clientY}px`;
    if (!d.active) return;
    if (Math.abs(e.clientX - d.x) > 6) d.moved = true;
    if (d.moved) scroller.current!.scrollLeft = d.left - (e.clientX - d.x);
  }

  return (
    <section id="rail" className="rail-section">
      <div
        ref={scroller}
        className="rail"
        onPointerDown={(e) => {
          drag.current = { active: e.pointerType === 'mouse', moved: false, x: e.clientX, left: scroller.current!.scrollLeft };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => { drag.current.active = false; }}
        onPointerLeave={() => { drag.current.active = false; }}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
      >
        <ul>
          {products.map((p, i) => (
            <li key={p.id} style={{ '--cm': p.cm, '--hook': p.image.hook, '--i': i } as React.CSSProperties}>
              <button
                aria-label={`View ${p.name}`}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setOrigin({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
                  setShown(i);
                }}
                className={shown === i ? 'taken' : undefined}
              >
                <img data-piece={p.id} src={asset(`/products/${p.id}.webp`)} alt={p.name} width={p.image.width} height={p.image.height} draggable={false} fetchPriority={i < 4 ? 'high' : 'auto'} />
              </button>
            </li>
          ))}
        </ul>
        <span ref={marker} className="marker wide" aria-hidden>View</span>
      </div>
      <div className="rail-foot">
        <h1>The Rail</h1>
        <p className="wide">Tap a piece to take it down.<br />Turn it to see the back.<br />Drag the rail to see more.</p>
      </div>
      <Showpiece
        product={shown === null ? null : products[shown]}
        origin={origin}
        home={home}
        onMove={(by) => setShown((i) => ((i ?? 0) + by + products.length) % products.length)}
        onClose={() => setShown(null)}
      />
    </section>
  );
}
