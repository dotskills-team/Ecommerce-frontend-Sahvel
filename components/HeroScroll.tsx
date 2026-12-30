'use client';

import { useEffect, useRef } from 'react';
import { asset } from '@/lib/asset';
import type { RailPiece } from '@/lib/types';
import { T } from './Lang';

type Props = {
  products: RailPiece[];
  home: (id: string) => DOMRect | undefined;
  /** true while a piece is taken down: it has to be back on the rail before the scene can move */
  busy: boolean;
  /** called when the visitor scrolls away from the rail */
  onLeave: () => void;
};

/** Where a piece is in one scene: centre and height in px, turns in degrees, depth 0 (far) to 1 (near). */
type Pose = { x: number; y: number; h: number; turn: number; swing: number; depth: number };

const LAST = 3;
/** time for one scene to become the next */
const MOVE = 1150;
/** how far the page scrolls per scene, in screen heights. The CSS height of .hero-scroll must match. */
const STEP = 0.45;

const ease = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const bounce = (k: number) => {
  if (k < 1 / 2.2) return 4.84 * k * k;
  if (k < 1.7 / 2.2) return 4.84 * (k - 1.35 / 2.2) ** 2 + 0.856;
  return 4.84 * (k - 1.95 / 2.2) ** 2 + 0.948;
};

/** Heap: centre (part of the width and height) and turn of each piece, for wide and tall screens. */
const wide = [[0.1, 0.78, -28], [0.26, 0.86, 14], [0.42, 0.8, -9], [0.58, 0.87, 22], [0.74, 0.79, -16], [0.9, 0.84, 31], [0.33, 0.67, 38], [0.67, 0.68, -34]];
const tall = [[0.12, 0.9, -24], [0.5, 0.94, 12], [0.88, 0.89, 21], [0.2, 0.74, 33], [0.56, 0.77, -14], [0.86, 0.71, -31], [0.34, 0.59, -19], [0.7, 0.57, 26]];

/**
 * Three scenes after the rail. The hero stays on screen while the page scrolls behind it:
 * The scenes only play on the way down; on the way up the hero goes straight back to the rail.
 * 1 the rail bends into a round rack that turns, 2 everything drops in a heap, 3 it fans out over the shop's name.
 */
