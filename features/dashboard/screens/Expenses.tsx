'use client';

import { useState } from 'react';
import { api, download, newKey, query, useApi } from '../api';
import type { Page } from '../types';
import { expense, method, moneyMethods } from '../words';
import { anyDay, Badge, Button, Dates, Dialog, Field, Form, Head, inOrder, Pager, Select, Table, today, useAction, useWords } from '../ui/kit';
import { CashNote } from '../ui/CashNote';

type Expense = { _id: string; type: string; amount: number; method: string; day: string; note: string; staffName: string; voidedAt?: string };
export function Expenses() {
  const { t, w, cash, date } = useWords();
  const [type, setType] = useState('');
  const [days, setDays] = useState(anyDay);
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState('');
  const [by, setBy] = useState('cash');
  const [wrong, setWrong] = useState<Expense>();
  const { busy, error, run } = useAction();
  const { data, loading, reload } = useApi<Page<Expense>>(`/admin/expenses${query({ type, ...inOrder(days), page })}`);
  const kinds = Object.keys(expense).map((k) => <option key={k} value={k}>{w(expense[k])}</option>);
  return (
    <>
      <Head title={t('Expenses', 'খরচ')}><a className="btn" href={download(`/admin/expenses/export.csv${query({ type, ...inOrder(days) })}`)}>{t('Excel file', 'Excel ফাইল')}</a><Button kind="main" onClick={() => { setBy('cash'); setAdding(newKey()); }}>{t('Add an expense', 'খরচ লিখুন')}</Button></Head>
      <div className="filters-row"><Select label={t('Kind', 'ধরন')} value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}><option value="">{t('All', 'সব')}</option>{kinds}</Select><Dates value={days} onChange={(d) => { setDays(d); setPage(1); }} /></div>
      <Table rows={data?.items} loading={loading} id={(e) => e._id} empty={t('No expenses yet.', 'এখনো কোনো খরচ লেখা হয়নি।')} columns={[
        { name: t('Kind', 'ধরন'), main: true, cell: (e) => <span>{w(expense[e.type])} {e.voidedAt && <Badge tone="line">{t('Crossed out', 'বাতিল')}</Badge>}<small>{e.note}</small></span> },
        { name: t('Day', 'দিন'), cell: (e) => date(e.day) }, { name: t('Paid by', 'কীভাবে'), cell: (e) => <span>{w(method[e.method])}<small>{e.staffName}</small></span> },
        { name: t('Amount', 'টাকা'), right: true, cell: (e) => (e.voidedAt ? <s>{cash(e.amount)}</s> : <b>{cash(e.amount)}</b>) }, { name: '', right: true, cell: (e) => !e.voidedAt && <Button onClick={() => setWrong(e)}>{t('Wrong entry', 'ভুল লেখা')}</Button> },
      ]} /><Pager data={data} onPage={setPage} />
      {adding && <Dialog title={t('New expense', 'নতুন খরচ')} onClose={() => setAdding('')}><Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/admin/expenses', { clientKey: adding, type: v.text('type'), amount: v.num('amount'), method: v.text('method'), day: v.text('day'), note: v.text('note') }))) { setAdding(''); void reload(); } }}>
        <div className="pair"><Select label={t('Kind', 'ধরন')} name="type">{kinds}</Select><Field label={t('Amount', 'টাকা')} name="amount" type="number" min={1} required autoFocus /></div>
        <div className="pair"><Select label={t('Paid by', 'কীভাবে')} name="method" value={by} onChange={(e) => setBy(e.target.value)}>{moneyMethods.map((m) => <option key={m} value={m}>{w(method[m])}</option>)}</Select><Field label={t('Day', 'দিন')} name="day" type="date" defaultValue={today()} max={today()} required /></div><CashNote method={by} /><Field label={t('Note', 'নোট')} name="note" /></Form></Dialog>}
      {wrong && <Dialog title={t('Cross out this expense?', 'খরচটা বাতিল করবেন?')} onClose={() => setWrong(undefined)}><p>{w(expense[wrong.type])}, {cash(wrong.amount)}, {date(wrong.day)}</p><div className="row"><Button kind="main" disabled={busy} onClick={async () => { if (await run(() => api('POST', `/admin/expenses/${wrong._id}/void`))) { setWrong(undefined); void reload(); } }}>{t('Cross out', 'বাতিল করুন')}</Button><Button onClick={() => setWrong(undefined)}>{t('Keep', 'থাক')}</Button></div></Dialog>}
    </>
  );
}
