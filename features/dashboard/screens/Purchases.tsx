'use client';

import { useState } from 'react';
import { api, newKey, query, useApi } from '../api';
import type { List, Page } from '../types';
import { method, moneyMethods } from '../words';
import { Badge, Button, Check, Dialog, Field, Form, Head, Pager, Select, Table, Tabs, Total, useAction, useWords } from '../ui/kit';
import { CashNote } from '../ui/CashNote';
import { ProductPicker } from '../ui/ProductPicker';

type Supplier = { _id: string; name: string; phone: string; address: string; note: string; due: number };
type Purchase = { _id: string; no: string; kind: 'purchase' | 'return'; supplierName: string; total: number; paid: number; method?: string; createdAt: string; staffName: string; note?: string; lines: { product: string; name?: string; nameBn?: string; size: string; qty: number; cost: number }[] };

export function Purchases() {
  const { lang, t, w, cash, num, time } = useWords();
  const [tab, setTab] = useState<'bills' | 'suppliers'>('bills');
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState<'purchase' | 'return'>();
  const [supplier, setSupplier] = useState<Supplier | 'new'>();
  const [paying, setPaying] = useState<Supplier>();
  const suppliers = useApi<List<Supplier>>('/admin/purchasing/suppliers');
  const bills = useApi<Page<Purchase>>(`/admin/purchasing/purchases${query({ page })}`);
  const refresh = () => { setAdding(undefined); setSupplier(undefined); setPaying(undefined); void suppliers.reload(); void bills.reload(); };
  const none = suppliers.data && !suppliers.data.items.length;
  return (
    <>
      <Head title={t('Buying', 'মাল কেনা')}>
        {none ? <Button kind="main" onClick={() => setSupplier('new')}>{t('Add your first supplier', 'আগে একজন সাপ্লায়ার যোগ করুন')}</Button> : <>
          <Button onClick={() => setAdding('return')}>{t('Return to supplier', 'সাপ্লায়ারকে ফেরত')}</Button><Button kind="main" onClick={() => setAdding('purchase')}>{t('Add new goods', 'নতুন মাল তুলুন')}</Button></>}
      </Head>
      <Tabs value={tab} onChange={setTab} items={[['bills', t('Bills', 'কেনার বিল')], ['suppliers', t('Suppliers', 'সাপ্লায়ার')]]} />
      {tab === 'bills' ? <>
        <Table rows={bills.data?.items} loading={bills.loading} id={(b) => b._id} empty={t('Nothing bought yet.', 'এখনো কোনো কেনা লেখা হয়নি।')} columns={[
          { name: t('Bill', 'বিল'), main: true, cell: (b) => <span>{b.no} {b.kind === 'return' && <Badge>{t('Return', 'ফেরত')}</Badge>}<small>{time(b.createdAt)}</small></span> },
          { name: t('Supplier', 'সাপ্লায়ার'), cell: (b) => b.supplierName },
          { name: t('Pieces', 'কাপড়'), cell: (b) => <span>{b.lines.map((l) => <small key={l.product + l.size}>{(lang === 'bn' ? l.nameBn : l.name) ?? l.product}, {l.size} × {num(l.qty)}, {cash(l.cost)}</small>)}</span> },
          { name: t('Total', 'মোট'), right: true, cell: (b) => cash(b.total) },
          { name: t('Paid', 'দেওয়া'), right: true, cell: (b) => <span>{cash(b.paid)}{b.method && <small>{w(method[b.method])}</small>}</span> },
        ]} /><Pager data={bills.data} onPage={setPage} /></> : <>
        <div className="row" style={{ marginBottom: '1rem' }}><Button onClick={() => setSupplier('new')}>{t('Add a supplier', 'সাপ্লায়ার যোগ করুন')}</Button></div>
        <Table rows={suppliers.data?.items} loading={suppliers.loading} id={(s) => s._id} onOpen={setSupplier} empty={t('No suppliers yet.', 'এখনো কোনো সাপ্লায়ার নেই।')} columns={[
          { name: t('Name', 'নাম'), main: true, cell: (s) => s.name },
          { name: t('Phone', 'ফোন'), cell: (s) => s.phone || '—' },
          { name: t('We owe', 'আমাদের দেনা'), right: true, cell: (s) => (s.due < 0 ? t(`${cash(-s.due)} paid ahead`, `${cash(-s.due)} আগাম দেওয়া`) : <b className={s.due ? 'red' : ''}>{cash(s.due)}</b>) },
          { name: '', right: true, cell: (s) => <Button onClick={() => setPaying(s)}>{t('Pay', 'টাকা দিন')}</Button> },
        ]} /></>}
      {adding && <NewBill kind={adding} suppliers={suppliers.data?.items ?? []} onClose={() => setAdding(undefined)} onDone={refresh} />}
      {supplier && <SupplierForm supplier={supplier === 'new' ? undefined : supplier} onClose={() => setSupplier(undefined)} onDone={refresh} />}
      {paying && <PaySupplier supplier={paying} onClose={() => setPaying(undefined)} onDone={refresh} />}
    </>
  );
}

