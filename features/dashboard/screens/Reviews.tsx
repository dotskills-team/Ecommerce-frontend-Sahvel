'use client';

import { useState } from 'react';
import { api, query, useApi } from '../api';
import type { Page } from '../types';
import { Button, Head, Pager, Table, Tabs, useAction, useWords } from '../ui/kit';

type Review = { _id: string; product: string; order: string; name: string; rating: number; text: string; status: string; createdAt: string };
export function Reviews() {
  const { t, num, date } = useWords();
  const [tab, setTab] = useState<'waiting' | 'shown' | 'hidden'>('waiting');
  const [page, setPage] = useState(1);
  const { busy, run } = useAction();
  const { data, loading, reload } = useApi<Page<Review>>(`/admin/reviews${query({ status: tab, page })}`);
  const set = (r: Review, status: string) => run(async () => { await api('POST', `/admin/reviews/${r._id}/status`, { status }); await reload(); });
  return (
    <>
      <Head title={t('Reviews', 'রিভিউ')} />
      <Tabs value={tab} onChange={(v) => { setTab(v); setPage(1); }} items={[['waiting', t('Waiting', 'অপেক্ষায়')], ['shown', t('Shown', 'দেখানো হচ্ছে')], ['hidden', t('Hidden', 'লুকানো')]]} />
      <Table rows={data?.items} loading={loading} id={(r) => r._id} empty={t('No reviews here.', 'এখানে কোনো রিভিউ নেই।')} columns={[
        { name: t('Review', 'রিভিউ'), main: true, cell: (r) => <span>{r.text || '—'}<small>{r.name}, {r.order}, {date(r.createdAt)}</small></span> },
        { name: t('Piece', 'কাপড়'), cell: (r) => r.product }, { name: t('Stars', 'তারা'), cell: (r) => `${num(r.rating)} / ${num(5)}` },
        { name: '', right: true, cell: (r) => <span className="row">{tab !== 'shown' && <Button disabled={busy} onClick={() => set(r, 'shown')}>{t('Show', 'দেখান')}</Button>}{tab !== 'hidden' && <Button disabled={busy} onClick={() => set(r, 'hidden')}>{t('Hide', 'লুকান')}</Button>}</span> },
      ]} /><Pager data={data} onPage={setPage} />
    </>
  );
}