export function HeroScroll({ products, home, busy, onLeave }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  const live = useRef({ busy, onLeave });
  useEffect(() => { live.current = { busy, onLeave }; });

  useEffect(() => {
    const el = layer.current!;
    const section = el.parentElement!, track = section.parentElement!;
    const pieces = [...el.querySelectorAll<HTMLElement>('.cast img')];
    const floods = [...el.querySelectorAll<HTMLElement>('.scene-back')];
    const words = [...el.querySelectorAll<HTMLElement>('.scene-word')];
    const ring = el.querySelector<HTMLElement>('.ring')!;
    const ticks = [...el.querySelectorAll<HTMLElement>('.ticks i')];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const unit = () => section.offsetHeight * STEP;
    const top = () => track.getBoundingClientRect().top + window.scrollY;
    // Resting: the rail is shown wherever the page is, until the visitor is at the top or scrolls down again.
    let resting = false, fade: Animation | null = null;
    const scene = () => (resting ? 0 : clamp(Math.round((window.scrollY - top()) / unit()), 0, LAST));
    let shown = scene(), spin = 0, frame = 0, last = 0;

    const pose = (n: number, i: number): Pose => {
      const p = products[i], W = section.offsetWidth, H = section.offsetHeight, across = W > H;
      const ratio = p.image.width / p.image.height;
      if (n === 0) {
        const at = home(p.id), box = section.getBoundingClientRect();
        return at ? { x: at.left - box.left + at.width / 2, y: at.top - box.top + at.height / 2, h: at.height, turn: 0, swing: 0, depth: 1 } : pose(1, i);
      }
      if (n === 1) {
        const angle = (i / products.length) * Math.PI * 2 + spin, near = (Math.cos(angle) + 1) / 2;
        const r = Math.min(W * 0.36, H * 0.72), h = (across ? H * 0.44 : H * 0.36) * (p.cm / 88) * mix(0.55, 1, near);
        return { x: W / 2 + Math.sin(angle) * r + (0.5 - p.image.hook) * h * ratio, y: H * 0.23 + Math.cos(angle) * r * 0.13 + h / 2, h, turn: 0, swing: Math.sin(angle) * 58, depth: near };
      }
      if (n === 2) {
        const [x, y, turn] = (across ? wide : tall)[i % 8];
        return { x: x * W, y: y * H, h: across ? H * 0.52 : H * 0.33, turn, swing: 0, depth: 1 };
      }
      const t = products.length > 1 ? (i / (products.length - 1)) * 2 - 1 : 0, a = t * 0.95;
      return { x: W / 2 + Math.sin(a) * W * (across ? 0.42 : 0.44), y: H * (across ? 0.32 : 0.42) + (1 - Math.cos(a)) * H * 0.24, h: across ? H * 0.36 : H * 0.27, turn: t * 26, swing: 0, depth: 1 };
    };

    const draw = () => {
      const from = Math.min(Math.floor(shown), LAST - 1), k = shown - from;
      section.classList.toggle('moving', shown > 0);
      section.style.setProperty('--gone', String(clamp(shown * 3, 0, 1)));
      pieces.forEach((img, i) => {
        // pieces go one after the other
        const own = clamp(k * 1.35 - (i / pieces.length) * 0.35, 0, 1), e = ease(own);
        const a = pose(from, i), b = pose(from + 1, i);
        const h = mix(a.h, b.h, e), ratio = products[i].image.width / products[i].image.height;
        const x = mix(a.x, b.x, e), y = mix(a.y, b.y, from === 1 ? bounce(own) : e), depth = mix(a.depth, b.depth, e);
        img.style.transform = `translate(${x - (img.offsetHeight * ratio) / 2}px, ${y - img.offsetHeight / 2}px) perspective(1200px) rotate(${mix(a.turn, b.turn, e)}deg) rotateY(${mix(a.swing, b.swing, e)}deg) scale(${h / img.offsetHeight})`;
        img.style.zIndex = String(Math.round(depth * 100) + (depth === 1 ? i : 0));
        img.style.filter = depth < 0.98 ? `brightness(${mix(0.72, 1, depth).toFixed(3)})` : '';
      });
      floods.forEach((f, i) => { f.style.clipPath = `circle(${ease(clamp(shown - i, 0, 1)) * 150}vmax at var(--from))`; });
      words.forEach((w, i) => {
        const near = 1 - clamp(Math.abs(shown - (i + 1)) * 1.8, 0, 1);
        w.style.opacity = String(near);
        w.style.translate = `0 ${(1 - near) * (shown < i + 1 ? 24 : -24)}%`;
      });
      // the straight rail is a flat ring; it opens as the first scene comes in and leaves with it
      const W = section.offsetWidth, H = section.offsetHeight, r = Math.min(W * 0.36, H * 0.72), open = ease(clamp(shown, 0, 1));
      const hung = home(products[0].id), railY = hung ? hung.top - section.getBoundingClientRect().top : H * 0.23;
      Object.assign(ring.style, {
        width: `${mix(W * 1.02, r * 2, open)}px`, height: `${mix(3, r * 0.26, open)}px`,
        top: `${mix(railY, H * 0.23 + 4, open)}px`, opacity: String(clamp((1.35 - shown) * 4, 0, 1)),
      });
      ticks.forEach((t, i) => t.classList.toggle('now', i === Math.round(shown)));
    };

    /** The scene on screen fades and the rail is there again. */
    const toRail = () => {
      resting = window.scrollY - top() > 2;
      section.classList.remove('moving');
      section.classList.add('fading');
      section.style.setProperty('--gone', '0');
      fade = el.animate({ opacity: [1, 0] }, { duration: 350, easing: 'ease-out' });
      fade.onfinish = () => {
        fade = null;
        shown = 0;
        section.classList.remove('fading');
        draw();
        wake();
      };
    };

    const tick = (now: number) => {
      if (fade) { frame = 0; return; }
      if (window.scrollY - top() <= 2) resting = false;
      else if (!resting && track.getBoundingClientRect().bottom <= 0) {
        // out of sight: get the rail ready for the way back up
        resting = true;
        shown = 0;
      }
      const passed = Math.min(50, now - last), goal = scene();
      last = now;
      if (goal > 0 && live.current.busy) live.current.onLeave();
      if (!still && goal < shown) { frame = 0; toRail(); return; }
      if (still) shown = goal;
      else if (!(live.current.busy && shown === 0)) shown = Math.min(goal, shown + passed / MOVE);
      const turning = !still && shown > 0.5 && shown < 1.5;
      if (turning) spin += passed * 0.00042;
      draw();
      const seen = track.getBoundingClientRect().bottom > 0;
      frame = shown !== goal || (turning && seen) ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

    /** Down: the next scene. Up: back to the rail. False when the page itself should scroll. */
    const step = (way: number) => {
      const y = window.scrollY - top(), now = scene();
      if (y > unit() * LAST + 2 || y < -2 || (way < 0 ? y <= 2 : now === LAST)) return false;
      if (way > 0) resting = false;
      window.scrollTo({ top: top() + (way > 0 ? (now + 1) * unit() : 0), behavior: 'instant' });
      wake();
      return true;
    };
    const inHero = () => { const y = window.scrollY - top(); return y >= -2 && y <= unit() * LAST + 2; };
    const closed = () => !document.querySelector('dialog[open]');

    // One turn of the wheel, or one swipe on a touchpad with all its after-roll, is one scene.
    let heard = 0, moved = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY || !inHero() || !closed()) return;
      const now = performance.now(), rolling = now - heard < 160 && now - moved < 1500;
      heard = now;
      if (rolling || now - moved < (still ? 300 : MOVE * 0.8)) return e.preventDefault();
      if (step(Math.sign(e.deltaY))) { moved = now; e.preventDefault(); }
    };
    const onKey = (e: KeyboardEvent) => {
      const at = e.target instanceof Element ? e.target : document.body;
      if (e.altKey || e.ctrlKey || e.metaKey || !inHero() || !closed() || at.closest('input, select, textarea') || (e.key === ' ' && at.closest('button, a'))) return;
      const way = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey) ? 1 : e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey) ? -1 : 0;
      if (!way) return;
      if (performance.now() - moved < (still ? 100 : MOVE * 0.8)) return e.preventDefault();
      if (step(way)) { moved = performance.now(); e.preventDefault(); }
    };
    // One swipe is one scene too. Sideways drags belong to the rail.
    let finger: { x: number; y: number; ours: boolean | null } | null = null;
    const onTouchStart = (e: TouchEvent) => { finger = e.touches.length === 1 && inHero() && closed() ? { x: e.touches[0].clientX, y: e.touches[0].clientY, ours: null } : null; };
    const onTouchMove = (e: TouchEvent) => {
      if (!finger || !e.cancelable) return;
      if (finger.ours === null) {
        const dx = e.touches[0].clientX - finger.x, dy = finger.y - e.touches[0].clientY;
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dx) > Math.abs(dy)) { finger = null; return; }
        const moving = performance.now() - moved < (still ? 100 : MOVE * 0.7);
        finger.ours = moving || step(Math.sign(dy));
        if (finger.ours && !moving) moved = performance.now();
      }
      if (finger.ours) e.preventDefault();
    };

    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      cancelAnimationFrame(frame);
      if (fade) { fade.onfinish = null; fade.cancel(); section.classList.remove('fading'); }
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [products, home]);

  return (
    <div ref={layer} className="scenes" aria-hidden>
      <div className="scene-back" style={{ background: '#f3c9a8', '--from': '50% 20%' } as React.CSSProperties} />
      <div className="scene-back" style={{ background: '#a8bddb', '--from': '50% 100%' } as React.CSSProperties} />
      <div className="scene-back" style={{ background: '#ecc868', '--from': '50% 60%' } as React.CSSProperties} />
      <p className="scene-word round"><T en="The Round" bn="চক্কর" /></p>
      <p className="scene-word drop"><T en="The Drop" bn="ঝাঁপ" /></p>
      <p className="scene-word name">Sahvel</p>
      <span className="ring" />
      <div className="cast">
        {products.map((p) => <img key={p.id} src={asset(`/hero/${p.id}.webp`)} alt="" style={{ aspectRatio: `${p.image.width} / ${p.image.height}` }} draggable={false} />)}
      </div>
      <div className="ticks"><i /><i /><i /><i /></div>
    </div>
  );
}
