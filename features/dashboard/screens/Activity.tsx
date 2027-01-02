'use client';

import { useState } from 'react';
import { query, useApi } from '../api';
import type { List, Page, Words } from '../types';
import { anyDay, Dates, Head, inOrder, Pager, Select, Table, useWords } from '../ui/kit';

type Entry = { _id: string; at: string; staffName: string; action: string; target?: string; data?: Record<string, unknown> };
const parts: Record<string, Words> = {
  auth: { en: 'Account', bn: 'অ্যাকাউন্ট' }, product: { en: 'Product', bn: 'পণ্য' }, category: { en: 'Category', bn: 'ক্যাটাগরি' }, stock: { en: 'Stock', bn: 'স্টক' }, order: { en: 'Order', bn: 'অর্ডার' }, return: { en: 'Return', bn: 'ফেরত' }, customer: { en: 'Customer', bn: 'কাস্টমার' }, supplier: { en: 'Supplier', bn: 'সাপ্লায়ার' }, purchase: { en: 'Buying', bn: 'কেনা' },
  expense: { en: 'Expense', bn: 'খরচ' }, coupon: { en: 'Coupon', bn: 'কুপন' }, campaign: { en: 'Sale', bn: 'সেল' }, review: { en: 'Review', bn: 'রিভিউ' }, staff: { en: 'Staff', bn: 'স্টাফ' }, settings: { en: 'Settings', bn: 'সেটিংস' }, shift: { en: 'Till', bn: 'ক্যাশ' }, drawer: { en: 'Drawer', bn: 'ড্রয়ার' }, backup: { en: 'Backup', bn: 'ব্যাকআপ' },
};
const acts: Record<string, Words> = {
  login: { en: 'logged in', bn: 'লগইন' }, password: { en: 'password changed', bn: 'পাসওয়ার্ড বদল' }, create: { en: 'added', bn: 'যোগ' }, update: { en: 'changed', bn: 'বদল' }, open: { en: 'opened', bn: 'খোলা' }, close: { en: 'closed', bn: 'বন্ধ' }, in: { en: 'cash in', bn: 'টাকা ঢোকানো' }, out: { en: 'cash out', bn: 'টাকা তোলা' }, void: { en: 'crossed out', bn: 'বাতিল' }, settle: { en: 'money received', bn: 'টাকা জমা' }, pay: { en: 'paid', bn: 'টাকা দেওয়া' }, 'due-paid': { en: 'credit paid back', bn: 'বাকি শোধ' },
  edit: { en: 'corrected', bn: 'সংশোধন' }, import: { en: 'added from a list', bn: 'তালিকা থেকে যোগ' }, export: { en: 'Excel file taken', bn: 'Excel ফাইল নেওয়া' }, download: { en: 'downloaded', bn: 'ডাউনলোড' },
  opening: { en: 'opening', bn: 'শুরুর স্টক' }, count: { en: 'counted', bn: 'গুনে ঠিক' }, damaged: { en: 'damaged', bn: 'নষ্ট' }, lost: { en: 'lost', bn: 'হারানো' }, found: { en: 'found', bn: 'পাওয়া গেছে' }, purchase: { en: 'new goods', bn: 'নতুন মাল' }, return: { en: 'returned', bn: 'ফেরত' }, shown: { en: 'shown', bn: 'দেখানো' }, hidden: { en: 'hidden', bn: 'লুকানো' },
  confirmed: { en: 'confirmed', bn: 'নিশ্চিত' }, packed: { en: 'packed', bn: 'প্যাক' }, shipped: { en: 'sent', bn: 'পাঠানো' }, delivered: { en: 'delivered', bn: 'পৌঁছেছে' }, cancelled: { en: 'cancelled', bn: 'বাতিল' }, refused: { en: 'came back', bn: 'ফেরত এসেছে' },
};
/** the details worth reading in a list */
const detail = (d?: Record<string, unknown>) => (d ? ['size', 'change', 'price', 'priceBefore', 'cost', 'amount', 'totalBefore', 'total', 'difference', 'note'].filter((k) => d[k] !== undefined && d[k] !== '').map((k) => `${k}: ${String(d[k])}`).join(', ') : '');

export function Activity() {
  const { t, w, time } = useWords();
  const [days, setDays] = useState(anyDay);
  const [staff, setStaff] = useState('');
  const people = useApi<List<{ _id: string; name: string }>>('/admin/staff');
  const [page, setPage] = useState(1);
  const { data, loading } = useApi<Page<Entry>>(`/admin/audit${query({ staff, ...inOrder(days), page })}`);
  const say = (a: string) => { const [x, y] = a.split('.'); return `${w(parts[x]) || x}: ${w(acts[y]) || y}`; };
  return (
    <>
      <Head title={t('Who did what', 'কে কী করেছে')} />
      <div className="filters-row"><Select label={t('Who', 'কে')} value={staff} onChange={(e) => { setStaff(e.target.value); setPage(1); }}><option value="">{t('Everyone', 'সবাই')}</option>{people.data?.items.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</Select><Dates value={days} onChange={(d) => { setDays(d); setPage(1); }} /></div>
      <Table rows={data?.items} loading={loading} id={(e) => e._id} empty={t('Nothing yet.', 'এখনো কিছু নেই।')} columns={[{ name: t('What', 'কী'), main: true, cell: (e) => say(e.action) }, { name: t('Who', 'কে'), cell: (e) => e.staffName }, { name: t('Time', 'সময়'), cell: (e) => time(e.at) }, { name: t('Details', 'বিস্তারিত'), cell: (e) => <span>{e.target && !/^[0-9a-f]{24}$/.test(e.target) && e.target}<small>{detail(e.data)}</small></span> }]} />
      <Pager data={data} onPage={setPage} />
    </>
  );
}
