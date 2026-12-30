'use client';

import { useCallback, useEffect, useRef } from 'react';
import { asset } from '@/lib/asset';
import { ui } from '@/lib/i18n';
import { useLang } from './LangProvider';

export const FRAMES = 36;
const W = 448, H = 800;
const src = (id: string, i: number) => asset(`/looks/${id}/${String(i).padStart(2, '0')}.webp`);

type Props = { id: string; alt: string; active: boolean; near: boolean };

/** A model on a turntable: 36 photos, one every 10°, mid-stride. Drag to turn. */
export function Walker({ id, alt, active, near }: Props) {
  const { t } = useLang();
  const canvas = useRef<HTMLCanvasElement>(null);
  const frames = useRef<HTMLImageElement[]>([]);
  const pos = useRef(0);
  const anim = useRef(0);

  const draw = useCallback(() => {
    const i = ((Math.round(pos.current) % FRAMES) + FRAMES) % FRAMES;
    const img = frames.current[i];
    const ctx = canvas.current?.getContext('2d');
    if (!ctx || !img?.complete || !img.naturalWidth) return;
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H);
  }, []);

  const glide = useCallback((to: number, ms: number) => {
    cancelAnimationFrame(anim.current);
    const from = pos.current, t0 = performance.now();
    const step = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      pos.current = from + (to - from) * (1 - (1 - k) ** 3);
      draw();
      if (k < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  }, [draw]);

  // The first photo is a plain <img>; the other 35 load only once the section is close.
  useEffect(() => {
    if (!near || !active || frames.current.length) return;
    let live = true;
    frames.current = Array.from({ length: FRAMES }, (_, i) => {
      const img = new Image();
      img.src = src(id, i);
      return img;
    });
    Promise.allSettled(frames.current.map((f) => f.decode())).then(() => {
      if (!live) return;
      draw();
      canvas.current?.classList.add('ready');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) glide(FRAMES, 2600);
    });
    return () => { live = false; if (!canvas.current?.classList.contains('ready')) frames.current = []; };
  }, [near, active, id, draw, glide]);

  // Face front again when another look takes the centre.
  useEffect(() => {
    if (!active && frames.current.length) glide(Math.round(pos.current / FRAMES) * FRAMES, 700);
  }, [active, glide]);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  const drag = useRef<{ x: number; pos: number; v: number } | null>(null);
  return (
    <div
      className="walker"
      role={active ? 'slider' : undefined}
      tabIndex={active ? 0 : undefined}
      aria-label={active ? `${alt}. ${t(ui.turnKeys)}` : undefined}
      aria-valuemin={active ? 0 : undefined}
      aria-valuemax={active ? 350 : undefined}
      aria-valuenow={active ? 0 : undefined}
      onKeyDown={(e) => {
        const d = e.key === 'ArrowRight' ? 3 : e.key === 'ArrowLeft' ? -3 : 0;
        if (!active || !d) return;
        e.preventDefault();
        glide(Math.round(pos.current) + d, 260);
        const deg = ((((Math.round(pos.current) + d) % FRAMES) + FRAMES) % FRAMES) * 10;
        e.currentTarget.setAttribute('aria-valuenow', String(deg));
      }}
      onPointerDown={(e) => {
        if (!active) return;
        cancelAnimationFrame(anim.current);
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, pos: pos.current, v: 0 };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const next = d.pos + (e.clientX - d.x) / 12;
        d.v = next - pos.current;
        pos.current = next;
        draw();
      }}
      onPointerUp={() => { if (drag.current) glide(pos.current + drag.current.v * 6, 600); drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}
    >
      <img src={src(id, 0)} alt={alt} width={W} height={H} loading="lazy" draggable={false} />
      <canvas ref={canvas} width={W} height={H} aria-hidden />
    </div>
  );
}
