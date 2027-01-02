'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api, query, useApi } from '../api';
import { menu } from '../nav';
import type { List, Page, SalesReport } from '../types';
import { Badge, Button, Head, Table, Tile, today, useWords } from '../ui/kit';
import { SalesChart } from '../ui/Chart';
import { useMe } from '../ui/Shell';

type Note = { _id: string; at: string; type: 'new-order' | 'low-stock' | 'review' | 'mail-failed'; ref: string; read: boolean; data: { name?: string; bn?: string; size?: string; left?: number; total?: number; rating?: number } };
type Best = { _id: string; name: string; nameBn: string; qty: number; amount: number };

export function Overview() {
  const { can } = useMe();
  const router = useRouter();
  // who may not see the numbers goes to the first page they may use: for a cashier the till
  useEffect(() => { if (!can('report.view')) router.replace(menu.flatMap((g) => g.items).find((i) => i.needs && can(i.needs))?.href ?? '/dashboard/pos'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return can('report.view') ? <Numbers /> : null;
}

function Numbers() {
  const { lang, t, cash, num, time } = useWords();
  const from = today(13), to = today();
  const now = useApi<SalesReport>(`/admin/reports/sales${query({ from: to, to })}`);
  const weeks = useApi<SalesReport>(`/admin/reports/sales${query({ from, to })}`);
  const orders = useApi<Page<unknown>>('/admin/orders?channel=web&status=new&limit=1');
  const low = useApi<Page<unknown>>('/admin/catalog/products?low=true&active=true&limit=1');
  const notes = useApi<Page<Note> & { unread: number }>('/admin/notifications?limit=12');
  const best = useApi<List<Best>>(`/admin/reports/best-sellers${query({ from: today(29), to, limit: 5 })}`);
  // new website orders appear without a refresh
  const { reload: r1 } = orders, { reload: r2 } = notes, { reload: r3 } = now;
  useEffect(() => { const i = setInterval(() => { if (!document.hidden) { void r1(); void r2(); void r3(); } }, 30_000); return () => clearInterval(i); }, [r1, r2, r3]);
  const s = now.data?.total;
  const say = (n: Note) => {
    const name = lang === 'bn' ? n.data.bn ?? n.data.name : n.data.name;
    if (n.type === 'new-order') return <Link href="/dashboard/orders">{t(`New order ${n.ref} from ${name}`, `নতুন অর্ডার ${n.ref}, ${name}`)}, {cash(n.data.total ?? 0)}</Link>;
    if (n.type === 'low-stock') return <Link href="/dashboard/stock">{t(`${name}, size ${n.data.size}: ${n.data.left} left`, `${name}, সাইজ ${n.data.size}: আছে ${num(n.data.left ?? 0)}টি`)}</Link>;
    if (n.type === 'mail-failed') return <Link href="/dashboard/settings">{t(`A mail was not sent: ${n.ref}`, `ইমেইল যায়নি: ${n.ref}`)}</Link>;
    return <Link href="/dashboard/reviews">{t(`New review, ${n.data.rating} of 5, from ${name}`, `নতুন রিভিউ, ৫-এ ${num(n.data.rating ?? 0)}, ${name}`)}</Link>;
  };
  return (
    <>
      <Head title={t('Today', 'আজকের হিসাব')}><Link className="btn main" href="/dashboard/pos">{t('Open the POS', 'বিক্রি করুন')}</Link></Head>
      <div className="stack">
        <div className="tiles">
          <Tile name={t('Sales today', 'আজকের বিক্রি')} value={s ? cash(s.net) : '…'} note={s && t(`${s.orders} sales`, `${num(s.orders)}টি বিক্রি`)} />
          <Tile name={t('In the shop', 'দোকানে')} value={s ? cash(s.pos.net) : '…'} />
          <Tile name={t('Website, delivered', 'ওয়েবসাইট, পৌঁছানো')} value={s ? cash(s.web.net) : '…'} />
          <Tile name={t('New orders waiting', 'নতুন অর্ডার')} value={orders.data ? num(orders.data.total) : '…'} alert={!!orders.data?.total} note={<Link href="/dashboard/orders">{t('See orders', 'অর্ডার দেখুন')}</Link>} />
          <Tile name={t('Pieces running low', 'স্টক কম')} value={low.data ? num(low.data.total) : '…'} alert={!!low.data?.total} note={<Link href="/dashboard/stock">{t('See stock', 'স্টক দেখুন')}</Link>} />
        </div>
        <section className="panel-card"><h2>{t('Sales, last 14 days', 'গত ১৪ দিনের বিক্রি')}</h2>{weeks.data ? <SalesChart days={weeks.data.days} from={from} to={to} /> : <p className="muted">{t('Loading…', 'আসছে…')}</p>}</section>
        <div className="halves">
          <section className="panel-card">
            <h2>{t('News', 'খবর')} {!!notes.data?.unread && <Badge tone="red">{num(notes.data.unread)}</Badge>}</h2>
            <div className="stack" style={{ gap: '.75rem' }}>
              {notes.data?.items.map((n) => <p key={n._id} style={{ fontWeight: n.read ? 400 : 600 }}>{say(n)}<br /><small className="muted">{time(n.at)}</small></p>)}
              {notes.data && !notes.data.items.length && <p className="muted">{t('Nothing new.', 'নতুন কিছু নেই।')}</p>}
              {!!notes.data?.unread && <Button onClick={async () => { await api('POST', '/admin/notifications/read'); void notes.reload(); }}>{t('Mark all as read', 'সব দেখা হয়েছে')}</Button>}
            </div>
          </section>
          <section className="panel-card">
            <h2>{t('Best sellers, 30 days', '৩০ দিনে বেশি বিক্রি')}</h2>
            <Table rows={best.data?.items} loading={best.loading} id={(b) => b._id} empty={t('No sales yet.', 'এখনো বিক্রি নেই।')} columns={[{ name: t('Piece', 'কাপড়'), main: true, cell: (b) => (lang === 'bn' ? b.nameBn : b.name) }, { name: t('Sold', 'বিক্রি'), right: true, cell: (b) => num(b.qty) }, { name: t('Money', 'টাকা'), right: true, cell: (b) => cash(b.amount) }]} />
          </section>
        </div>
      </div>
    </>
  );
}
