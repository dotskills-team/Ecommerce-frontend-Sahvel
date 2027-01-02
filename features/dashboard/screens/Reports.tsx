'use client';

import { useState } from 'react';
import { download, query, useApi } from '../api';
import type { Category, List, SalesReport, ShopCategory } from '../types';
import { expense, method } from '../words';
import { Button, Field, Head, Table, Tabs, Tile, today, Total, useWords } from '../ui/kit';
import { SalesChart } from '../ui/Chart';
import { useMe } from '../ui/Shell';

type Profit = { net: number; goodsCost: number; gross: number; delivery: number; courierFees: number; stockLoss: number; supplierReturnLoss: number; pointsUsed: number; expenses: number; expensesByType: Record<string, number>; profit: number; piecesWithoutCost: number };
type Best = { _id: string; name: string; nameBn: string; qty: number; amount: number };
type Unsold = { id: string; name: string; nameBn: string; stock: number; value: number };

type ByStaff = { id: string | null; name: string; orders: number; sold: number; returned: number; discount: number; net: number };
type ByCategory = { _id: string; qty: number; amount: number };

export function Reports() {
  const { lang, t, w, cash, num, date } = useWords();
  const { can } = useMe();
  const [tab, setTab] = useState<'sales' | 'profit' | 'staff' | 'categories' | 'best' | 'unsold' | 'stock'>('sales');
  const [from, setFrom] = useState(today(29));
  const [to, setTo] = useState(today());
  const range = query({ from, to });
  const ok = from && to && from <= to;
  const sales = useApi<SalesReport>(tab === 'sales' && ok ? `/admin/reports/sales${range}` : null);
  const profit = useApi<Profit>(tab === 'profit' && ok ? `/admin/reports/profit${range}` : null);
  const best = useApi<List<Best>>(tab === 'best' && ok ? `/admin/reports/best-sellers${query({ from, to, limit: 50 })}` : null);
  const staff = useApi<List<ByStaff>>(tab === 'staff' && ok ? `/admin/reports/staff${range}` : null);
  const byCategory = useApi<List<ByCategory & { name?: Category }>>(tab === 'categories' && ok ? `/admin/reports/categories${range}` : null);
  const names = useApi<List<ShopCategory>>(tab === 'categories' ? '/admin/reports/category-names' : null);
  const unsold = useApi<List<Unsold>>(tab === 'unsold' ? '/admin/reports/unsold?days=60' : null);
  const stock = useApi<{ pieces: number; value: number; saleValue: number }>(tab === 'stock' ? '/admin/reports/stock' : null);
  const month = today().slice(0, 8) + '01';
  const quick: [string, string, string][] = [[t('Today', 'আজ'), today(), today()], [t('7 days', '৭ দিন'), today(6), today()], [t('This month', 'এই মাস'), month, today()], [t('30 days', '৩০ দিন'), today(29), today()]];
  const s = sales.data, p = profit.data;
  const name = (x: { name: string; nameBn: string }) => (lang === 'bn' ? x.nameBn : x.name);
  return (
    <>
      <Head title={t('Reports', 'রিপোর্ট')}>
        <Button onClick={() => window.print()}>{t('Print or PDF', 'প্রিন্ট বা PDF')}</Button>
        {tab === 'sales' && ok && <a className="btn" href={download(`/admin/reports/sales.csv${range}`)}>{t('Excel file', 'Excel ফাইল')}</a>}
        {tab === 'profit' && ok && <a className="btn" href={download(`/admin/reports/profit.csv${range}`)}>{t('Excel file', 'Excel ফাইল')}</a>}
        {tab === 'stock' && <a className="btn" href={download('/admin/reports/stock.csv')}>{t('Excel file', 'Excel ফাইল')}</a>}
      </Head>
      <Tabs value={tab} onChange={setTab} items={[['sales', t('Sales', 'বিক্রি')], ...(can('report.profit') ? [['profit', t('Profit', 'লাভ-ক্ষতি')] as ['profit', string]] : []), ['staff', t('By staff', 'স্টাফ অনুযায়ী')], ['categories', t('By category', 'ক্যাটাগরি অনুযায়ী')], ['best', t('Best sellers', 'বেশি বিক্রি')], ['unsold', t('Not selling', 'পড়ে থাকা মাল')], ['stock', t('Stock value', 'স্টকের দাম')]]} />
      {['sales', 'profit', 'staff', 'categories', 'best'].includes(tab) && <>
        <div className="filters-row"><Field label={t('From', 'থেকে')} type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /><Field label={t('To', 'পর্যন্ত')} type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
          <div className="chips">{quick.map(([label, a, b]) => <button key={label} className="chip" aria-pressed={a === from && b === to} onClick={() => { setFrom(a); setTo(b); }}>{label}</button>)}</div></div>
        <p className="muted" style={{ marginBottom: '1rem' }}>{date(from)} – {date(to)}</p></>}
      {tab === 'sales' && s && <div className="stack">
        <div className="tiles"><Tile name={t('Net sales', 'মোট বিক্রি')} value={cash(s.total.net)} note={t(`${s.total.orders} sales`, `${num(s.total.orders)}টি বিক্রি`)} /><Tile name={t('Shop', 'দোকান')} value={cash(s.total.pos.net)} /><Tile name={t('Website', 'ওয়েবসাইট')} value={cash(s.total.web.net)} /><Tile name={t('Discounts', 'ছাড় দেওয়া')} value={cash(s.total.web.discount + s.total.pos.discount)} /><Tile name={t('Returned', 'ফেরত')} value={cash(s.total.web.returned + s.total.pos.returned)} /></div>
        <section className="panel-card"><SalesChart days={s.days} from={from} to={to} /></section>
        <div className="halves"><section className="panel-card"><h2>{t('Day by day', 'দিন অনুযায়ী')}</h2><Table rows={[...s.days].reverse()} id={(d) => d.day} empty={t('No sales in these days.', 'এই সময়ে বিক্রি নেই।')} columns={[{ name: t('Day', 'দিন'), main: true, cell: (d) => date(d.day) }, { name: t('Shop', 'দোকান'), right: true, cell: (d) => cash(d.pos.net) }, { name: t('Website', 'ওয়েবসাইট'), right: true, cell: (d) => cash(d.web.net) }, { name: t('Total', 'মোট'), right: true, cell: (d) => <b>{cash(d.pos.net + d.web.net)}</b> }]} /></section>
          <section className="panel-card"><h2>{t('Money received', 'টাকা কীভাবে এসেছে')}</h2><Total rows={Object.entries(s.moneyIn).map(([m, n]) => [w(method[m]), cash(n)])} /></section></div>
      </div>}
      {tab === 'profit' && p && <section className="panel-card" style={{ maxWidth: '36rem' }}>
        {p.piecesWithoutCost > 0 && <p className="error" style={{ marginBottom: '1rem' }}>{t(`${p.piecesWithoutCost} sold pieces have no buying price, so the profit looks too high. Fill it in under Products.`, `বিক্রি হওয়া ${num(p.piecesWithoutCost)}টি কাপড়ের কেনা দাম দেওয়া নেই, তাই লাভ বেশি দেখাচ্ছে। "পণ্য" পেজে কেনা দাম দিন।`)}</p>}
        <Total rows={[[t('Net sales', 'মোট বিক্রি'), cash(p.net)], [t('Buying price of sold pieces', 'বিক্রি হওয়া মালের কেনা দাম'), `−${cash(p.goodsCost)}`], [t('Gross profit', 'বিক্রিতে লাভ'), cash(p.gross), true], [t('Delivery charges received', 'ডেলিভারি চার্জ পাওয়া'), cash(p.delivery)], [t('Courier fees', 'কুরিয়ার ফি'), `−${cash(p.courierFees)}`], [t('Damaged and lost pieces', 'নষ্ট ও হারানো মাল'), p.stockLoss > 0 ? `−${cash(p.stockLoss)}` : cash(-p.stockLoss)], ...(p.supplierReturnLoss ? [[t('Price difference on supplier returns', 'সাপ্লায়ারকে ফেরতে দামের পার্থক্য'), p.supplierReturnLoss > 0 ? `−${cash(p.supplierReturnLoss)}` : cash(-p.supplierReturnLoss)] as [string, string]] : []), ...(p.pointsUsed ? [[t('Clothes paid with points', 'পয়েন্ট দিয়ে কেনা কাপড়'), p.pointsUsed > 0 ? `−${cash(p.pointsUsed)}` : cash(-p.pointsUsed)] as [string, string]] : []), ...Object.entries(p.expensesByType).map(([k, n]) => [w(expense[k]), `−${cash(n)}`] as [string, string]), [p.profit < 0 ? t('Loss', 'ক্ষতি') : t('Profit', 'লাভ'), <span key="p" className={p.profit < 0 ? 'red' : ''}>{cash(Math.abs(p.profit))}</span>, true]]} />
      </section>}
      {tab === 'staff' && <><Table rows={staff.data?.items} loading={staff.loading} id={(r) => r.id ?? 'web'} empty={t('No sales in these days.', 'এই সময়ে বিক্রি নেই।')} columns={[{ name: t('Who', 'কে'), main: true, cell: (r) => r.name || t('Customers themselves, on the website', 'ওয়েবসাইট থেকে কাস্টমার নিজে') }, { name: t('Sales', 'কতবার'), right: true, cell: (r) => num(r.orders) }, { name: t('Sold', 'বিক্রি'), right: true, cell: (r) => cash(r.sold) }, { name: t('Discount given', 'ছাড় দিয়েছে'), right: true, cell: (r) => cash(r.discount) }, { name: t('Returned', 'ফেরত'), right: true, cell: (r) => cash(r.returned) }, { name: t('Left', 'মোট'), right: true, cell: (r) => <b>{cash(r.net)}</b> }]} /><p className="muted" style={{ marginTop: '.75rem' }}>{t('An online order counts when it is delivered.', 'অনলাইন অর্ডার পৌঁছানোর পর গোনা হয়।')}</p></>}
      {tab === 'categories' && <Table rows={byCategory.data?.items} loading={byCategory.loading} id={(r) => r._id} empty={t('No sales in these days.', 'এই সময়ে বিক্রি নেই।')} columns={[{ name: t('Category', 'ক্যাটাগরি'), main: true, cell: (r) => { const c = names.data?.items.find((x) => x.id === r._id); return c ? t(c.name, c.bn.name) : r._id || t('Removed products', 'মুছে ফেলা পণ্য'); } }, { name: t('Pieces', 'কতটি'), right: true, cell: (r) => num(r.qty) }, { name: t('Money', 'টাকা'), right: true, cell: (r) => cash(r.amount) }, { name: t('Share', 'অংশ'), right: true, cell: (r) => { const all = byCategory.data!.items.reduce((s, x) => s + x.amount, 0); return all ? `${num(Math.round((r.amount / all) * 100))}%` : '—'; } }]} />}
      {tab === 'best' && <Table rows={best.data?.items} loading={best.loading} id={(b) => b._id} empty={t('No sales in these days.', 'এই সময়ে বিক্রি নেই।')} columns={[{ name: t('Piece', 'কাপড়'), main: true, cell: name }, { name: t('Sold', 'কতটি'), right: true, cell: (b) => num(b.qty) }, { name: t('Money', 'টাকা'), right: true, cell: (b) => cash(b.amount) }]} />}
      {tab === 'unsold' && <><p className="muted" style={{ marginBottom: '1rem' }}>{t('In stock, but not sold for 60 days.', 'স্টকে আছে, কিন্তু ৬০ দিনে একটাও বিক্রি হয়নি।')}</p><Table rows={unsold.data?.items} loading={unsold.loading} id={(b) => b.id} empty={t('Everything is selling.', 'সব মালই চলছে।')} columns={[{ name: t('Piece', 'কাপড়'), main: true, cell: name }, { name: t('Left', 'আছে'), right: true, cell: (b) => num(b.stock) }, { name: t('Money tied up', 'আটকে থাকা টাকা'), right: true, cell: (b) => cash(b.value) }]} /></>}
      {tab === 'stock' && stock.data && <div className="tiles"><Tile name={t('Pieces', 'মোট কাপড়')} value={num(stock.data.pieces)} /><Tile name={t('At buying price', 'কেনা দামে')} value={cash(stock.data.value)} /><Tile name={t('At selling price', 'বিক্রির দামে')} value={cash(stock.data.saleValue)} /></div>}
      {[sales, profit, stock].some((x) => x.loading && !x.data) && <p className="empty-note">{t('Loading…', 'আসছে…')}</p>}
    </>
  );
}
