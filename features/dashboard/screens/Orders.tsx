'use client';

import { useState } from 'react';
import { api, query, useApi, useSlow } from '../api';
import type { Order, OrderStatus, Page } from '../types';
import { channel, method, moneyMethods, source, status } from '../words';
import { anyDay, Badge, Button, Dates, Dialog, Field, inOrder, Form, Head, Pager, Select, Table, Tabs, Thumb, Total, useAction, useWords } from '../ui/kit';
import { ParcelStatus, SendParcel } from '../ui/Courier';
import { useMe } from '../ui/Shell';
import { CustomerPoints } from '../ui/Points';
import { TellOrder } from '../ui/TellOrder';
import { OrderForm } from '../ui/OrderForm';
import { PaidBy } from '../ui/PaidBy';
import { Receipt } from '../ui/Receipt';
import { ReturnDialog } from '../ui/ReturnDialog';

const tone = (s: OrderStatus) => (s === 'new' ? 'red' : ['confirmed', 'packed', 'shipped'].includes(s) ? 'dark' : ['cancelled', 'refused'].includes(s) ? 'line' : '') as '' | 'red' | 'dark' | 'line';
type View = 'new' | 'confirmed' | 'packed' | 'shipped' | 'unsettled' | 'web' | 'pos';

export function Orders() {
  const { t, w, cash, time } = useWords();
  const [view, setView] = useState<View>('new');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string>();
  const [days, setDays] = useState(anyDay);
  const [writing, setWriting] = useState(false);
  const slow = useSlow(q);
  const filter = view === 'web' || view === 'pos' ? { channel: view } : view === 'unsettled' ? { unsettled: true } : { channel: 'web', status: view };
  const { data, loading, reload } = useApi<Page<Order>>(`/admin/orders${query({ ...filter, ...inOrder(days), q: slow, page })}`);
  return (
    <>
      <Head title={t('Orders', 'অর্ডার')}><Button kind="main" onClick={() => setWriting(true)}>{t('Write down an order', 'অর্ডার লিখুন')}</Button></Head>
      <Tabs<View> value={view} onChange={(v) => { setView(v); setPage(1); }} items={[['new', w(status.new)], ['confirmed', w(status.confirmed)], ['packed', w(status.packed)], ['shipped', w(status.shipped)], ['unsettled', t('Money to collect', 'টাকা আসেনি')], ['web', t('All website', 'ওয়েবসাইটের সব')], ['pos', t('Shop sales', 'দোকানের বিক্রি')]]} />
      <div className="filters-row"><Field className="grow" label={t('Order number or phone', 'অর্ডার নম্বর বা ফোন')} type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /><Dates value={days} onChange={(d) => { setDays(d); setPage(1); }} /></div>
      <Table rows={data?.items} loading={loading} id={(o) => o._id} onOpen={(o) => setOpen(o.no)} empty={t('No orders here.', 'এখানে কোনো অর্ডার নেই।')} columns={[
        { name: t('Order', 'অর্ডার'), main: true, cell: (o) => <span>{o.no}{o.source && <small>{w(source[o.source])}, {o.staffName}</small>}</span> },
        { name: t('Time', 'সময়'), cell: (o) => time(o.createdAt) },
        { name: t('Customer', 'কাস্টমার'), cell: (o) => <span>{o.contact?.name || '—'}<small>{o.contact?.phone}</small></span> },
        { name: t('State', 'অবস্থা'), cell: (o) => <Badge tone={tone(o.status)}>{w(status[o.status])}</Badge> },
        { name: t('Paid by', 'কীভাবে দিয়েছে'), cell: (o) => <PaidBy order={o} /> },
        { name: t('Total', 'মোট'), right: true, cell: (o) => cash(o.total) },
      ]} />
      <Pager data={data} onPage={setPage} />
      {writing && <OrderForm onClose={() => setWriting(false)} onDone={(no) => { setWriting(false); setView('confirmed'); setPage(1); void reload(); setOpen(no); }} />}
      {open && <OrderDialog no={open} onClose={() => setOpen(undefined)} onChange={reload} />}
    </>
  );
}

