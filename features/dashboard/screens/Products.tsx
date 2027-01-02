'use client';

import { useState } from 'react';
import { photo } from '@/lib/asset';
import { api, newKey, query, useApi, useSlow } from '../api';
import type { Category, List, Page, StockProduct, Variant } from '../types';
import { Badge, Button, Check, Dialog, Field, Head, Pager, Select, Switch, Table, Thumb, useAction, useWords } from '../ui/kit';
import { uploadPhoto } from '../ui/PhotoField';
import { ImportProducts } from '../ui/ImportProducts';
import { Barcode } from '../ui/Barcode';
import { Printable } from '../ui/Print';

const tints = ['#ecc868', '#f3c9a8', '#ee9f98', '#e2b7b0', '#b5ddd5', '#a5b99d', '#c3ccb4', '#a8bddb'];
const commonSizes = ['S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', '38', '40', '42', '44'];

export function Products() {
  const { lang, t, cash, num } = useWords();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [show, setShow] = useState<keyof typeof shown>('sale');
  const { busy, run } = useAction();
  const [page, setPage] = useState(1);
  const [edit, setEdit] = useState<StockProduct | 'new'>();
  const [importing, setImporting] = useState(false);
  const [labels, setLabels] = useState<StockProduct>();
  const { data: cats } = useApi<List<Category>>('/admin/catalog/categories');
  const { data, loading, reload } = useApi<Page<StockProduct>>(`/admin/catalog/products${query({ q: useSlow(q), category, ...shown[show], page })}`);
  const catName = (id: string) => { const c = cats?.items.find((x) => x._id === id); return c ? (lang === 'bn' ? c.bn.short : c.short) : id; };
  return (
    <>
      <Head title={t('Products', 'পণ্য')}><Button onClick={() => setImporting(true)}>{t('From Excel', 'Excel থেকে তুলুন')}</Button><Button kind="main" onClick={() => setEdit('new')}>{t('Add a product', 'নতুন পণ্য যোগ করুন')}</Button></Head>
      <div className="filters-row">
        <Field className="grow" label={t('Search', 'খুঁজুন')} type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={t('Name or barcode', 'নাম বা বারকোড')} />
        <Select label={t('Category', 'ক্যাটাগরি')} value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}><option value="">{t('All', 'সব')}</option>{cats?.items.map((c) => <option key={c._id} value={c._id}>{lang === 'bn' ? c.bn.name : c.name}</option>)}</Select>
        <Select label={t('Show', 'কোনগুলো')} value={show} onChange={(e) => { setShow(e.target.value as keyof typeof shown); setPage(1); }}><option value="sale">{t('On sale', 'বিক্রি হচ্ছে')}</option><option value="web">{t('On the website', 'ওয়েবসাইটে আছে')}</option><option value="shop">{t('Only in the shop', 'শুধু দোকানে')}</option><option value="off">{t('Not sold', 'বিক্রি বন্ধ')}</option><option value="all">{t('All', 'সব')}</option></Select>
      </div>
      <Table rows={data?.items} loading={loading} id={(p) => p._id} onOpen={setEdit} empty={t('No products found.', 'কোনো পণ্য পাওয়া যায়নি।')} columns={[
        { name: t('Product', 'পণ্য'), main: true, cell: (p) => <span className="with-photo"><Thumb src={p.photos[0]} tint={p.tint} /><span>{lang === 'bn' ? p.bn.name : p.name}<small>{catName(p.category)}</small></span></span> },
        { name: t('Price', 'দাম'), right: true, cell: (p) => cash(p.price) },
        { name: t('Bought for', 'কেনা দাম'), right: true, cell: (p) => (p.cost ? cash(p.cost) : <span className="red">{t('not set', 'দেওয়া নেই')}</span>) },
        { name: t('Stock', 'স্টক'), right: true, cell: (p) => { const n = p.variants.reduce((s, v) => s + v.stock, 0); return n ? num(n) : <Badge tone="red">{t('Sold out', 'শেষ')}</Badge>; } },
        { name: t('Website', 'ওয়েবসাইট'), cell: (p) => <Website product={p} busy={busy} onChange={(online) => run(async () => { await api('PATCH', `/admin/catalog/products/${p._id}`, { online }); await reload(); }, online ? t('Now on the website', 'ওয়েবসাইটে চালু হয়েছে') : t('Taken off the website', 'ওয়েবসাইট থেকে সরানো হয়েছে'))} /> },
        { name: '', right: true, cell: (p) => <Button onClick={() => setLabels(p)}>{t('Labels', 'লেবেল')}</Button> },
      ]} />
      <Pager data={data} onPage={setPage} />
      {edit && <ProductForm product={edit === 'new' ? undefined : edit} categories={cats?.items ?? []} onClose={() => setEdit(undefined)} onSaved={() => { setEdit(undefined); void reload(); }} />}
      {importing && cats && <ImportProducts categories={cats.items} onClose={() => setImporting(false)} onDone={() => { setImporting(false); void reload(); }} />}
      {labels && <Labels product={labels} onClose={() => setLabels(undefined)} />}
    </>
  );
}

