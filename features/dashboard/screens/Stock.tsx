'use client';

import { useState } from 'react';
import { api, newKey, query, useApi, useSlow } from '../api';
import type { Page, StockProduct } from '../types';
import { reason } from '../words';
import { anyDay, Dates, Dialog, Field, Form, Head, inOrder, Pager, Select, Table, Tabs, Thumb, useAction, useWords } from '../ui/kit';

type Move = { _id: string; at: string; product: string; size: string; change: number; after: number; reason: string; ref?: string; note?: string; staffName?: string };

export function Stock() {
  const { t } = useWords();
  const [tab, setTab] = useState<'low' | 'all' | 'moves'>('all');
  return (
    <>
      <Head title={t('Stock', 'স্টক')} />
      <Tabs value={tab} onChange={setTab} items={[['all', t('All pieces', 'সব কাপড়')], ['low', t('Running low', 'যেগুলো কম')], ['moves', t('History', 'ইতিহাস')]]} />
      {tab === 'moves' ? <Moves /> : <Shelf key={tab} low={tab === 'low'} />}
    </>
  );
}

function Shelf({ low }: { low: boolean }) {
  const { lang, t, num } = useWords();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [edit, setEdit] = useState<{ p: StockProduct; size: string }>();
  const { data, loading, reload } = useApi<Page<StockProduct>>(`/admin/catalog/products${query({ q: useSlow(q), low, active: true, page })}`);
  return (
    <>
      <div className="filters-row"><Field className="grow" label={t('Search', 'খুঁজুন')} type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={t('Name or barcode', 'নাম বা বারকোড')} /></div>
      <p className="muted" style={{ marginBottom: '.75rem' }}>{t('Tap a size to change its stock.', 'স্টক বদলাতে সাইজে চাপ দিন।')}</p>
      <Table rows={data?.items} loading={loading} id={(p) => p._id} empty={low ? t('Nothing is running low.', 'কোনো কাপড় কমে যায়নি।') : t('Nothing found.', 'কিছু পাওয়া যায়নি।')} columns={[
        { name: t('Product', 'পণ্য'), main: true, cell: (p) => <span className="with-photo"><Thumb src={p.photos[0]} tint={p.tint} /><span>{lang === 'bn' ? p.bn.name : p.name}</span></span> },
        { name: t('Sizes', 'সাইজ'), cell: (p) => <span className="chips">{p.variants.map((v) => <button key={v.size} className="chip" onClick={() => setEdit({ p, size: v.size })} aria-label={t(`Size ${v.size}, ${v.stock} left`, `সাইজ ${v.size}, আছে ${num(v.stock)}টি`)}>{v.size} <b className={v.stock <= v.low ? 'red' : ''}>{num(v.stock)}</b></button>)}</span> },
        { name: t('Total', 'মোট'), right: true, cell: (p) => num(p.variants.reduce((s, v) => s + v.stock, 0)) },
      ]} />
      <Pager data={data} onPage={setPage} />
      {edit && <Adjust {...edit} onClose={() => setEdit(undefined)} onDone={() => { setEdit(undefined); void reload(); }} />}
    </>
  );
}

function Adjust({ p, size, onClose, onDone }: { p: StockProduct; size: string; onClose: () => void; onDone: () => void }) {
  const { lang, t, w, num } = useWords();
  const { busy, error, run } = useAction();
  const [key] = useState(newKey);
  const [why, setWhy] = useState('count');
  const left = p.variants.find((v) => v.size === size)?.stock ?? 0;
  return (
    <Dialog title={`${lang === 'bn' ? p.bn.name : p.name}, ${size}`} onClose={onClose}>
      <p>{t(`In the system: ${left}`, `সিস্টেমে আছে: ${num(left)}টি`)}</p>
      <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/admin/stock/adjust', { clientKey: key, productId: p._id, size, reason: why, note: v.text('note'), ...(why === 'count' ? { counted: v.num('n') } : { qty: v.num('n') }) }))) onDone(); }}>
        <Select label={t('What happened', 'কী হয়েছে')} value={why} onChange={(e) => setWhy(e.target.value)}>{['count', 'opening', 'found', 'damaged', 'lost'].map((r) => <option key={r} value={r}>{w(reason[r])}</option>)}</Select>
        <Field label={why === 'count' ? t('How many are on the shelf', 'গুনে কতটি পেলেন') : t('How many', 'কতটি')} name="n" type="number" min={why === 'count' ? 0 : 1} required autoFocus />
        <Field label={t('Note (optional)', 'নোট (না দিলেও চলবে)')} name="note" />
      </Form>
      <p className="muted">{t('For pieces bought from a supplier, use the Buying page.', 'সাপ্লায়ার থেকে মাল কিনলে "মাল কেনা" পেজে লিখুন।')}</p>
    </Dialog>
  );
}

function Moves() {
  const { t, w, num, time } = useWords();
  const [why, setWhy] = useState('');
  const [days, setDays] = useState(anyDay);
  const [page, setPage] = useState(1);
  const { data, loading } = useApi<Page<Move>>(`/admin/stock/moves${query({ reason: why, ...inOrder(days), page })}`);
  return (
    <>
      <div className="filters-row"><Select label={t('Reason', 'কারণ')} value={why} onChange={(e) => { setWhy(e.target.value); setPage(1); }}><option value="">{t('All', 'সব')}</option>{Object.keys(reason).map((r) => <option key={r} value={r}>{w(reason[r])}</option>)}</Select><Dates value={days} onChange={(d) => { setDays(d); setPage(1); }} /></div>
      <Table rows={data?.items} loading={loading} id={(m) => m._id} empty={t('No history yet.', 'এখনো কোনো ইতিহাস নেই।')} columns={[
        { name: t('Piece', 'কাপড়'), main: true, cell: (m) => `${m.product}, ${m.size}` },
        { name: t('Time', 'সময়'), cell: (m) => time(m.at) },
        { name: t('Reason', 'কারণ'), cell: (m) => <span>{w(reason[m.reason])}<small>{[m.ref, m.staffName, m.note].filter(Boolean).join(', ')}</small></span> },
        { name: t('Change', 'কম-বেশি'), right: true, cell: (m) => <b className={m.change < 0 ? 'red' : ''}>{m.change > 0 && '+'}{num(m.change)}</b> },
        { name: t('Left', 'রইল'), right: true, cell: (m) => num(m.after) },
      ]} />
      <Pager data={data} onPage={setPage} />
    </>
  );
}