const next: Partial<Record<OrderStatus, { to: OrderStatus; en: string; bn: string }>> = {
  new: { to: 'confirmed', en: 'Confirm (after calling)', bn: 'ফোন করে নিশ্চিত করেছি' },
  confirmed: { to: 'packed', en: 'Packed', bn: 'প্যাক করা হয়েছে' },
  shipped: { to: 'delivered', en: 'Delivered', bn: 'কাস্টমার পেয়েছে' },
};

export function OrderDialog({ no, onClose, onChange }: { no: string; onClose: () => void; onChange: () => void }) {
  const { lang, t, w, cash, num, time } = useWords();
  const { data: o, reload } = useApi<Order>(`/admin/orders/${no}`);
  const { busy, error, run } = useAction();
  const { can } = useMe();
  const [mode, setMode] = useState<'' | 'print' | 'return' | 'cancel' | 'edit'>('');
  if (!o) return <Dialog title={no} onClose={onClose}><p>{t('Loading…', 'আসছে…')}</p></Dialog>;
  const step = (to: OrderStatus, extra: object = {}) => run(async () => { await api('POST', `/admin/orders/${no}/status`, { status: to, ...extra }); setMode(''); await reload(); onChange(); });
  if (mode === 'return') return <ReturnDialog order={o} onClose={() => setMode('')} onDone={() => { setMode(''); void reload(); onChange(); }} />;
  if (mode === 'edit') return <OrderForm order={o} onClose={() => setMode('')} onDone={() => { setMode(''); void reload(); onChange(); }} />;
  if (mode === 'print') return <Dialog title={no} onClose={() => setMode('')}><Receipt order={o} /></Dialog>;
  const discount = o.discount + o.couponDiscount;
  const collect = o.total - o.payments.filter((p) => p.method === 'points').reduce((s, p) => s + p.amount, 0);
  const canCancel = o.channel === 'web' && ['new', 'confirmed', 'packed', 'shipped'].includes(o.status);
  const go = next[o.status];
  return (
    <Dialog title={`${o.no}, ${w(channel[o.channel])}`} onClose={onClose} wide>
      <div className="row"><Badge tone={tone(o.status)}>{w(status[o.status])}</Badge><span className="muted">{time(o.createdAt)}</span><Button onClick={() => setMode('print')}>{t('Print invoice', 'ইনভয়েস প্রিন্ট')}</Button>
        {o.channel === 'web' && ['new', 'confirmed', 'packed'].includes(o.status) && <Button onClick={() => setMode('edit')}>{t('Change the order', 'অর্ডার সংশোধন')}</Button>}
        {o.soldAt && (o.channel === 'pos' || o.settled?.at) && o.lines.some((l) => l.returned < l.qty) && <Button onClick={() => setMode('return')}>{t('Return', 'ফেরত নিন')}</Button>}</div>
      <div className="halves">
        <div className="stack">
          {o.lines.map((l) => <div className="with-photo" key={l.product + l.size}><Thumb src={l.photo} /><span style={{ flex: 1 }}><strong>{lang === 'bn' ? l.nameBn : l.name}</strong><small>{t('Size', 'সাইজ')} {l.size} × {num(l.qty)}{l.returned > 0 && <b className="red">, {t(`${l.returned} returned`, `${num(l.returned)}টি ফেরত`)}</b>}</small></span><b>{cash(l.unit * l.qty)}</b></div>)}
          <Total rows={[
            ...(discount > 0 ? [[`${t('Discount', 'ছাড়')} ${o.coupon ?? ''}`, `−${cash(discount)}`] as [string, string]] : []),
            ...(o.deliveryCharge > 0 ? [[t('Delivery', 'ডেলিভারি'), cash(o.deliveryCharge)] as [string, string]] : []),
            [t('Total', 'মোট'), cash(o.total), true],
            ...o.payments.map((p) => [`${w(method[p.method])}${p.txn ? `, ${p.txn}` : ''}`, cash(p.amount)] as [string, string]),
            ...(collect < o.total && !o.settled?.at && o.channel === 'web' ? [[t('To collect', 'তুলতে হবে'), cash(collect), true] as [string, string, boolean]] : []),
            ...(o.pointsEarned ? [[t('Points given', 'পয়েন্ট পেয়েছে'), num(o.pointsEarned)] as [string, string]] : []),
            ...(o.due > 0 ? [[t('On credit', 'বাকি'), cash(o.due)] as [string, string]] : []),
            ...(o.refunded.amount > 0 ? [[t('Returned', 'ফেরত'), cash(o.refunded.amount)] as [string, string]] : []),
          ]} />
        </div>
        <div className="stack">
          {o.contact?.phone && <p><strong>{o.contact.name}</strong><br /><a href={`tel:${o.contact.phone}`} style={{ textDecoration: 'underline' }}>{o.contact.phone}</a>{o.contact.email && <><br />{o.contact.email}</>}{o.contact.address && <><br />{o.contact.address}<br />{o.contact.areaName}</>}</p>}
          <TellOrder order={o} />
          {o.pointsNote && o.contact?.phone && o.customer && can('customer.view') && <CustomerPoints id={o.customer} phone={o.contact.phone} name={o.contact.name} />}
          {o.note && <p><b>{t('Note', 'নোট')}:</b> {o.note}</p>}
          {o.courier?.name && <p><b>{t('Courier', 'কুরিয়ার')}:</b> {o.courier.name} {o.courier.tracking}</p>}
          <ParcelStatus order={o} onDone={reload} />
          {o.source && <p><b>{t('Came from', 'এসেছে')}:</b> {w(source[o.source])}, {t('written by', 'লিখেছে')} {o.staffName}</p>}
          {o.edited?.at && <p><b>{t('Changed', 'সংশোধন')}:</b> {time(o.edited.at)}, {o.edited.staffName}</p>}
          <ul className="muted">{o.history.map((h, i) => <li key={i}>{time(h.at)}: {w(status[h.status])}{h.staffName && `, ${h.staffName}`}{h.note && ` (${h.note})`}</li>)}</ul>
          {error && <p className="error" role="alert">{error}</p>}
          {go && <Button kind="main" disabled={busy} onClick={() => step(go.to)}>{t(go.en, go.bn)}</Button>}
          {(o.status === 'packed' || o.status === 'confirmed') && (
            <SendParcel order={o} onDone={async () => { await reload(); onChange(); }} />
          )}
          {o.channel === 'web' && o.status === 'delivered' && !o.settled?.at && (
            <Form save={t('Money received', 'টাকা পেয়েছি')} busy={busy} onSave={(v) => run(async () => { await api('POST', `/admin/orders/${no}/settle`, { method: v.text('method'), ...(v.text('txn') && { txn: v.text('txn') }), fee: v.num('fee'), received: collect - v.num('fee') }); await reload(); onChange(); })}>
              <h2>{t('Record the delivery money', 'ডেলিভারির টাকা জমা দেখান')}</h2>
              <div className="pair">
                <Select label={t('Received by', 'কীভাবে পেয়েছেন')} name="method">{moneyMethods.map((m) => <option key={m} value={m}>{w(method[m])}</option>)}</Select>
                <Field label={t('Courier kept (fee)', 'কুরিয়ার কত কেটেছে')} name="fee" type="number" min={0} max={collect} defaultValue={Math.min(collect, o.courier?.fee ?? 0)} hint={t(`The courier collected ${cash(collect)}`, `কুরিয়ার তুলেছে ${cash(collect)}`)} />
              </div>
              <Field label={t('Transaction number (optional)', 'ট্রানজেকশন নম্বর (না দিলেও চলবে)')} name="txn" maxLength={60} />
            </Form>
          )}
          {canCancel && (mode === 'cancel' ? (
            <Form save={o.status === 'shipped' ? t('It came back', 'ফেরত এসেছে') : t('Cancel the order', 'অর্ডার বাতিল করুন')} busy={busy} onSave={(v) => step(o.status === 'shipped' ? 'refused' : 'cancelled', { note: v.text('note') })}>
              <Field label={t('Why? The pieces go back into stock.', 'কেন? কাপড়গুলো স্টকে ফিরে যাবে।')} name="note" required autoFocus />
            </Form>
          ) : <Button onClick={() => setMode('cancel')}>{o.status === 'shipped' ? t('Customer did not take it', 'কাস্টমার নেয়নি') : t('Cancel order', 'অর্ডার বাতিল')}</Button>)}
        </div>
      </div>
    </Dialog>
  );
}