/** Which products each choice of the list asks for. */
const shown = { sale: { active: 'true' }, web: { online: 'true' }, shop: { active: 'true', online: 'false' }, off: { active: 'false' }, all: {} };

/** On or off for the website alone. When something else keeps the piece off the website, it says what. */
function Website({ product: p, busy, onChange }: { product: StockProduct; busy: boolean; onChange: (online: boolean) => void }) {
  const { lang, t } = useWords();
  const why = !p.active ? t('Not sold', 'বিক্রি বন্ধ') : !p.photos.length ? t('No photo', 'ছবি নেই') : '';
  const on = !why && p.online !== false;
  return <Switch on={on} disabled={busy || !!why} onClick={() => onChange(!on)} label={t(`${p.name} on the website`, `ওয়েবসাইটে ${lang === 'bn' ? p.bn.name : p.name}`)} text={why || (on ? t('On', 'চালু') : t('Off', 'বন্ধ'))} />;
}

const slugOf = (name: string) => name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48).replace(/-$/, '');
type Row = Partial<Variant> & { size: string; first?: string };

function ProductForm({ product, categories, onClose, onSaved }: { product?: StockProduct; categories: Category[]; onClose: () => void; onSaved: () => void }) {
  const { lang, t, num } = useWords();
  const { busy, error, run, setError } = useAction();
  const [photos, setPhotos] = useState(product?.photos ?? []);
  const [tint, setTint] = useState(product?.tint ?? tints[0]);
  const [rows, setRows] = useState<Row[]>(product?.variants ?? []);
  const [other, setOther] = useState('');
  const [loading, setLoading] = useState(false);
  const patch = (size: string, part: Partial<Row>) => setRows(rows.map((r) => (r.size === size ? { ...r, ...part } : r)));
  const toggle = (size: string) => setRows(rows.some((r) => r.size === size) ? rows.filter((r) => r.size !== size) : [...rows, { size }]);
  const upload = async (files: FileList | null) => {
    setLoading(true);
    await run(async () => {
      for (const file of [...(files ?? [])]) {
        const url = await uploadPhoto(file);
        setPhotos((p) => [...p, url].slice(0, 10));
      }
    }, null);
    setLoading(false);
  };
  const save = (data: FormData) => {
    const text = (n: string) => String(data.get(n) ?? '').trim();
    if (!rows.length) return setError(t('Choose at least one size.', 'অন্তত একটা সাইজ বেছে নিন।'));
    if (!photos.length && data.has('active') && data.has('online')) return setError(t('Add a photo, or take the tick off "Show on the website".', 'একটা ছবি দিন, অথবা "ওয়েবসাইটে দেখাবে" টিকটা তুলে দিন।'));
    const body = {
      category: text('category'), name: text('name'), detail: text('detail'), fabric: text('fabric'), colour: text('colour'),
      bn: { name: text('bnName'), detail: text('bnDetail'), fabric: text('bnFabric'), colour: text('bnColour') },
      price: Number(text('price')), ...(text('cost') && { cost: Number(text('cost')) }), photos, tint, active: data.has('active'), online: data.has('online'),
      variants: rows.map((r) => ({ size: r.size, ...(r.barcode && { barcode: r.barcode }), low: Number(r.low ?? 2) })),
    };
    return run(async () => {
      if (product) await api('PATCH', `/admin/catalog/products/${product._id}`, body);
      else {
        const id = `${slugOf(body.name) || 'item'}-${Date.now().toString(36).slice(-4)}`;
        await api('POST', '/admin/catalog/products', { id, ...body });
        for (const r of rows) if (Number(r.first) > 0) await api('POST', '/admin/stock/adjust', { clientKey: newKey(), productId: id, size: r.size, reason: 'opening', qty: Number(r.first) });
      }
      onSaved();
    });
  };
  return (
    <Dialog title={product ? (lang === 'bn' ? product.bn.name : product.name) : t('New product', 'নতুন পণ্য')} onClose={onClose} wide>
      <form className="form" onSubmit={(e) => { e.preventDefault(); void save(new FormData(e.currentTarget)); }}>
        <div className="field"><label>{t('Photos (the first is the main one)', 'ছবি (প্রথমটা মূল ছবি)')}</label>
          <div className="photos">
            {photos.map((p, i) => <span key={p} className="photo-box" style={{ background: tint }}><img src={photo(p)} alt={t(`Photo ${i + 1}`, `ছবি ${num(i + 1)}`)} /><Button onClick={() => setPhotos(photos.filter((x) => x !== p))} aria-label={t('Remove photo', 'ছবি বাদ দিন')}>✕</Button>{i > 0 && <Button style={{ top: 'auto', bottom: '.25rem' }} onClick={() => setPhotos([p, ...photos.filter((x) => x !== p)])}>{t('Make main', 'মূল ছবি')}</Button>}</span>)}
            <label className="photo-box photo-add">{loading ? t('Uploading…', 'উঠছে…') : t('+ Photo', '+ ছবি')}<input className="sr" type="file" accept="image/*" multiple disabled={loading} onChange={(e) => { void upload(e.target.files); e.target.value = ''; }} /></label>
          </div>
          <small>{t('Photos without a background look best on the website.', 'ব্যাকগ্রাউন্ড ছাড়া ছবি ওয়েবসাইটে সবচেয়ে সুন্দর দেখায়।')}</small>
        </div>
        <div className="field"><label>{t('Colour behind the photo', 'ছবির পেছনের রং')}</label><div className="chips">{[...new Set([...tints, tint])].map((c) => <button type="button" key={c} className="swatch" style={{ background: c }} aria-pressed={c === tint} aria-label={c} onClick={() => setTint(c)} />)}</div></div>
        <div className="pair"><Field label={t('Name in Bangla', 'বাংলা নাম')} name="bnName" defaultValue={product?.bn.name} required /><Field label={t('Name in English', 'ইংরেজি নাম')} name="name" defaultValue={product?.name} required /></div>
        <div className="pair">
          <Select label={t('Category', 'ক্যাটাগরি')} name="category" defaultValue={product?.category} required>{categories.map((c) => <option key={c._id} value={c._id}>{lang === 'bn' ? c.bn.name : c.name}</option>)}</Select>
          <Field label={t('Selling price (taka)', 'বিক্রির দাম (টাকা)')} name="price" type="number" min={1} defaultValue={product?.price} required />
          <Field label={t('Buying price (taka)', 'কেনা দাম (টাকা)')} name="cost" type="number" min={0} defaultValue={product?.cost || ''} hint={t('Only for the profit report. Customers never see it.', 'লাভের হিসাবের জন্য। কাস্টমার এটা দেখে না।')} />
        </div>
        <div className="field"><label>{t('Sizes', 'সাইজ')}</label>
          <div className="chips">{[...new Set([...commonSizes, ...rows.map((r) => r.size)])].map((s) => { const row = rows.find((r) => r.size === s); return <button type="button" key={s} className="chip" aria-pressed={!!row} disabled={!!row?.stock} title={row?.stock ? t('Still in stock', 'স্টক আছে') : undefined} style={row?.stock ? { background: 'var(--ink)', color: '#fff', textDecoration: 'none' } : undefined} onClick={() => toggle(s)}>{s}</button>; })}</div>
          <div className="row" style={{ marginTop: '.5rem' }}><Field label={t('Another size', 'অন্য সাইজ')} value={other} maxLength={12} onChange={(e) => setOther(e.target.value)} /><Button disabled={!other.trim()} onClick={() => { if (!rows.some((r) => r.size === other.trim())) toggle(other.trim()); setOther(''); }}>{t('Add', 'যোগ করুন')}</Button></div>
        </div>
        {rows.length > 0 && (
          <div className="table sizes-table"><table>
            <thead><tr><th>{t('Size', 'সাইজ')}</th><th>{product ? t('In stock', 'স্টকে আছে') : t('How many now', 'এখন কতটি আছে')}</th><th>{t('Barcode (empty = made for you)', 'বারকোড (খালি রাখলে নিজে তৈরি হবে)')}</th><th>{t('Warn at', 'কতটিতে সতর্ক করবে')}</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.size}>
                <td className="main-cell"><b>{r.size}</b></td>
                <td data-name={t('Stock', 'স্টক')}>{product ? num(r.stock ?? 0) : <input type="number" min={0} value={r.first ?? ''} aria-label={t(`Pieces, size ${r.size}`, `কতটি, সাইজ ${r.size}`)} onChange={(e) => patch(r.size, { first: e.target.value })} />}</td>
                <td data-name={t('Barcode', 'বারকোড')}><input value={r.barcode ?? ''} pattern="[A-Za-z0-9\-]{4,30}" aria-label={t(`Barcode, size ${r.size}`, `বারকোড, সাইজ ${r.size}`)} onChange={(e) => patch(r.size, { barcode: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()} /></td>
                <td data-name={t('Warn at', 'সতর্ক')}><input type="number" min={0} value={r.low ?? 2} aria-label={t(`Warn at, size ${r.size}`, `সতর্ক, সাইজ ${r.size}`)} onChange={(e) => patch(r.size, { low: Number(e.target.value) })} /></td>
              </tr>))}</tbody>
          </table></div>
        )}
        {product && <small className="muted">{t('To change the stock, use the Stock page.', 'স্টক বদলাতে "স্টক" পেজে যান।')}</small>}
        <div className="pair"><Field label={t('Fabric in Bangla', 'কাপড়ের ধরন, বাংলা')} name="bnFabric" defaultValue={product?.bn.fabric} placeholder="সুতি" /><Field label={t('Fabric in English', 'কাপড়ের ধরন, ইংরেজি')} name="fabric" defaultValue={product?.fabric} placeholder="Cotton" /></div>
        <div className="pair"><Field label={t('Colour in Bangla', 'রং, বাংলা')} name="bnColour" defaultValue={product?.bn.colour} /><Field label={t('Colour in English', 'রং, ইংরেজি')} name="colour" defaultValue={product?.colour} /></div>
        <div className="pair"><Field as="textarea" label={t('Description in Bangla', 'বর্ণনা, বাংলা')} name="bnDetail" defaultValue={product?.bn.detail} /><Field as="textarea" label={t('Description in English', 'বর্ণনা, ইংরেজি')} name="detail" defaultValue={product?.detail} /></div>
        <div className="stack" style={{ gap: 0 }}>
          <Check label={t('On sale: off = not in the shop and not on the website', 'বিক্রি হচ্ছে (টিক তুললে দোকান ও ওয়েবসাইট দুটোতেই বন্ধ)')} name="active" defaultChecked={product?.active ?? true} />
          <Check label={t('Show on the website: off = only sold in the shop', 'ওয়েবসাইটে দেখাবে (টিক তুললে শুধু দোকানে বিক্রি হবে)')} name="online" defaultChecked={product?.online ?? true} />
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <Button kind="main" type="submit" disabled={busy}>{busy ? t('Saving…', 'সেভ হচ্ছে…') : t('Save', 'সেভ করুন')}</Button>
      </form>
    </Dialog>
  );
}

