'use client';

import { useEffect, useRef } from 'react';
import { asset } from '@/lib/asset';
import type { RailPiece } from '@/lib/types';
import { useLang } from './Lang';

type Props = {
  product: RailPiece;
  /** true once the piece should go back to its hanger */
  leaving: boolean;
  home: (id: string) => DOMRect | undefined;
  onGone: (id: string) => void;
};

const FLY = 800;
const ease = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

/** The piece taken from the hero rail: it flies between its hanger and the middle of the hero, and swings when dragged. */
export function HeroPiece({ product: p, leaving, home, onGone }: Props) {
  const { of } = useLang();
  const place = useRef<HTMLDivElement>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const turner = useRef<HTMLDivElement>(null);
  const s = useRef({ out: 0, angle: -50, speed: 0, held: false, x: 0 });

  // `out` runs from 0 (on the hanger) to 1 (in the middle). The hanger is measured every
  // frame because the rail itself grows and shrinks at the same time.
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      if (!turner.current) return;
      const t = s.current;
      const step = still ? 1 : (now - last) / FLY;
      last = now;
      t.out = Math.max(0, Math.min(1, t.out + (leaving ? -step : step)));
      if (still) t.angle = 0;
      else if (!t.held) {
        // a damped spring brings the piece back to face the front
        t.speed = (t.speed - t.angle * 0.03) * 0.92;
        t.angle += t.speed;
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

  return (
    <div
      className={leaving ? 'hero-piece leaving' : 'hero-piece'}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        Object.assign(s.current, { held: true, x: e.clientX, speed: 0 });
      }}
      onPointerMove={(e) => {
        const t = s.current;
        if (!t.held) return;
        t.speed = (e.clientX - t.x) * 0.6;
        t.x = e.clientX;
        t.angle = Math.max(-65, Math.min(65, t.angle + t.speed));
      }}
      onPointerUp={() => { s.current.held = false; }}
      onPointerCancel={() => { s.current.held = false; }}
    >
      <div ref={place} className="hero-place" style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }}>
        <div ref={flyer} className="hero-flyer" style={{ visibility: 'hidden' }}>
          <div ref={turner} className="hero-turner">
            <img src={asset(`/hero/${p.id}.webp`)} alt={of(p).name} draggable={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