function SupplierForm({ supplier: s, onClose, onDone }: { supplier?: Supplier; onClose: () => void; onDone: () => void }) {
  const { t } = useWords();
  const { busy, error, run } = useAction();
  return (
    <Dialog title={s?.name ?? t('New supplier', 'নতুন সাপ্লায়ার')} onClose={onClose}>
      <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={async (v) => {
        const body = { name: v.text('name'), phone: v.text('phone'), address: v.text('address'), note: v.text('note') };
        if (await run(() => (s ? api('PATCH', `/admin/purchasing/suppliers/${s._id}`, body) : api('POST', '/admin/purchasing/suppliers', body)))) onDone();
      }}>
        <Field label={t('Name', 'নাম')} name="name" defaultValue={s?.name} required autoFocus /><Field label={t('Phone', 'ফোন')} name="phone" type="tel" defaultValue={s?.phone} />
        <Field label={t('Address', 'ঠিকানা')} name="address" defaultValue={s?.address} /><Field label={t('Note', 'নোট')} name="note" defaultValue={s?.note} />
      </Form>
    </Dialog>
  );
}

function PaySupplier({ supplier: s, onClose, onDone }: { supplier: Supplier; onClose: () => void; onDone: () => void }) {
  const { t, w, cash } = useWords();
  const { busy, error, run } = useAction();
  const [key] = useState(newKey);
  const [amount, setAmount] = useState(s.due > 0 ? String(s.due) : '');
  const [by, setBy] = useState('cash');
  const ahead = Number(amount) > Math.max(s.due, 0);
  return (
    <Dialog title={t(`Pay ${s.name}`, `${s.name}-কে টাকা দিন`)} onClose={onClose}>
      <p>{t('We owe', 'আমাদের দেনা')}: <b>{cash(s.due)}</b></p>
      <Form save={t('Save payment', 'টাকা দেওয়া সেভ করুন')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', `/admin/purchasing/suppliers/${s._id}/payments`, { clientKey: key, advance: v.on('advance'), amount: v.num('amount'), method: v.text('method'), note: v.text('note') }))) onDone(); }}>
        <div className="pair"><Field label={t('Amount', 'টাকা')} name="amount" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} required autoFocus /><Select label={t('Paid by', 'কীভাবে')} name="method" value={by} onChange={(e) => setBy(e.target.value)}>{moneyMethods.map((m) => <option key={m} value={m}>{w(method[m])}</option>)}</Select></div>
        {ahead && <Check name="advance" required label={t('This is more than we owe. Write the rest as paid ahead.', 'এটা দেনার চেয়ে বেশি। বাড়তি টাকা আগাম হিসেবে লিখুন।')} />}
        <CashNote method={by} />
        <Field label={t('Note', 'নোট')} name="note" />
      </Form>
    </Dialog>
  );
}

