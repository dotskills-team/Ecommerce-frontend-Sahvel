'use client';

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { asset } from '@/lib/asset';
import { categories } from '@/lib/categories';
import type { Product } from '@/lib/types';
import { Modal } from './Modal';

/** Backdrop, text colour and category for each piece on the hero rail. */
const scenes: Record<string, { back: string; text: string; category: string }> = {
  trench: { back: '#e2b7b0', text: '#3d1219', category: 'jackets' },
  parka: { back: '#c3ccb4', text: '#22291d', category: 'jackets' },
  shirt: { back: '#b80f22', text: '#ffffff', category: 'shirts' },
  navy: { back: '#a8bddb', text: '#101f38', category: 'blazers' },
  dress: { back: '#b5ddd5', text: '#06363a', category: 'shirts' },
  leather: { back: '#20130e', text: '#f0a574', category: 'jackets' },
  beige: { back: '#4a3626', text: '#ecd9bd', category: 'blazers' },
  grey: { back: '#b80f22', text: '#ffffff', category: 'blazers' },
};
const plain = { back: '#d3d0da', text: '#0d0d10', category: 'jackets' };

type Props = {
  product: Product | null;
  /** where the customer tapped: the colour spreads from here */
  origin: { x: number; y: number };
  /** the piece's place on the rail */
  home: (id: string) => DOMRect | undefined;
  onMove: (by: 1 | -1) => void;
  onClose: () => void;
};

/** A piece from the hero rail on its own stage. It is only for looking at: no price, no bag. */
export function Showpiece(props: Props) {
  return (
    <Modal open={!!props.product} onClose={props.onClose} label={props.product?.name ?? 'Piece'} className="show">
      {props.product && <Stage {...props} product={props.product} />}
    </Modal>
  );
}

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function Stage({ product: p, origin, home, onMove, onClose }: Props & { product: Product }) {
  const flyer = useRef<HTMLDivElement>(null);
  const turner = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const turn = useRef({ angle: 0, speed: 0, x: 0, held: false, target: 0 as number | null });
  const first = useRef(true);
  const way = useRef<1 | -1>(1);
  const leaving = useRef(false);
  const scene = scenes[p.id] ?? plain;
  const category = categories.find((c) => c.id === scene.category)!;
  const words = p.name.split(' ');

  /** Transform that puts the piece back over its place on the rail. */
  const toRail = useCallback(() => {
    const from = home(p.id), to = flyer.current!.getBoundingClientRect();
    return from && `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.height / to.height})`;
  }, [home, p.id]);

  // The first piece flies in from the rail, later ones from the side. Each makes one full turn.
  useLayoutEffect(() => {
    const t = turn.current;
    if (calm()) { Object.assign(t, { angle: 0, speed: 0, target: 0 }); return; }
    const start = first.current ? toRail() : `translateX(${way.current * 70}vw)`;
    if (start) flyer.current!.animate([{ transform: start }, { transform: 'none' }], { duration: 950, easing: 'cubic-bezier(.2,.8,.2,1)' });
    Object.assign(t, { angle: way.current * -360, speed: 0, target: 0 });
    first.current = false;
  }, [p.id, toRail]);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      if (!turner.current) return; // closed between two frames
      const t = turn.current;
      if (t.target !== null) t.angle += (t.target - t.angle) * (calm() ? 1 : 0.06);
      else if (!t.held) {
        t.angle += t.speed;
        t.speed *= 0.95;
        // once it has slowed down it settles on its front or its back
        if (Math.abs(t.speed) < 1) t.target = Math.round(t.angle / 180) * 180;
      }
      turner.current.style.transform = `rotateX(var(--tilt, 0deg)) rotateY(${t.angle}deg)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const flip = (by: number) => { const t = turn.current; t.target = Math.round((t.target ?? t.angle) / 180) * 180 + by * 180; };
  const move = (by: 1 | -1) => { way.current = by; onMove(by); };

  function leave() {
    if (leaving.current) return;
    const end = !calm() && toRail();
    if (!end) return onClose();
    leaving.current = true;
    const t = turn.current;
    t.target = Math.round(t.angle / 360) * 360;
    stage.current!.classList.add('leaving');
    flyer.current!.animate([{ transform: 'none' }, { transform: end }], { duration: 650, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).onfinish = onClose;
  }

  return (
    <div
      ref={stage}
      className="show-stage"
      style={{ '--back': scene.back, '--text': scene.text, '--x': `${origin.x}px`, '--y': `${origin.y}px`, '--lines': words.length } as React.CSSProperties}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') move(1);
        if (e.key === 'ArrowLeft') move(-1);
      }}
      onPointerMove={(e) => {
        const t = turn.current;
        turner.current!.style.setProperty('--tilt', `${(0.5 - e.clientY / window.innerHeight) * 10}deg`);
        if (!t.held) return;
        t.speed = (e.clientX - t.x) * 0.6;
        t.x = e.clientX;
        t.angle += t.speed;
      }}
    >
      <p key={p.id} className="show-word" aria-hidden>
        {words.map((w, i) => <span key={w + i} style={{ '--i': i } as React.CSSProperties}>{w}</span>)}
      </p>
      <div
        className="show-hand"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          Object.assign(turn.current, { held: true, x: e.clientX, speed: 0, target: null });
        }}
        onPointerUp={() => { turn.current.held = false; }}
        onPointerCancel={() => { turn.current.held = false; }}
        onDoubleClick={() => flip(1)}
      >
        <div ref={flyer} className="show-flyer" style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }}>
          <div ref={turner} className="show-turner">
            <img src={asset(`/products/${p.id}.webp`)} alt={`${p.name}, front`} draggable={false} />
            <img src={asset(`/products/${p.id}-b.webp`)} alt={`${p.name}, back`} draggable={false} />
          </div>
        </div>
      </div>
      <button className="show-close wide" onClick={leave}>Hang it back</button>
      <div className="show-foot">
        <div>
          <h2>{p.name}</h2>
          <p>{p.fabric}. {p.detail}</p>
        </div>
        <div className="show-tools">
          <button aria-label="Previous piece" onClick={() => move(-1)}>←</button>
          <button className="wide" onClick={() => flip(1)}>Turn</button>
          <button aria-label="Next piece" onClick={() => move(1)}>→</button>
        </div>
        <a className="wide" href={`#${category.id}`} onClick={onClose}>See all {category.short}</a>
      </div>
    </div>
  );
}
