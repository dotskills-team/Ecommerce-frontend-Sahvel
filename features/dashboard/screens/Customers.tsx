'use client';

import { useState } from 'react';
import { api, download, newKey, query, useApi, useSlow } from '../api';
import type { Customer, Order, Page, Payment, PointMove, PointsNow } from '../types';
import { method, moneyMethods, pointKind } from '../words';
import { PointsLine, TellPoints } from '../ui/Points';
import { PaidBy } from '../ui/PaidBy';
import { Badge, Button, Check, Dialog, Field, Form, Head, Pager, Select, Table, Tabs, Tile, useAction, useWords } from '../ui/kit';
import { useMe } from '../ui/Shell';

export function Customers() {
  const { t, cash, num } = useWords();
  const [tab, setTab] = useState<'all' | 'due' | 'blocked'>('all');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string>();
  const [adding, setAdding] = useState(false);
  const { busy, error, run } = useAction();
  const { can } = useMe();
  const filter = { q: useSlow(q), due: tab === 'due', blocked: tab === 'blocked' };
  const { data, loading, reload } = useApi<Page<Customer>>(`/admin/customers${query({ ...filter, page })}`);
  return (
    <>
      <Head title={t('Customers', 'কাস্টমার')}>{can('customer.manage') && <a className="btn" href={download(`/admin/customers/export.csv${query(filter)}`)}>{t('Excel file', 'Excel ফাইল')}</a>}<Button kind="main" onClick={() => setAdding(true)}>{t('Add a customer', 'কাস্টমার যোগ করুন')}</Button></Head>
      <Tabs value={tab} onChange={(v) => { setTab(v); setPage(1); }} items={[['all', t('All', 'সব')], ['due', t('Who owes money', 'বাকি খাতা')], ['blocked', t('Blocked', 'ব্লক করা')]]} />
      <div className="filters-row"><Field className="grow" label={t('Phone or name', 'ফোন বা নাম')} type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
      <Table rows={data?.items} loading={loading} id={(c) => c._id} onOpen={(c) => setOpen(c._id)} empty={tab === 'due' ? t('Nobody owes money.', 'কারও কাছে বাকি নেই।') : t('No customers here.', 'এখানে কেউ নেই।')} columns={[
        { name: t('Name', 'নাম'), main: true, cell: (c) => <span>{c.name || c.phone} {c.blocked && <Badge tone="red">{t('Blocked', 'ব্লক')}</Badge>}</span> },
        { name: t('Phone', 'ফোন'), cell: (c) => c.phone },
        { name: t('Purchases', 'কতবার কিনেছে'), right: true, cell: (c) => num(c.orders) },
        { name: t('Spent', 'মোট কেনা'), right: true, cell: (c) => cash(c.spent) },
        { name: t('Owes', 'বাকি'), right: true, cell: (c) => <b className={c.due ? 'red' : ''}>{cash(c.due)}</b> },
      ]} />
      <Pager data={data} onPage={setPage} />
      {adding && <Dialog title={t('New customer', 'নতুন কাস্টমার')} onClose={() => setAdding(false)}><Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/admin/customers', { phone: v.text('phone'), name: v.text('name'), address: v.text('address') }))) { setAdding(false); void reload(); } }}><Field label={t('Phone', 'ফোন')} name="phone" type="tel" required autoFocus /><Field label={t('Name', 'নাম')} name="name" required /><Field label={t('Address', 'ঠিকানা')} name="address" /></Form></Dialog>}
      {open && <CustomerDialog id={open} onClose={() => setOpen(undefined)} onChange={reload} />}
    </>
  );
}

function CustomerDialog({ id, onClose, onChange }: { id: string; onClose: () => void; onChange: () => void }) {
  const { t, w, cash, num, time } = useWords();
  const { can } = useMe();
  const { busy, error, run } = useAction();
  const [key, setKey] = useState(newKey);
  const { data: c, reload } = useApi<Customer & { loyalty: PointsNow; history: { orders: Order[]; payments: Payment[]; points: PointMove[] } }>(`/admin/customers/${id}`);
  if (!c) return <Dialog title={t('Customer', 'কাস্টমার')} onClose={onClose}><p>{t('Loading…', 'আসছে…')}</p></Dialog>;
  const save = (work: () => Promise<unknown>) => run(async () => { await work(); await reload(); onChange(); });
  return (
    <Dialog title={c.name || c.phone} onClose={onClose} wide>
      <p><a href={`tel:${c.phone}`} style={{ textDecoration: 'underline' }}>{c.phone}</a></p>
      <div className="tiles"><Tile name={t('Owes', 'বাকি')} value={cash(c.due)} alert={c.due > 0} /><Tile name={t('Spent', 'মোট কেনা')} value={cash(c.spent)} /><Tile name={t('Points', 'পয়েন্ট')} value={num(c.points)} /></div>
      {c.loyalty.on && <div className="row" style={{ alignItems: 'center' }}><PointsLine points={c.loyalty} />{c.loyalty.tell && <TellPoints phone={c.phone} name={c.name} {...c.loyalty} />}</div>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="halves">
        <div className="stack">
          {c.due > 0 && <Form key={c.due} save={t('Money received', 'টাকা পেয়েছি')} busy={busy} onSave={(v) => save(async () => { await api('POST', `/admin/customers/${id}/payments`, { clientKey: key, amount: v.num('amount'), method: v.text('method'), ...(v.text('txn') && { txn: v.text('txn') }) }); setKey(newKey()); })}>
            <h2>{t('Pays back', 'বাকি শোধ')}</h2><div className="pair"><Field label={t('Amount', 'টাকা')} name="amount" type="number" min={1} max={c.due} required /><Select label={t('By', 'কীভাবে')} name="method">{moneyMethods.map((m) => <option key={m} value={m}>{w(method[m])}</option>)}</Select></div><Field label={t('Transaction number (optional)', 'ট্রানজেকশন নম্বর (না দিলেও চলবে)')} name="txn" maxLength={60} /></Form>}
          {can('customer.manage') && <Form save={t('Save details', 'তথ্য সেভ করুন')} busy={busy} onSave={(v) => save(() => api('PATCH', `/admin/customers/${id}`, { name: v.text('name'), address: v.text('address'), note: v.text('note'), blocked: v.on('blocked') }))}>
            <Field label={t('Name', 'নাম')} name="name" defaultValue={c.name} required /><Field label={t('Address', 'ঠিকানা')} name="address" defaultValue={c.address} /><Field label={t('Note', 'নোট')} name="note" defaultValue={c.note} />
            <Check label={t('Blocked: cannot order on the website', 'ব্লক: ওয়েবসাইটে অর্ডার করতে পারবে না')} name="blocked" defaultChecked={c.blocked} /></Form>}
        </div>
        <div className="stack">
          <h2>{t('Purchases', 'কেনাকাটা')}</h2>
          {c.history.orders.map((o) => <p key={o._id} className="row" style={{ justifyContent: 'space-between' }}><span>{o.no} <span className="muted">{time(o.createdAt)}</span><PaidBy order={o} /></span><b>{cash(o.total)}</b></p>)}
          {!c.history.orders.length && <p className="muted">{t('Nothing yet.', 'এখনো কিছু কেনেনি।')}</p>}
          <h2>{t('Money', 'টাকা দেওয়া-নেওয়া')}</h2>
          {c.history.payments.map((p) => <p key={p._id} className="row" style={{ justifyContent: 'space-between' }}><span>{w(method[p.method])} <span className="muted">{[p.ref, p.txn].filter(Boolean).join(', ')}, {time(p.at)}</span></span><b className={p.amount < 0 ? 'red' : ''}>{cash(p.amount)}</b></p>)}
          {c.history.points.length > 0 && <h2>{t('Points', 'পয়েন্ট')}</h2>}
          {c.history.points.map((p) => <p key={p._id} className="row" style={{ justifyContent: 'space-between' }}><span>{w(pointKind[p.kind])} <span className="muted">{p.ref}, {time(p.at)}</span></span><span><b className={p.points < 0 ? 'red' : ''}>{p.points > 0 ? '+' : '−'}{num(Math.abs(p.points))}</b> <span className="muted">= {num(p.balance)}</span></span></p>)}
        </div>
      </div>
    </Dialog>
  );
}
