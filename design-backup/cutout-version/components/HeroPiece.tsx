'use client';

import { useEffect, useRef } from 'react';
import { asset } from '@/lib/asset';
import type { Product } from '@/lib/types';

type Props = {
  product: Product;
  /** true once the piece should go back to its hanger */
  leaving: boolean;
  /** goes up by one each time "Turn" is pressed */
  turns: number;
  home: (id: string) => DOMRect | undefined;
  onGone: (id: string) => void;
};

const FLY = 800;
const ease = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

/** The piece taken from the hero rail: it flies between its hanger and the middle of the hero, and turns by dragging. */
export function HeroPiece({ product: p, leaving, turns, home, onGone }: Props) {
  const place = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const turner = useRef<HTMLDivElement>(null);
  const s = useRef({ out: 0, angle: -360, speed: 0, target: 0 as number | null, held: false, x: 0, turns });

  // `out` runs from 0 (on the hanger) to 1 (in the middle). The hanger is measured every
  // frame because the rail itself grows and shrinks at the same time.
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, last = performance.now();
    if (leaving) s.current.target = Math.round(s.current.angle / 360) * 360;
    const tick = (now: number) => {
      if (!turner.current) return;
      const t = s.current;
      const step = still ? 1 : (now - last) / FLY;
      last = now;
      t.out = Math.max(0, Math.min(1, t.out + (leaving ? -step : step)));
      if (t.target !== null) t.angle += (t.target - t.angle) * (still ? 1 : 0.07);
      else if (!t.held) {
        t.angle += t.speed;
        t.speed *= 0.95;
        if (Math.abs(t.speed) < 1) t.target = Math.round(t.angle / 180) * 180;
      }
      const from = home(p.id), to = place.current!.getBoundingClientRect();
      const rest = 1 - ease(t.out);
      flyer.current!.style.transform = from && rest
        ? `translate(${(from.left - to.left) * rest}px, ${(from.top - to.top) * rest}px) scale(${1 + (from.height / to.height - 1) * rest})`
        : 'none';
      flyer.current!.style.visibility = 'visible';
      turner.current.style.transform = `rotateY(${t.angle}deg)`;
      if (leaving && t.out === 0) return onGone(p.id);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [leaving, home, onGone, p.id]);

  useEffect(() => {
    const t = s.current;
    if (turns === t.turns) return;
    t.turns = turns;
    t.target = Math.round((t.target ?? t.angle) / 180) * 180 + 180;
  }, [turns]);

  return (
    <div
      className={leaving ? 'hero-piece leaving' : 'hero-piece'}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        Object.assign(s.current, { held: true, x: e.clientX, speed: 0, target: null });
      }}
      onPointerMove={(e) => {
        const t = s.current;
        if (!t.held) return;
        t.speed = (e.clientX - t.x) * 0.6;
        t.x = e.clientX;
        t.angle += t.speed;
      }}
      onPointerUp={() => { s.current.held = false; }}
      onPointerCancel={() => { s.current.held = false; }}
    >
      <div ref={place} className="hero-place" style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }}>
        <div ref={flyer} className="hero-flyer" style={{ visibility: 'hidden' }}>
          <div ref={turner} className="hero-turner">
            <img src={asset(`/products/${p.id}.webp`)} alt={`${p.name}, front`} draggable={false} />
            <img src={asset(`/products/${p.id}-b.webp`)} alt={`${p.name}, back`} draggable={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
