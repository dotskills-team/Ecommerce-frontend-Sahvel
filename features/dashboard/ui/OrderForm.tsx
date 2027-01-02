'use client';

import { useEffect, useState } from 'react';
import { api, newKey, query, useApi, useSlow, type ApiError } from '../api';
import type { Customer, List, Order, Page, PointsNow, Words } from '../types';
import { errorText, source } from '../words';
import { Button, Dialog, Field, Form, Select, Thumb, Total, useAction, useWords } from './kit';
import { PointsLine } from './Points';
import { ProductPicker } from './ProductPicker';
import { useMe } from './Shell';

type Line = { productId: string; size: string; qty: number; name: string; photo?: string; unit: number };
type Quote = { subtotal: number; discount: number; deliveryCharge: number | null; total: number };

/** An order from Facebook, WhatsApp or the phone; with `order` it changes one that has not left yet. */
export function OrderForm({ order: o, onClose, onDone }: { order?: Order; onClose: () => void; onDone: (no: string) => void }) {
  const { lang, t, w, cash, num } = useWords();
  const { can } = useMe();
  const { busy, error, run } = useAction();
  const [key] = useState(newKey);
  const [lines, setLines] = useState<Line[]>(o?.lines.map((l) => ({ productId: l.product, size: l.size, qty: l.qty, name: lang === 'bn' ? l.nameBn : l.name, photo: l.photo, unit: l.unit })) ?? []);
  const [who, setWho] = useState({ phone: o?.contact?.phone ?? '', name: o?.contact?.name ?? '', address: o?.contact?.address ?? '', email: o?.contact?.email ?? '' });
  const [area, setArea] = useState(o?.contact?.area ?? '');
  const [discount, setDiscount] = useState(String(o?.discount ?? 0));
  const [coupon, setCoupon] = useState('');
  const { data: areas } = useApi<List<{ id: string; name: Words; charge: number }>>('/admin/orders/areas');

  // the phone of somebody who bought before fills in the rest
  const phone = useSlow(who.phone.replace(/\D/g, ''), 400);
  const { data: known } = useApi<Page<Customer>>(!o && can('customer.view') && phone.length >= 11 ? `/admin/customers${query({ q: phone.slice(-11), limit: 1 })}` : null);
  const old = known?.items[0];
  useEffect(() => { if (old) setWho((x) => ({ ...x, name: x.name || old.name, address: x.address || old.address })); }, [old]);

  const { data: has } = useApi<PointsNow>(!o && /^(88)?01\d{9}$/.test(phone) ? `/admin/orders/points${query({ phone })}` : null);
  const [points, setPoints] = useState('');
  const worth = has?.on ? Math.max(0, has.balance) * has.value : 0;
  const used = worth > 0 ? Number(points) || 0 : 0;

  const cart = lines.map(({ productId, size, qty }) => ({ productId, size, qty }));
  const ask = useSlow(JSON.stringify({ lines: cart, discount: Number(discount) || 0, ...(area && { area }), ...(coupon.trim() && { coupon: coupon.trim() }) }), 350);
  const [price, setPrice] = useState<{ quote?: Quote; problem?: ApiError }>({});
  useEffect(() => {
    if (o || !JSON.parse(ask).lines.length) return setPrice({});
    let late = false;
    api<Quote>('POST', '/admin/orders/quote', JSON.parse(ask)).then((quote) => { if (!late) setPrice({ quote }); }, (problem) => { if (!late) setPrice({ problem }); });
    return () => { late = true; };
  }, [ask, o]);

  const setQty = (i: number, qty: number) => setLines(lines.flatMap((l, k) => (k !== i ? [l] : qty > 0 ? [{ ...l, qty: Math.min(qty, 100) }] : [])));
  const goods = lines.reduce((s, l) => s + l.unit * l.qty, 0);
  const q = price.quote;
  return (
    <Dialog title={o ? t(`Change ${o.no}`, `${o.no} সংশোধন`) : t('New online order', 'নতুন অনলাইন অর্ডার')} onClose={onClose} wide>
      <ProductPicker forSale onPick={(p, size) => {
        const at = lines.findIndex((l) => l.productId === p._id && l.size === size);
        if (at >= 0) setQty(at, lines[at].qty + 1);
        else setLines([...lines, { productId: p._id, size, qty: 1, name: lang === 'bn' ? p.bn.name : p.name, photo: p.photos[0], unit: p.salePrice ?? p.price }]);
      }} />
      <Form save={o ? t('Save the change', 'সংশোধন সেভ করুন') : t('Save the order', 'অর্ডার সেভ করুন')} busy={busy || !lines.length} error={error} onSave={(v) => run(async () => {
        const body = { lines: cart, area, ...who, note: v.text('note'), discount: v.num('discount') };
        const saved = o
          ? await api<Order>('PATCH', `/admin/orders/${o.no}`, { ...body, ...(area === o.contact?.area && { area: undefined }) })
          : await api<Order>('POST', '/admin/orders', { clientKey: key, source: v.text('source'), ...(coupon.trim() && { coupon: coupon.trim() }), ...(used > 0 && { points: used }), ...body });
        onDone(saved.no);
      })}>
        {lines.length ? lines.map((l, i) => (
          <div className="with-photo" key={l.productId + l.size}>
            <Thumb src={l.photo} /><span style={{ flex: 1 }}><strong>{l.name}</strong><small>{t('Size', 'সাইজ')} {l.size}, {cash(l.unit)}</small></span>
            <span className="row" style={{ alignItems: 'center' }}><Button onClick={() => setQty(i, l.qty - 1)} aria-label={t(`One less ${l.name}`, `${l.name} একটি কমান`)}>−</Button><b>{num(l.qty)}</b><Button onClick={() => setQty(i, l.qty + 1)} aria-label={t(`One more ${l.name}`, `${l.name} একটি বাড়ান`)}>+</Button></span>
            <b>{cash(l.unit * l.qty)}</b>
          </div>
        )) : <p className="empty-note">{t('Choose the pieces above.', 'উপর থেকে কাপড় বেছে নিন।')}</p>}
        <div className="pair">
          <Field label={t('Mobile number', 'মোবাইল নম্বর')} type="tel" required value={who.phone} onChange={(e) => setWho({ ...who, phone: e.target.value })} hint={old?.blocked ? t('This customer is blocked.', 'এই কাস্টমার ব্লক করা।') : undefined} />
          <Field label={t('Name', 'নাম')} required maxLength={80} value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} />
        </div>
        <Field label={t('E-mail (optional)', 'ইমেইল (না দিলেও চলবে)')} type="email" maxLength={120} value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} />
        <Field label={t('Full address', 'পুরো ঠিকানা')} required maxLength={300} value={who.address} onChange={(e) => setWho({ ...who, address: e.target.value })} />
        <div className="pair">
          <Select label={t('Delivery area', 'ডেলিভারির এলাকা')} required value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">{t('Choose…', 'বেছে নিন…')}</option>
            {o?.contact?.area && areas && !areas.items.some((a) => a.id === area) && <option value={o.contact.area}>{o.contact.areaName}</option>}
            {areas?.items.map((a) => <option key={a.id} value={a.id}>{w(a.name)}, {cash(a.charge)}</option>)}
          </Select>
          {!o && <Select label={t('Where did it come from', 'কোথা থেকে এসেছে')} name="source">{Object.keys(source).map((s) => <option key={s} value={s}>{w(source[s])}</option>)}</Select>}
          <Field label={t('Discount (taka)', 'ছাড় (টাকা)')} name="discount" type="number" min={0} value={discount} onChange={(e) => setDiscount(e.target.value)} />
          {!o && <Field label={t('Coupon', 'কুপন')} value={coupon} onChange={(e) => setCoupon(e.target.value)} autoCapitalize="characters" />}
        </div>
        {has && <PointsLine points={has} />}
        {worth > 0 && <Field label={t('Pay with points (taka)', 'পয়েন্ট দিয়ে কত টাকা দেবে')} type="number" min={0} max={Math.min(worth, q ? q.subtotal - q.discount : worth)} value={points} onChange={(e) => setPoints(e.target.value)} placeholder="0" hint={t('First make sure this is really the owner of the number.', 'আগে নিশ্চিত হোন, ইনিই এই নম্বরের মালিক।')} />}
        <Field label={t('Note', 'নোট')} name="note" maxLength={500} defaultValue={o?.note} />
        {areas && !areas.items.length && <p className="error">{t('First add a delivery area in Settings.', 'আগে সেটিংসে ডেলিভারির এলাকা দিন।')}</p>}
        {price.problem && <p className="error" role="alert">{errorText(price.problem, lang)}</p>}
        {o ? <><Total rows={[[t('Pieces', 'কাপড়ের দাম'), cash(goods), true]]} /><p className="muted">{t('Delivery, coupon and total are worked out again when you save. Pieces that were already in the order keep their price.', 'সেভ করলে ডেলিভারি, কুপন ও মোট নতুন করে হিসাব হবে। আগে থেকে থাকা কাপড়ের দাম একই থাকবে।')}</p></>
          : q && <Total rows={[[t('Pieces', 'কাপড়ের দাম'), cash(q.subtotal)], ...(q.discount > 0 ? [[t('Discount', 'ছাড়'), `−${cash(q.discount)}`] as [string, string]] : []), ...(q.deliveryCharge !== null ? [[t('Delivery', 'ডেলিভারি'), cash(q.deliveryCharge)] as [string, string]] : []), [t('Total', 'মোট'), cash(q.total), true], ...(used > 0 ? [[t('Points', 'পয়েন্ট'), `−${cash(used)}`] as [string, string], [t('To collect', 'তুলতে হবে'), cash(q.total - used), true] as [string, string, boolean]] : [])]} />}
      </Form>
    </Dialog>
  );
}
