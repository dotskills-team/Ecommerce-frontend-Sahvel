'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { photo } from '@/lib/asset';
import { count } from '@/lib/money';
import { orderError, sendOrder, type PlacedOrder, type Quote } from '@/lib/orders';
import type { ShopInfo } from '@/lib/shop';
import { useCart } from './CartProvider';
import { useLang } from './Lang';
import { PointsForOrder } from './PointsInfo';
import { OrderStatus } from './TrackOrder';

export function Checkout({ delivery, phone, points, askEmail }: { delivery: ShopInfo['delivery']; phone: string; points?: ShopInfo['points']; askEmail?: boolean }) {
  const { lang, t, of, cash } = useLang();
  const { lines, ready, clear } = useCart();
  const [area, setArea] = useState(delivery.areas.length === 1 ? delivery.areas[0].id : '');
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState('');
  const [quote, setQuote] = useState<Quote>();
  const [problem, setProblem] = useState('');
  const [couponProblem, setCouponProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<PlacedOrder>();
  // the same key is used until the order succeeds: pressing twice, or again after a lost connection, gives one order
  const key = useRef('');
  const cart = JSON.stringify(lines.map((l) => ({ productId: l.productId, size: l.size, qty: l.qty })));

  useEffect(() => {
    if (!delivery.areas.length || cart === '[]') return;
    let old = false;
    sendOrder<Quote>('quote', { lines: JSON.parse(cart), ...(coupon && { coupon }), ...(area && { area }) })
      .then((q) => { if (!old) { setQuote(q); setProblem(''); } })
      .catch((e) => { if (old) return; if (['COUPON', 'COUPON_MIN'].includes(e.code)) { setCouponProblem(orderError(e, lang)); setCoupon(''); } else { setProblem(orderError(e, lang)); setQuote(undefined); } });
    return () => { old = true; };
  }, [cart, coupon, area, delivery.areas.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (placed) {
    return (
      <div className="checkout-done">
        <h2>{t('Thank you, we have your order', 'ধন্যবাদ, আপনার অর্ডার পেয়েছি')}</h2>
        <p>{t('We will call you to confirm it. Pay when you receive the clothes.', 'নিশ্চিত করতে আমরা আপনাকে ফোন করব। কাপড় হাতে পেয়ে টাকা দেবেন।')}</p>
        <OrderStatus order={placed} />
        <p className="pay-note">{t('See where your order is at any time under "My order" at the top of the website.', 'অর্ডার কোথায় আছে, যেকোনো সময় ওয়েবসাইটের উপরের "আমার অর্ডার" থেকে দেখতে পারবেন।')}</p>
      </div>
    );
  }
  if (!delivery.areas.length) {
    return <div className="nothing"><p>{t('Online ordering is not open yet. You can buy these in our shop.', 'অনলাইন অর্ডার এখনো চালু হয়নি। এগুলো আমাদের দোকানে এসে কিনতে পারবেন।')}{phone && <> <a href={`tel:${phone}`}>{phone}</a></>}</p><a className="solid wide link-button" href="#shop">{t('Where is the shop?', 'দোকান কোথায়?')}</a></div>;
  }
  if (!ready) return null;
  if (!lines.length) return <div className="nothing"><p>{t('Your bag is empty.', 'আপনার ব্যাগ খালি।')}</p><Link className="solid wide link-button" href="/shop">{t('See all clothes', 'সব কাপড় দেখুন')}</Link></div>;

  const gone = quote?.lines.filter((l) => !l.enough) ?? [];
  const applyCoupon = () => { setCouponProblem(''); setCoupon(code.trim().toUpperCase()); };
  const place = async (form: FormData) => {
    setBusy(true);
    setProblem('');
    key.current ||= crypto.randomUUID();
    try {
      const text = (n: string) => String(form.get(n) ?? '').trim();
      const order = await sendOrder<PlacedOrder>('', { clientKey: key.current, lines: JSON.parse(cart), area, ...(coupon && { coupon }), name: text('name'), phone: text('phone'), ...(text('email') && { email: text('email') }), address: text('address'), note: text('note') });
      try { localStorage.setItem('sahvel-last-order', JSON.stringify({ no: order.no, phone: text('phone') })); } catch { /* private mode */ }
      setPlaced(order);
      clear();
      window.scrollTo({ top: 0 });
    } catch (e) {
      setProblem(orderError(e, lang));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="checkout" onSubmit={(e) => { e.preventDefault(); void place(new FormData(e.currentTarget)); }}>
      <div className="checkout-fields">
        <label>{t('Your name', 'আপনার নাম')}<input name="name" autoComplete="name" required maxLength={80} /></label>
        <label>{t('Mobile number', 'মোবাইল নম্বর')}<input name="phone" type="tel" autoComplete="tel" required placeholder="01XXXXXXXXX" maxLength={20} /></label>
        {askEmail && <label>{t('E-mail, for news about your order (optional)', 'ইমেইল, অর্ডারের খবর পেতে (না দিলেও চলবে)')}<input name="email" type="email" autoComplete="email" maxLength={120} /></label>}
        <label>{t('Delivery area', 'ডেলিভারির এলাকা')}
          <select value={area} required onChange={(e) => setArea(e.target.value)}><option value="">{t('Choose', 'বেছে নিন')}</option>{delivery.areas.map((a) => <option key={a.id} value={a.id}>{a.name[lang]}, {a.charge ? cash(a.charge) : t('free', 'ফ্রি')}</option>)}</select></label>
        <label>{t('Full address', 'পুরো ঠিকানা')}<textarea name="address" autoComplete="street-address" required rows={3} maxLength={300} placeholder={t('House, road, village or area, upazila', 'বাড়ি, রাস্তা, গ্রাম বা মহল্লা, উপজেলা')} /></label>
        <label>{t('Note (optional)', 'কিছু বলার থাকলে (না লিখলেও চলবে)')}<input name="note" maxLength={500} /></label>
      </div>
      <div className="checkout-sum">
        <h2>{t('Your order', 'আপনার অর্ডার')}</h2>
        <ul className="lines">
          {lines.map((l) => {
            const short = gone.some((g) => g.product === l.productId && g.size === l.size);
            return <li key={l.productId + l.size}><img src={photo(l.product.photos[0])} alt="" /><div><strong>{of(l.product).name}</strong><span>{t('Size', 'সাইজ')} {l.size} × {count(l.qty, lang)}</span>{short && <span className="sold-out" style={{ margin: 0 }}>{t('Not enough in stock', 'এতগুলো স্টকে নেই')}</span>}</div><b>{cash(l.product.price * l.qty)}</b></li>;
          })}
        </ul>
        <div className="coupon"><input value={code} onChange={(e) => setCode(e.target.value)} aria-label={t('Coupon code', 'কুপন কোড')} placeholder={t('Coupon code', 'কুপন কোড')} maxLength={20} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } }} /><button type="button" className="line wide" disabled={!code.trim()} onClick={applyCoupon}>{t('Apply', 'ব্যবহার করুন')}</button></div>
        {couponProblem && <p className="problem" role="alert">{couponProblem}</p>}
        {quote && (
          <dl>
            <div><dt>{t('Clothes', 'কাপড়')}</dt><dd>{cash(quote.subtotal)}</dd></div>
            {quote.discount > 0 && <div><dt>{t('Coupon', 'কুপন')} {coupon}</dt><dd>−{cash(quote.discount)}</dd></div>}
            <div><dt>{t('Delivery', 'ডেলিভারি')}</dt><dd>{quote.deliveryCharge === null ? t('choose an area', 'এলাকা বাছুন') : quote.deliveryCharge ? cash(quote.deliveryCharge) : t('Free', 'ফ্রি')}</dd></div>
            <div className="sum"><dt>{t('Total', 'মোট')}</dt><dd>{cash(quote.total)}</dd></div>
          </dl>
        )}
        {quote && points && <PointsForOrder points={points} goods={quote.subtotal - quote.discount} />}
        {problem && <p className="problem" role="alert">{problem}</p>}
        <button className="solid wide" disabled={busy || !quote || gone.length > 0}>{busy ? t('Sending…', 'পাঠানো হচ্ছে…') : t('Place the order', 'অর্ডার করুন')}</button>
        <p className="pay-note">{t('Cash on delivery: you pay when the clothes arrive.', 'ক্যাশ অন ডেলিভারি: কাপড় হাতে পেয়ে টাকা দেবেন।')}</p>
      </div>
    </form>
  );
}
