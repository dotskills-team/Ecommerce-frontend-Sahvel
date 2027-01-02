'use client';

import { useState } from 'react';
import { api, useApi } from '../api';
import type { List } from '../types';
import { rights, role, roleRights } from '../words';
import { Badge, Button, Check, Dialog, Field, Form, Head, Select, Table, useAction, useWords } from '../ui/kit';

type Member = { _id: string; name: string; username: string; role: string; active: boolean; permissions?: string[] };
export function Staff() {
  const { t, w } = useWords();
  const [edit, setEdit] = useState<Member | 'new'>();
  const { busy, error, run } = useAction();
  const { data, loading, reload } = useApi<List<Member>>('/admin/staff');
  const m = edit === 'new' ? undefined : edit;
  const [as, setAs] = useState('cashier');
  const [may, setMay] = useState<string[]>([]);
  const begin = (s: Member | 'new') => { const r = s === 'new' ? 'cashier' : s.role; setAs(r); setMay((s !== 'new' && s.permissions) || roleRights[r] || []); setEdit(s); };
  const own = may.length !== roleRights[as]?.length || may.some((x) => !roleRights[as].includes(x));
  return (
    <>
      <Head title={t('Staff', 'স্টাফ')}><Button kind="main" onClick={() => begin('new')}>{t('Add staff', 'স্টাফ যোগ করুন')}</Button></Head>
      <Table rows={data?.items} loading={loading} id={(s) => s._id} onOpen={begin} empty={t('No staff.', 'কোনো স্টাফ নেই।')} columns={[{ name: t('Name', 'নাম'), main: true, cell: (s) => <span>{s.name} {!s.active && <Badge tone="line">{t('Closed', 'বন্ধ')}</Badge>}</span> }, { name: t('Username', 'ইউজারনেম'), cell: (s) => s.username }, { name: t('Role', 'দায়িত্ব'), cell: (s) => <span>{w(role[s.role])}{s.permissions && s.role !== 'owner' && <small>{t('own list of rights', 'আলাদা অনুমতি')}</small>}</span> }]} />
      <div className="panel-card muted" style={{ marginTop: '1rem' }}><p><b>{w(role.cashier)}:</b> {t('sells in the POS, takes returns, collects credit.', 'POS-এ বিক্রি, ফেরত ও বাকির টাকা নেওয়া।')}</p><p><b>{w(role.manager)}:</b> {t('also products, stock, buying, orders, offers, expenses and reports.', 'এর সঙ্গে পণ্য, স্টক, কেনা, অর্ডার, অফার, খরচ ও রিপোর্ট।')}</p><p><b>{w(role.owner)}:</b> {t('everything, also profit, staff and settings.', 'সবকিছু, লাভের হিসাব, স্টাফ ও সেটিংসসহ।')}</p></div>
      {edit && <Dialog title={m?.name ?? t('New staff', 'নতুন স্টাফ')} onClose={() => setEdit(undefined)}><Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={async (v) => {
        const base = { name: v.text('name'), role: as, ...(as !== 'owner' && { permissions: own ? may : null }) };
        if (await run(() => (m ? api('PATCH', `/admin/staff/${m._id}`, { ...base, active: v.on('active'), ...(v.text('password') && { password: v.text('password') }) }) : api('POST', '/admin/staff', { ...base, username: v.text('username'), password: v.text('password') })))) { setEdit(undefined); void reload(); }
      }}>
        <Field label={t('Name', 'নাম')} name="name" defaultValue={m?.name} required autoFocus />{!m && <Field label={t('Username', 'ইউজারনেম')} name="username" required autoCapitalize="none" pattern="[a-zA-Z0-9._\-]{3,30}" autoComplete="off" hint={t('Small English letters and digits', 'ছোট হাতের ইংরেজি অক্ষর ও সংখ্যা')} />}
        <Select label={t('Role', 'দায়িত্ব')} value={as} onChange={(e) => { setAs(e.target.value); setMay(roleRights[e.target.value] ?? []); }}>{Object.keys(role).map((r) => <option key={r} value={r}>{w(role[r])}</option>)}</Select>
        {as !== 'owner' && <fieldset className="field rights"><legend>{t('What this person may do', 'কী কী করতে পারবে')}</legend>{Object.keys(rights).map((r) => <Check key={r} label={w(rights[r])} checked={may.includes(r)} onChange={() => setMay(may.includes(r) ? may.filter((x) => x !== r) : [...may, r])} />)}{own && <Button onClick={() => setMay(roleRights[as])}>{t('Back to the usual for this role', 'এই দায়িত্বের সাধারণ অনুমতিতে ফিরুন')}</Button>}</fieldset>}
        <Field label={m ? t('New password (empty = keep)', 'নতুন পাসওয়ার্ড (খালি রাখলে আগেরটাই)') : t('Password', 'পাসওয়ার্ড')} name="password" type="password" autoComplete="new-password" minLength={10} required={!m} hint={t('At least 10 characters', 'অন্তত ১০ অক্ষর')} />
        {m && <><Check label={t('Can log in', 'লগইন করতে পারবে')} name="active" defaultChecked={m.active} /><p className="muted">{t('Saving logs this person out everywhere.', 'সেভ করলে এই স্টাফ সব জায়গা থেকে লগ আউট হবে।')}</p></>}
      </Form></Dialog>}
    </>
  );
}
