'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import type { RailPiece } from '@/lib/types';
import { useCategories } from './Categories';
import { HeroPiece } from './HeroPiece';
import { HeroScroll } from './HeroScroll';
import { useLang } from './Lang';

/** What the hero turns into for each piece. All light enough for the header's dark text. */
const scenes: Record<string, { back: string; text: string }> = {
  bomber: { back: '#f3c9a8', text: '#35170b' },
  linen: { back: '#b5ddd5', text: '#06363a' },
  denim: { back: '#ecc868', text: '#33260a' },
  'tee-blue': { back: '#e2b7b0', text: '#3d1219' },
  tux: { back: '#a8bddb', text: '#101f38' },
  poncho: { back: '#a5b99d', text: '#1c2a18' },
  hearts: { back: '#ee9f98', text: '#3c0a10' },
  'stripe-linen': { back: '#c3ccb4', text: '#22291d' },
};
const plain = { back: '#f6f5f8', text: '#0d0d10' };

export function Rail({ products }: { products: RailPiece[] }) {
  const { t, of } = useLang();
  const scroller = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0 });
  const section = useRef<HTMLElement>(null);
  const hangBack = useRef<HTMLButtonElement>(null);
  /** pieces off the rail: at most one is staying, the others are on their way back */
  const [off, setOff] = useState<{ id: string; leaving: boolean }[]>([]);
  const [flood, setFlood] = useState({ under: plain.back, over: plain.back, x: 0, y: 0, n: 0 });
  const home = useCallback((id: string) => scroller.current?.querySelector(`[data-piece="${id}"]`)?.getBoundingClientRect(), []);

  const shown = products.find((p) => off.some((o) => o.id === p.id && !o.leaving));
  const scene = (shown && scenes[shown.id]) ?? plain;
  const category = useCategories().find((c) => c.id === shown?.category);

  /** Take a piece down (the one that was down goes back), or with null just hang it back. */
  const change = useCallback((next: RailPiece | null) => {
    const spot = home(next?.id ?? shown?.id ?? ''), box = section.current!.getBoundingClientRect();
    const back = ((next && scenes[next.id]) ?? plain).back;
    setOff((list) => [...list.map((o) => ({ ...o, leaving: true })), ...(next ? [{ id: next.id, leaving: false }] : [])]);
    setFlood((f) => ({
      under: f.over, over: back, n: f.n + 1,
      x: spot ? spot.left + spot.width / 2 - box.left : 0,
      y: spot ? spot.top + spot.height / 2 - box.top : 0,
    }));
  }, [home, shown?.id]);
  const gone = useCallback((id: string) => {
    setOff((list) => list.filter((o) => o.id !== id));
    // keyboard users go on from the hanger they left
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) scroller.current?.querySelector<HTMLElement>(`button:has([data-piece="${id}"])`)?.focus({ preventScroll: true });
    });
  }, []);

  const leave = useCallback(() => { if (shown) change(null); }, [shown, change]);

  useEffect(() => {
    if (!shown) return;
    hangBack.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) change(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [shown, change]);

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
    <div className="hero-scroll">
    <section id="rail" ref={section} className={shown ? 'rail-section on' : 'rail-section'} style={{ color: scene.text }}>
      <div className="hero-back" style={{ background: flood.under }} aria-hidden>
        <span key={flood.n} style={{ background: flood.over, '--x': `${flood.x}px`, '--y': `${flood.y}px` } as React.CSSProperties} />
      </div>
      <div
        ref={scroller}
        className="rail"
        onPointerDown={(e) => {
          drag.current = { active: e.pointerType === 'mouse', moved: false, x: e.clientX, left: scroller.current!.scrollLeft };
        }}
        onPointerEnter={onPointerMove}
        onPointerMove={onPointerMove}
        onPointerUp={() => { drag.current.active = false; }}
        onPointerLeave={() => { drag.current.active = false; }}
        onClickCapture={(e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } }}
      >
        <ul>
          {products.map((p, i) => (
            <li key={p.id} style={{ '--cm': p.cm, '--hook': p.image.hook, '--i': i } as React.CSSProperties}>
              <button
                aria-label={t(`View ${p.name}`, `${p.bn.name} দেখুন`)}
                onClick={() => change(p)}
                className={off.some((o) => o.id === p.id) ? 'taken' : undefined}
              >
                <img data-piece={p.id} src={asset(`/hero/${p.id}.webp`)} alt={of(p).name} width={p.image.width} height={p.image.height} draggable={false} fetchPriority={i < 4 ? 'high' : 'auto'} />
              </button>
            </li>
          ))}
        </ul>
        <span ref={marker} className="marker wide" aria-hidden>{t('View', 'দেখুন')}</span>
      </div>
      {off.map((o) => (
        <HeroPiece key={o.id} product={products.find((p) => p.id === o.id)!} leaving={o.leaving} home={home} onGone={gone} />
      ))}
      <div className="rail-foot">
        <h1 key={`title-${shown?.id ?? 'rail'}`}>{shown ? of(shown).name : t('The Rail', 'আলনা')}</h1>
        {shown ? (
          <div className="hero-info" key={`info-${shown.id}`}>
            <p role="status">{t(`${shown.fabric}. ${shown.detail}`, `${shown.bn.fabric}। ${shown.bn.detail}`)}</p>
            <div className="hero-tools">
              <button ref={hangBack} className="wide" onClick={() => change(null)}>{t('Hang it back', 'ঝুলিয়ে রাখুন')}</button>
            </div>
            {category && <Link className="wide" href={`/shop/${category.id}`}>{t(`See all ${category.short}`, `সব ${category.bn.short} দেখুন`)}</Link>}
          </div>
        ) : (
          <p className="wide">{t('Tap a piece to take it down.', 'কাপড়ে চাপ দিলে নেমে আসবে।')}{' '}<br />{t('Scroll, and watch it move.', 'স্ক্রল করে দেখুন কী হয়।')}</p>
        )}
      </div>
      <HeroScroll products={products} home={home} busy={off.length > 0} onLeave={leave} />
    </section>
    </div>
  );
}