function NewBill({ kind, suppliers, onClose, onDone }: { kind: 'purchase' | 'return'; suppliers: Supplier[]; onClose: () => void; onDone: () => void }) {
  const { lang, t, w, cash } = useWords();
  const { busy, error, run } = useAction();
  const [key] = useState(newKey);
  const [lines, setLines] = useState<{ productId: string; name: string; size: string; qty: string; cost: string }[]>([]);
  const total = lines.reduce((s, l) => s + Number(l.qty) * Number(l.cost), 0);
  const patch = (i: number, part: object) => setLines(lines.map((l, k) => (k === i ? { ...l, ...part } : l)));
  return (
    <Dialog title={kind === 'return' ? t('Return to supplier', 'সাপ্লায়ারকে ফেরত') : t('New goods', 'নতুন মাল')} onClose={onClose} wide>
      <ProductPicker onPick={(p, size) => { if (!lines.some((l) => l.productId === p._id && l.size === size)) setLines([...lines, { productId: p._id, name: lang === 'bn' ? p.bn.name : p.name, size, qty: '1', cost: lines.find((l) => l.productId === p._id)?.cost ?? (p.cost ? String(p.cost) : '') }]); }} />
      <Form save={t('Save bill', 'বিল সেভ করুন')} busy={busy || !lines.length} error={error} onSave={async (v) => {
        if (await run(() => api('POST', '/admin/purchasing/purchases', { clientKey: key, kind, supplier: v.text('supplier'), lines: lines.map(({ productId, size, qty, cost }) => ({ productId, size, qty: Number(qty), cost: Number(cost) })), paid: v.num('paid'), method: v.text('method'), note: v.text('note') }))) onDone();
      }}>
        {lines.length > 0 && <div className="table sizes-table"><table><thead><tr><th>{t('Piece', 'কাপড়')}</th><th>{t('How many', 'কতটি')}</th><th>{t('Price of one', 'একটার কেনা দাম')}</th><th className="right">{t('Total', 'মোট')}</th><th><span className="sr">{t('Remove', 'বাদ')}</span></th></tr></thead><tbody>
          {lines.map((l, i) => <tr key={l.productId + l.size}><td className="main-cell"><b>{l.name}</b>, {l.size}</td>
            <td data-name={t('How many', 'কতটি')}><input type="number" min={1} required value={l.qty} aria-label={t(`How many ${l.name}`, `${l.name} কতটি`)} onChange={(e) => patch(i, { qty: e.target.value })} /></td>
            <td data-name={t('Price of one', 'একটার দাম')}><input type="number" min={0} required value={l.cost} aria-label={t(`Price of ${l.name}`, `${l.name} কেনা দাম`)} onChange={(e) => patch(i, { cost: e.target.value })} /></td>
            <td data-name={t('Total', 'মোট')} className="right">{cash(Number(l.qty) * Number(l.cost))}</td><td className="right"><Button onClick={() => setLines(lines.filter((_, k) => k !== i))} aria-label={t('Remove', 'বাদ দিন')}>✕</Button></td></tr>)}
        </tbody></table></div>}
        <Total rows={[[t('Total', 'মোট'), cash(total), true]]} />
        <div className="pair">
          <Select label={t('Supplier', 'সাপ্লায়ার')} name="supplier">{suppliers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</Select>
          <Field label={kind === 'return' ? t('Money received now', 'এখন কত টাকা ফেরত পেলেন') : t('Paid now', 'এখন কত টাকা দিলেন')} name="paid" type="number" min={0} max={total} defaultValue={0} hint={t('The rest is written as owed.', 'বাকিটা দেনার খাতায় যাবে।')} />
          <Select label={t('By', 'কীভাবে')} name="method">{moneyMethods.map((m) => <option key={m} value={m}>{w(method[m])}</option>)}</Select>
        </div>
        <Field label={t('Note', 'নোট')} name="note" />
      </Form>
    </Dialog>
  );
}
