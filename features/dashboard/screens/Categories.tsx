'use client';

import { useState } from 'react';
import { api, useApi } from '../api';
import type { Category, List } from '../types';
import { Badge, Button, Check, Dialog, Field, Form, Head, Table, Thumb, useAction, useWords } from '../ui/kit';
import { PhotoField } from '../ui/PhotoField';

const tints = ['#ecc868', '#f3c9a8', '#ee9f98', '#e2b7b0', '#b5ddd5', '#a5b99d', '#c3ccb4', '#a8bddb'];
const slugOf = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

export function Categories() {
  const { lang, t } = useWords();
  const [edit, setEdit] = useState<Category | 'new'>();
  const { busy, run } = useAction();
  const { data, loading, reload } = useApi<List<Category>>('/admin/catalog/categories');
  const list = data?.items ?? [];
  const move = (at: number, by: number) => run(async () => {
    const next = [...list];
    [next[at], next[at + by]] = [next[at + by], next[at]];
    // every place is written anew, so equal numbers from before cannot mix the order up
    for (const [i, c] of next.entries()) if (c.order !== i + 1) await api('PATCH', `/admin/catalog/categories/${c._id}`, { order: i + 1 });
    await reload();
  }, null);
  return (
    <>
      <Head title={t('Categories', 'ক্যাটাগরি')}><Button kind="main" onClick={() => setEdit('new')}>{t('Add a category', 'ক্যাটাগরি যোগ করুন')}</Button></Head>
      <p className="muted" style={{ marginBottom: '1rem' }}>{t('The website shows them in this order. A change is on the website within a minute.', 'ওয়েবসাইটে এই ক্রমেই দেখা যায়। বদলালে এক মিনিটের মধ্যে ওয়েবসাইটে চলে আসে।')}</p>
      <Table rows={data?.items} loading={loading} id={(c) => c._id} onOpen={setEdit} empty={t('No categories yet.', 'এখনো কোনো ক্যাটাগরি নেই।')} columns={[
        { name: t('Name', 'নাম'), main: true, cell: (c) => <span className="with-photo"><Thumb src={c.cover || undefined} tint={c.tint} /><span>{lang === 'bn' ? c.bn.name : c.name}<small>{lang === 'bn' ? c.name : c.bn.name}</small></span></span> },
        { name: t('In the menu', 'মেনুতে'), cell: (c) => (c.active ? (lang === 'bn' ? c.bn.short : c.short) : <Badge tone="line">{t('Hidden', 'লুকানো')}</Badge>) },
        { name: t('Order', 'ক্রম'), right: true, cell: (c) => { const at = list.indexOf(c); return <span className="row" style={{ justifyContent: 'flex-end' }}><Button disabled={busy || at === 0} onClick={() => move(at, -1)} aria-label={t(`${c.name} up`, `${c.bn.name} উপরে`)}>↑</Button><Button disabled={busy || at === list.length - 1} onClick={() => move(at, 1)} aria-label={t(`${c.name} down`, `${c.bn.name} নিচে`)}>↓</Button></span>; } },
      ]} />
      {edit && <CategoryForm category={edit === 'new' ? undefined : edit} last={Math.max(0, ...list.map((c) => c.order))} onClose={() => setEdit(undefined)} onDone={() => { setEdit(undefined); void reload(); }} />}
    </>
  );
}

function CategoryForm({ category: c, last, onClose, onDone }: { category?: Category; last: number; onClose: () => void; onDone: () => void }) {
  const { t } = useWords();
  const { busy, error, run } = useAction();
  const [cover, setCover] = useState(c?.cover ?? '');
  const [tint, setTint] = useState(c?.tint ?? tints[0]);
  return (
    <Dialog title={c ? t(c.name, c.bn.name) : t('New category', 'নতুন ক্যাটাগরি')} onClose={onClose}>
      <Form save={t('Save', 'সেভ করুন')} busy={busy} error={error} onSave={async (v) => {
        const body = { name: v.text('name'), short: v.text('short') || v.text('name').slice(0, 30), bn: { name: v.text('bnName'), short: v.text('bnShort') || v.text('bnName').slice(0, 30) }, cover, tint, active: v.on('active') };
        if (await run(() => (c ? api('PATCH', `/admin/catalog/categories/${c._id}`, body) : api('POST', '/admin/catalog/categories', { ...body, id: slugOf(body.name) || `c-${Date.now().toString(36)}`, order: Math.min(last + 1, 999) })))) onDone();
      }}>
        <div className="pair"><Field label={t('Name in Bangla', 'বাংলা নাম')} name="bnName" defaultValue={c?.bn.name} required maxLength={60} autoFocus placeholder="পাঞ্জাবি" /><Field label={t('Name in English', 'ইংরেজি নাম')} name="name" defaultValue={c?.name} required maxLength={60} placeholder="Panjabi" /></div>
        <div className="pair"><Field label={t('Short, Bangla', 'মেনুর ছোট নাম, বাংলা')} name="bnShort" defaultValue={c?.bn.short} maxLength={30} hint={t('Empty = the same name', 'খালি = একই নাম')} /><Field label={t('Short, English', 'মেনুর ছোট নাম, ইংরেজি')} name="short" defaultValue={c?.short} maxLength={30} /></div>
        <PhotoField label={t('Photo on the homepage (empty = its first product)', 'হোমপেজের ছবি (খালি রাখলে প্রথম পণ্যের ছবি)')} value={cover} onChange={setCover} tint={tint} />
        <div className="field"><label>{t('Colour', 'রং')}</label><div className="chips">{[...new Set([...tints, tint])].map((x) => <button type="button" key={x} className="swatch" style={{ background: x }} aria-pressed={x === tint} aria-label={x} onClick={() => setTint(x)} />)}</div></div>
        <Check label={t('Show on the website', 'ওয়েবসাইটে দেখান')} name="active" defaultChecked={c?.active ?? true} />
        {c && <p className="muted">{t('A hidden category also hides its products on the website. They can still be sold in the shop.', 'ক্যাটাগরি লুকালে এর পণ্যও ওয়েবসাইটে দেখা যাবে না। দোকানে বিক্রি করা যাবে।')}</p>}
      </Form>
    </Dialog>
  );
}
