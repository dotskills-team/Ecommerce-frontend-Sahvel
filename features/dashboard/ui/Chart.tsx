'use client';

import type { SalesReport } from '../types';
import { useWords } from './kit';

/** Colours checked for colour-blind readers; the same two everywhere: shop red, website blue. */
const POS = 'var(--red)', WEB = 'var(--blue)';
const step = (max: number) => { const p = 10 ** Math.floor(Math.log10(max)); return [1, 2, 4, 5, 10].map((m) => (m * p) / 4).find((s) => s * 4 >= max)! ; };

/** Net sales per day, shop and website on top of each other. Every day is shown, also those without a sale. */
export function SalesChart({ days, from, to }: { days: SalesReport['days']; from: string; to: string }) {
  const { lang, t, cash, num } = useWords();
  const by = new Map(days.map((d) => [d.day, d]));
  const all: { day: string; pos: number; web: number }[] = [];
  for (let d = new Date(`${from}T00:00Z`); d <= new Date(`${to}T00:00Z`); d.setUTCDate(d.getUTCDate() + 1)) {
    const day = d.toISOString().slice(0, 10), row = by.get(day);
    all.push({ day, pos: Math.max(0, row?.pos.net ?? 0), web: Math.max(0, row?.web.net ?? 0) });
  }
  const max = Math.max(...all.map((d) => d.pos + d.web));
  if (max <= 0) return <p className="muted">{t('No sales in these days.', 'এই কয়দিনে কোনো বিক্রি নেই।')}</p>;
  const s = Math.max(1, step(max)), top = s * 4;
  const label = (day: string) => new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00Z`));
  const every = Math.ceil(all.length / 7);
  return (
    <div>
      <div className="legend"><span><i style={{ background: POS }} />{t('Shop', 'দোকান')}</span><span><i style={{ background: WEB }} />{t('Website', 'ওয়েবসাইট')}</span></div>
      <div className="plot">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className="axis" style={{ bottom: `calc(${i * 25}% - .5em)`, transform: 'none' }}>{num(s * i)}</span>)}
        {all.map((d, i) => (
          <button type="button" className="day-bar" key={d.day} aria-label={`${label(d.day)}: ${t('shop', 'দোকান')} ${cash(d.pos)}, ${t('website', 'ওয়েবসাইট')} ${cash(d.web)}`}>
            {d.web > 0 && <i style={{ height: `${(d.web / top) * 100}%`, background: WEB }} />}
            {d.pos > 0 && <i style={{ height: `${(d.pos / top) * 100}%`, background: POS }} />}
            {i % every === 0 && <span className={`when${(i / every) % 2 ? ' skip' : ''}`}>{label(d.day)}</span>}
            <span className="tip" style={i > all.length / 2 ? { right: 0, left: 'auto' } : { left: 0, right: 'auto' }}><b>{label(d.day)}</b><br />{t('Shop', 'দোকান')} {cash(d.pos)}<br />{t('Website', 'ওয়েবসাইট')} {cash(d.web)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
