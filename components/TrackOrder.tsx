'use client';

import { useEffect, useState } from 'react';
import { photo } from '@/lib/asset';
import { count } from '@/lib/money';
import { orderError, sendOrder, type PlacedOrder } from '@/lib/orders';
import { useLang } from './Lang';
import { PointsNow } from './PointsInfo';
import { WriteReview } from './Reviews';

const steps = [
  { id: 'new', en: 'We have your order', bn: 'অর্ডার পেয়েছি' }, { id: 'confirmed', en: 'Confirmed', bn: 'নিশ্চিত হয়েছে' },
  { id: 'shipped', en: 'On its way', bn: 'পাঠানো হয়েছে' }, { id: 'delivered', en: 'Delivered', bn: 'পৌঁছে গেছে' },
];

export function OrderStatus({ order: o }: { order: PlacedOrder }) {
  const { lang, t, cash } = useLang();
  const status = o.status === 'packed' ? 'confirmed' : o.status, at = steps.findIndex((s) => s.id === status);
  return (
    <div className="order-status">
      <p>{t('Order number', 'অর্ডার নম্বর')} <strong>{o.no}</strong></p>
      {at < 0 ? <p className="problem">{t('This order was cancelled.', 'এই অর্ডারটা বাতিল হয়েছে।')}</p> : <ol>{steps.map((s, i) => <li key={s.id} className={i <= at ? 'done' : ''} aria-current={i === at ? 'step' : undefined}>{s[lang]}</li>)}</ol>}
      {o.courier?.name && <p>{t('Courier', 'কুরিয়ার')}: {o.courier.name} {o.courier.tracking}</p>}
      <ul className="lines">{o.lines.map((l) => <li key={l.product + l.size}>{l.photo && <img src={photo(l.photo)} alt="" />}<div><strong>{lang === 'bn' ? l.nameBn : l.name}</strong><span>{t('Size', 'সাইজ')} {l.size} × {count(l.qty, lang)}</span></div><b>{cash(l.unit * l.qty)}</b></li>)}</ul>
      <p className="total"><span>{t('Total with delivery', 'ডেলিভারিসহ মোট')}</span><b>{cash(o.total)}</b></p>
      {o.pay !== undefined && o.pay < o.total && <p className="total"><span>{t('Paid with points', 'পয়েন্ট দিয়ে দেওয়া')}</span><b>−{cash(o.total - o.pay)}</b></p>}
      {o.pay !== undefined && o.pay < o.total && <p className="total"><span>{t('To pay on delivery', 'কাপড় পেয়ে দেবেন')}</span><b>{cash(o.pay)}</b></p>}
      {o.points && <PointsNow points={o.points} />}
    </div>
  );
}

export function TrackOrder() {
  const { lang, t } = useLang();
  const [no, setNo] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<PlacedOrder>();
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    try { const last = JSON.parse(localStorage.getItem('sahvel-last-order') ?? 'null'); if (last) { setNo(last.no); setPhone(last.phone); } } catch { /* nothing saved */ }
  }, []);
  return (
    <div className="track">
      <form className="checkout-fields" onSubmit={async (e) => {
        e.preventDefault(); setBusy(true); setProblem(''); setOrder(undefined);
        try { setOrder(await sendOrder<PlacedOrder>('track', { no, phone })); } catch (err) { setProblem((err as { code?: string }).code === 'VALIDATION' ? t('Check the order number and the phone number.', 'অর্ডার নম্বর আর ফোন নম্বর আবার দেখুন।') : orderError(err, lang)); } finally { setBusy(false); }
      }}>
        <label>{t('Order number', 'অর্ডার নম্বর')}<input value={no} onChange={(e) => setNo(e.target.value)} required placeholder="W-1001" /></label>
        <label>{t('Mobile number of the order', 'যে মোবাইল নম্বরে অর্ডার করেছেন')}<input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required /></label>
        {problem && <p className="problem" role="alert">{problem}</p>}
        <button className="solid wide" disabled={busy}>{t('See my order', 'অর্ডার দেখুন')}</button>
      </form>
      {order && <div><OrderStatus order={order} />{order.status === 'delivered' && [...new Map(order.lines.map((l) => [l.product, l])).values()].map((l) => <WriteReview key={order.no + l.product} no={order.no} phone={phone} product={l.product} name={lang === 'bn' ? l.nameBn : l.name} />)}</div>}
    </div>
  );
}