function Labels({ product, onClose }: { product: StockProduct; onClose: () => void }) {
  const { lang, t, cash } = useWords();
  const [counts, setCounts] = useState<Record<string, number>>(Object.fromEntries(product.variants.map((v) => [v.size, Math.min(v.stock, 50)])));
  const list = product.variants.flatMap((v) => Array.from({ length: counts[v.size] ?? 0 }, (_, i) => ({ ...v, key: v.size + i })));
  return (
    <Dialog title={t('Barcode labels', 'বারকোড লেবেল')} onClose={onClose} wide>
      <p className="muted">{t('Labels are 38 × 25 mm.', 'লেবেলের মাপ ৩৮ × ২৫ মিমি।')}</p>
      <div className="row">{product.variants.map((v) => <Field key={v.size} label={`${t('Size', 'সাইজ')} ${v.size}`} type="number" min={0} max={200} style={{ width: '6rem' }} value={counts[v.size]} onChange={(e) => setCounts({ ...counts, [v.size]: Math.min(200, Math.max(0, Number(e.target.value))) })} />)}</div>
      {list.length > 0 ? <Printable><div className="labels">{list.map((v) => <div className="label" key={v.key}><span>{lang === 'bn' ? product.bn.name : product.name}</span><Barcode code={v.barcode} /><span>{v.barcode}</span><b>{v.size}, {cash(product.price)}</b></div>)}</div></Printable> : <p className="empty-note">{t('Write how many labels you need.', 'কয়টা লেবেল লাগবে লিখুন।')}</p>}
    </Dialog>
  );
}
