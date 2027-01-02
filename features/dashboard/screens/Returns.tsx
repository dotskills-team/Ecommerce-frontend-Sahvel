'use client';

import { useState } from 'react';
import { query, useApi } from '../api';
import type { Page, ReturnRecord } from '../types';
import { method } from '../words';
import { anyDay, Dates, Head, inOrder, Pager, Table, useWords } from '../ui/kit';

export function Returns() {
  const { lang, t, w, cash, num, time } = useWords();
  const [days, setDays] = useState(anyDay);
  const [page, setPage] = useState(1);
  const { data, loading } = useApi<Page<ReturnRecord>>(`/admin/returns${query({ ...inOrder(days), page })}`);
  return (
    <>
      <Head title={t('Returns and exchanges', 'ফেরত ও বদল')} />
      <div className="filters-row"><Dates value={days} onChange={(d) => { setDays(d); setPage(1); }} /></div>
      <Table rows={data?.items} loading={loading} id={(r) => r._id} empty={t('No returns yet. Take one in the POS under Receipts.', 'এখনো কোনো ফেরত নেই। POS-এর "রসিদ ও ফেরত" থেকে ফেরত নেওয়া যায়।')} columns={[
        { name: t('No.', 'নং'), main: true, cell: (r) => <span>{r.no}<small>{time(r.at)}</small></span> },
        { name: t('From receipt', 'রসিদ'), cell: (r) => r.order },
        { name: t('Pieces', 'কাপড়'), cell: (r) => <span>{r.lines.map((l) => <small key={l.product + l.size}>{lang === 'bn' ? l.nameBn : l.name}, {l.size} × {num(l.qty)}{!l.restock && ` (${t('damaged', 'নষ্ট')})`}</small>)}</span> },
        { name: t('Given back', 'ফেরত দেওয়া'), cell: (r) => <span>{r.toMoney > 0 && <small>{w(method[r.method])} {cash(r.toMoney)}</small>}{r.toDue > 0 && <small>{t('Credit', 'বাকি')} {cash(r.toDue)}</small>}{r.toPoints > 0 && <small>{t('Points', 'পয়েন্ট')} {cash(r.toPoints)}</small>}{r.newOrder && <small>{t('Exchange', 'বদল')} {r.newOrder} {cash(r.toExchange)}</small>}</span> },
        { name: t('Value', 'দাম'), right: true, cell: (r) => cash(r.amount) },
      ]} />
      <Pager data={data} onPage={setPage} />
    </>
  );
}
