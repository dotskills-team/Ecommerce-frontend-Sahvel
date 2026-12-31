'use client';

import { useState } from 'react';
import { api, useApi } from '../api';
import { categories } from '@/lib/categories';
import type { List } from '../types';
import { Badge, Button, Check, Dialog, Field, Form, Head, Select, Table, Tabs, today, useAction, useWords } from '../ui/kit';

type Base = { _id: string; startsAt: string; endsAt: string; active: boolean };
type Coupon = Base & { code: string; type: 'percent' | 'fixed'; value: number; minTotal: number; maxDiscount: number; limit: number; used: number };
type Campaign = Base & { name: string; percent: number; categories: string[]; products: string[] };
/** a day in the shop: from its first to its last moment */
const start = (day: string) => `${day}T00:00:00+06:00`;
const end = (day: string) => `${day}T23:59:59+06:00`;

export function Offers() {
  const { t, cash, num, date } = useWords();
  const [tab, setTab] = useState<'campaigns' | 'coupons'>('campaigns');
  const [adding, setAdding] = useState(false);
  const { busy, error, run } = useAction();
  const sales = useApi<List<Campaign>>('/admin/offers/campaigns');
  const coupons = useApi<List<Coupon>>('/admin/offers/coupons');
  const state = (o: Base) => { const now = Date.now(); return !o.active ? <Badge tone="line">{t('Stopped', 'বন্ধ')}</Badge> : new Date(o.endsAt).getTime() < now ? <Badge tone="line">{t('Over', 'শেষ')}</Badge> : new Date(o.startsAt).getTime() > now ? <Badge>{t('Starts later', 'পরে শুরু')}</Badge> : <Badge tone="dark">{t('Running', 'চলছে')}</Badge>; };
  const flip = (kind: string, o: Base, again: () => void) => <Button disabled={busy} onClick={() => run(async () => { await api('PATCH', `/admin/offers/${kind}/${o._id}`, { active: !o.active }); again(); })}>{o.active ? t('Stop', 'বন্ধ করুন') : t('Start again', 'আবার চালু')}</Button>;
  const days = <div className="pair"><Field label={t('First day', 'শুরুর দিন')} name="from" type="date" defaultValue={today()} required /><Field label={t('Last day', 'শেষ দিন')} name="to" type="date" defaultValue={today(-7)} required /></div>;
  return (
    <>
      <Head title={t('Offers', 'অফার ও কুপন')}><Button kind="main" onClick={() => setAdding(true)}>{tab === 'coupons' ? t('New coupon', 'নতুন কুপন') : t('New sale', 'নতুন সেল')}</Button></Head>
      <Tabs value={tab} onChange={setTab} items={[['campaigns', t('Sales', 'সেল')], ['coupons', t('Coupons', 'কুপন')]]} />
      {tab === 'campaigns' ? <Table rows={sales.data?.items} loading={sales.loading} id={(c) => c._id} empty={t('No sales yet. A sale lowers prices on the website and in the shop at once.', 'এখনো কোনো সেল নেই। সেল দিলে ওয়েবসাইট ও দোকানে একসঙ্গে দাম কমবে।')} columns={[
        { name: t('Name', 'নাম'), main: true, cell: (c) => c.name }, { name: t('Discount', 'ছাড়'), cell: (c) => `${num(c.percent)}%` },
        { name: t('On', 'কোনগুলোতে'), cell: (c) => (c.categories.length ? c.categories.map((id) => { const x = categories.find((k) => k.id === id); return x ? t<string>(x.short, x.bn.short) : id; }).join(', ') : t('Everything', 'সব কাপড়')) },
        { name: t('Days', 'সময়'), cell: (c) => `${date(c.startsAt)} – ${date(c.endsAt)}` }, { name: t('State', 'অবস্থা'), cell: state }, { name: '', right: true, cell: (c) => flip('campaigns', c, sales.reload) },
      ]} /> : <Table rows={coupons.data?.items} loading={coupons.loading} id={(c) => c._id} empty={t('No coupons yet.', 'এখনো কোনো কুপন নেই।')} columns={[
        { name: t('Code', 'কোড'), main: true, cell: (c) => c.code }, { name: t('Discount', 'ছাড়'), cell: (c) => <span>{c.type === 'fixed' ? cash(c.value) : `${num(c.value)}%`}{c.minTotal > 0 && <small>{t(`from ${cash(c.minTotal)}`, `কমপক্ষে ${cash(c.minTotal)} কিনলে`)}</small>}</span> },
        { name: t('Used', 'ব্যবহার'), cell: (c) => `${num(c.used)}${c.limit ? ` / ${num(c.limit)}` : ''}` }, { name: t('Days', 'সময়'), cell: (c) => `${date(c.startsAt)} – ${date(c.endsAt)}` }, { name: t('State', 'অবস্থা'), cell: state }, { name: '', right: true, cell: (c) => flip('coupons', c, coupons.reload) },
      ]} />}
      {adding && (tab === 'campaigns' ? (
        <Dialog title={t('New sale', 'নতুন সেল')} onClose={() => setAdding(false)}><Form save={t('Start the sale', 'সেল চালু করুন')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/admin/offers/campaigns', { name: v.text('name'), percent: v.num('percent'), categories: categories.map((c) => c.id).filter((id) => v.on(id)), startsAt: start(v.text('from')), endsAt: end(v.text('to')) }))) { setAdding(false); void sales.reload(); } }}>
          <div className="pair"><Field label={t('Name', 'নাম')} name="name" required autoFocus placeholder={t('Winter sale', 'শীতের সেল')} /><Field label={t('Discount (%)', 'ছাড় (%)')} name="percent" type="number" min={1} max={90} required /></div>
          <div className="field"><label>{t('On which clothes (none = everything)', 'কোন কাপড়ে (কিছু না বাছলে সব কাপড়ে)')}</label><div className="row">{categories.map((c) => <Check key={c.id} name={c.id} label={t<string>(c.short, c.bn.short)} />)}</div></div>{days}</Form></Dialog>
      ) : (
        <Dialog title={t('New coupon', 'নতুন কুপন')} onClose={() => setAdding(false)}><Form save={t('Make the coupon', 'কুপন বানান')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/admin/offers/coupons', { code: v.text('code'), type: v.text('type'), value: v.num('value'), minTotal: v.num('min'), maxDiscount: v.num('max'), limit: v.num('limit'), startsAt: start(v.text('from')), endsAt: end(v.text('to')) }))) { setAdding(false); void coupons.reload(); } }}>
          <div className="pair"><Field label={t('Code', 'কোড')} name="code" required autoFocus pattern="[A-Za-z0-9\-]{3,20}" placeholder="EID10" hint={t('English letters and digits', 'ইংরেজি অক্ষর ও সংখ্যা')} /><Select label={t('Kind', 'ধরন')} name="type"><option value="percent">{t('Percent', 'শতকরা (%)')}</option><option value="fixed">{t('Taka', 'টাকা')}</option></Select><Field label={t('How much', 'কত')} name="value" type="number" min={1} required /></div>
          <div className="pair"><Field label={t('Smallest bill', 'কমপক্ষে কত টাকার কেনায়')} name="min" type="number" min={0} defaultValue={0} /><Field label={t('Largest discount', 'সর্বোচ্চ ছাড় (টাকা)')} name="max" type="number" min={0} defaultValue={0} hint={t('0 = no maximum', '০ = সীমা নেই')} /><Field label={t('How many times', 'কতবার চলবে')} name="limit" type="number" min={0} defaultValue={0} hint={t('0 = no limit', '০ = সীমা নেই')} /></div>{days}</Form></Dialog>
      ))}
    </>
  );
}
