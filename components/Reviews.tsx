'use client';

import { useState } from 'react';
import { count } from '@/lib/money';
import type { Review } from '@/lib/catalog';
import { orderError, sendOrder } from '@/lib/orders';
import { useLang } from './Lang';

const five = [1, 2, 3, 4, 5];
export function Stars({ value }: { value: number }) {
  const { t } = useLang();
  return <span className="stars" role="img" aria-label={t(`${value} of 5 stars`, `৫-এ ${count(value, 'bn')}`)}>{five.map((n) => (n <= Math.round(value) ? '★' : <i key={n}>★</i>))}</span>;
}

/** What buyers wrote about a piece; only people who received it can write, and the shop approves it. */
export function Reviews({ list, rating }: { list: Review[]; rating?: { average: number; count: number } }) {
  const { lang, t } = useLang();
  if (!list.length) return null;
  const day = (d: string) => new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }).format(new Date(d));
  return (
    <section className="block">
      <div className="block-head"><h2>{t('What buyers say', 'ক্রেতারা যা বলেছেন')}</h2>{rating && rating.count > 0 && <p><Stars value={rating.average} /> {t(`${rating.average} from ${rating.count}`, `${count(rating.average, 'bn')}, ${count(rating.count, 'bn')}টি রিভিউ`)}</p>}</div>
      <ul className="reviews">{list.map((r) => <li key={r._id}><Stars value={r.rating} />{r.text && <p>{r.text}</p>}<small>{r.name}, {day(r.createdAt)}</small></li>)}</ul>
    </section>
  );
}

/** Shown under a delivered order, once for each piece. */
export function WriteReview({ no, phone, product, name }: { no: string; phone: string; product: string; name: string }) {
  const { lang, t } = useLang();
  const [stars, setStars] = useState(0);
  const [state, setState] = useState<'' | 'busy' | 'done'>('');
  const [problem, setProblem] = useState('');
  if (state === 'done') return <p className="rate" role="status">{t(`Thank you. Your review of ${name} shows after the shop has read it.`, `ধন্যবাদ। দোকান দেখার পর ${name}-এর রিভিউ ওয়েবসাইটে দেখা যাবে।`)}</p>;
  return (
    <form className="rate" onSubmit={async (e) => {
      e.preventDefault();
      const text = String(new FormData(e.currentTarget).get('text') ?? '').trim();
      if (!stars) return setProblem(t('Choose how many stars.', 'কয় তারা দেবেন বেছে নিন।'));
      setState('busy'); setProblem('');
      try { await sendOrder('review', { order: no, phone, productId: product, rating: stars, ...(text && { text }) }); setState('done'); } catch (err) { setProblem(orderError(err, lang)); setState(''); }
    }}>
      <strong>{t(`How was ${name}?`, `${name} কেমন লাগল?`)}</strong>
      <fieldset className="rate-stars" aria-label={t('Stars', 'তারা')}>{five.map((n) => <label key={n} className={n <= stars ? 'on' : ''}><input type="radio" name={`stars-${product}`} value={n} checked={stars === n} onChange={() => setStars(n)} aria-label={t(`${n} stars`, `${count(n, 'bn')} তারা`)} />★</label>)}</fieldset>
      <textarea name="text" maxLength={1000} aria-label={t('Your words (optional)', 'আপনার কথা (না লিখলেও চলবে)')} placeholder={t('Your words (optional)', 'আপনার কথা (না লিখলেও চলবে)')} />
      {problem && <p className="problem" role="alert">{problem}</p>}
      <button className="solid wide" disabled={state === 'busy'}>{t('Send the review', 'রিভিউ পাঠান')}</button>
    </form>
  );
}
