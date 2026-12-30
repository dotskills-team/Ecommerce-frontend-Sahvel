'use client';

import { useEffect, useRef, useState } from 'react';
import { productImage } from '@/lib/asset';
import { money } from '@/lib/money';
import type { Product } from '@/lib/types';
import { useTaken } from './useTaken';

/** Photo cards on a round shop rack. Drag to spin it; it drifts slowly when left alone. */
export function RoundRack({ products }: { products: Product[] }) {
  const { take, takenId, dialog } = useTaken();
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLUListElement>(null);
  const [front, setFront] = useState(0);
  const spin = useRef({ angle: 0, speed: 0, target: null as number | null, held: false, moved: false, settling: false, x: 0 });
  const step = 360 / products.length;

  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = [...ring.current!.children] as HTMLElement[];
    let frame = 0;
    const tick = () => {
      const s = spin.current;
      if (s.target !== null) {
        s.angle += (s.target - s.angle) * (still ? 1 : 0.12);
        if (Math.abs(s.target - s.angle) < 0.1) { s.angle = s.target; }
      } else if (!s.held) {
        s.angle += s.speed;
        const drift = still || document.querySelector('dialog[open]') ? 0 : -0.08;
        s.speed += (drift - s.speed) * 0.04;
        // after a spin, stop with the nearest card facing the customer
        if (s.settling && Math.abs(s.speed) < 0.6) { s.settling = false; s.speed = 0; s.target = Math.round(s.angle / step) * step; }
      }
      ring.current!.style.setProperty('--angle', `${s.angle}deg`);
      items.forEach((el, i) => {
        const depth = Math.cos(((s.angle + i * step) * Math.PI) / 180); // 1 in front, -1 behind
        el.style.opacity = String(0.62 + 0.38 * depth);
      });
      const n = items.length;
      setFront(((Math.round(-s.angle / step) % n) + n) % n);
      frame = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    });
    io.observe(stage.current!);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [step]);

  /** Turn the nearest way until piece i faces the customer. */
  const bring = (i: number) => {
    const s = spin.current;
    const to = -i * step;
    s.target = to + Math.round((s.angle - to) / 360) * 360;
  };
  const release = () => { const s = spin.current; if (s.held && s.moved) s.settling = true; s.held = false; };
  const p = products[front];

  return (
    <section id="jackets" className="rack">
      <div
        ref={stage}
        className="rack-stage"
        onPointerDown={(e) => { Object.assign(spin.current, { held: true, moved: false, x: e.clientX, speed: 0, target: null, settling: false }); }}
        onPointerMove={(e) => {
          const s = spin.current;
          if (!s.held) return;
          const d = e.clientX - s.x;
          if (!s.moved && Math.abs(d) < 6) return;
          if (!s.moved) { s.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
          s.x = e.clientX;
          s.speed = d * 0.16;
          s.angle += s.speed;
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        onClickCapture={(e) => { if (spin.current.moved) { e.preventDefault(); e.stopPropagation(); spin.current.moved = false; } }}
      >
        <ul ref={ring} className="rack-ring">
          {products.map((x, i) => (
            <li key={x.id} style={{ '--turn': `${i * step}deg` } as React.CSSProperties}>
              <button
                className={takenId === x.id ? 'taken' : undefined}
                aria-label={`View ${x.name}`}
                onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) bring(i); }}
                onClick={(e) => { if (i === front) take(x, e.currentTarget.firstElementChild!); else bring(i); }}
              >
                <img src={productImage(x)} style={{ objectPosition: x.photo }} alt="" width={x.image.width} height={x.image.height} loading="lazy" draggable={false} />
              </button>
            </li>
          ))}
          <li className="rack-rail" aria-hidden />
        </ul>
      </div>
      <div className="section-foot">
        <h2 className="big">Jackets &amp; Coats</h2>
        <div className="front-piece">
          <p><strong>{p.name}</strong><span className="price">{money(p.price)}</span></p>
          <p className="wide">Spin the rack.<br />Tap the front card to see it.</p>
        </div>
      </div>
      {dialog}
    </section>
  );
}
