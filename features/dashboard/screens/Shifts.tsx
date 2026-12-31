'use client';

import { useState } from 'react';
import { query, useApi } from '../api';
import type { Page, Shift } from '../types';
import { Badge, Head, Pager, Table, useWords } from '../ui/kit';

export function Shifts() {
  const { t, cash, time } = useWords();
  const [page, setPage] = useState(1);
  const { data, loading } = useApi<Page<Shift>>(`/admin/pos/shifts${query({ page })}`);
  return (
    <>
      <Head title={t('Cash counts', 'ক্যাশের হিসাব')} />
      <Table rows={data?.items} loading={loading} id={(s) => s._id} empty={t('No till was opened yet.', 'এখনো কোনো দিনের ক্যাশ খোলা হয়নি।')} columns={[
        { name: t('Who', 'কে'), main: true, cell: (s) => <span>{s.staffName}<small>{time(s.openedAt)}{s.closedAt && ` – ${time(s.closedAt)}`}</small></span> },
        { name: t('Start', 'শুরুতে'), right: true, cell: (s) => cash(s.openingCash) }, { name: t('Should be', 'থাকার কথা'), right: true, cell: (s) => (s.open ? '—' : cash(s.expectedCash ?? 0)) }, { name: t('Counted', 'গুনে পাওয়া'), right: true, cell: (s) => (s.open ? '—' : cash(s.countedCash ?? 0)) },
        { name: t('Result', 'ফল'), right: true, cell: (s) => (s.open ? <Badge tone="dark">{t('Open', 'চলছে')}</Badge> : !s.difference ? <Badge>{t('Matches', 'মিলেছে')}</Badge> : <span><b className="red">{s.difference < 0 ? t(`${cash(-s.difference)} missing`, `${cash(-s.difference)} কম`) : t(`${cash(s.difference)} extra`, `${cash(s.difference)} বেশি`)}</b><small>{s.note}</small></span>) },
      ]} /><Pager data={data} onPage={setPage} />
    </>
  );
}
