'use client';

import { useMemo, useState } from 'react';
import { api, newKey } from '../api';
import type { Category } from '../types';
import { Button, Dialog, Field, Table, useAction, useWords } from './kit';

type Item = { name: string; bnName: string; category: string; price: number; cost: number; sizes: { size: string; qty: number }[]; fabric: string; bnFabric: string };
type Row = { line: number; item: Item; problem?: string };
const MAX = 500;
const heads = ['Bangla name', 'English name', 'Category', 'Selling price', 'Buying price', 'Sizes', 'Fabric (Bangla)', 'Fabric (English)'];
const plain = (s: string) => s.trim().toLowerCase();
/** Bangla digits and "1,200" become plain numbers. */
const number = (s: string) => { const x = s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[,৳\s]/g, ''); return x === '' ? 0 : Number(x); };

/** Cells copied from Excel (tabs) or a CSV file (commas); a cell in quotes may hold commas and new lines. */
export function readCells(raw: string): string[][] {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const first = text.split('\n', 1)[0];
  const mark = first.includes('\t') ? '\t' : first.includes(';') && !first.includes(',') ? ';' : ',';
  const rows: string[][] = [[]];
  let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (c === '"' && !cell) quoted = true;
    else if (c === mark || c === '\n') { rows.at(-1)!.push(cell.trim()); cell = ''; if (c === '\n') rows.push([]); }
    else cell += c;
  }
  rows.at(-1)!.push(cell.trim());
  return rows;
}

/** "M:5, L:3" or "M=5 L=3"; a size without a number has no stock yet. */
const readSizes = (s: string) => s.split(/[,;\n]+|(?<=[0-9০-৯])\s+(?![:=])/).map((x) => x.trim()).filter(Boolean).map((x) => { const [size, qty = ''] = x.split(/\s*[:=]\s*/); return { size: size.toUpperCase(), qty: number(qty) }; });

export function ImportProducts({ categories, onClose, onDone }: { categories: Category[]; onClose: () => void; onDone: () => void }) {
  const { lang, t, cash, num } = useWords();
  const { busy, error, run } = useAction();
  const [key, setKey] = useState(newKey);
  const [text, setText] = useState('');
  const rows = useMemo<Row[]>(() => {
    const known = new Set(categories.flatMap((c) => [c._id, c.name, c.short, c.bn.name, c.bn.short].map(plain)));
    return readCells(text).map((cells, i) => ({ cells, line: i + 1 }))
      .filter(({ cells, line }) => cells.some(Boolean) && !(line === 1 && Number.isNaN(number(cells[3] ?? ''))))
      .map(({ cells, line }) => {
        const [bnName = '', name = '', category = '', price = '', cost = '', sizes = '', bnFabric = '', fabric = ''] = cells;
        const item: Item = { name: name || bnName, bnName: bnName || name, category, price: number(price), cost: number(cost), sizes: readSizes(sizes), fabric: fabric || bnFabric, bnFabric: bnFabric || fabric };
        const whole = (n: number, least: number) => Number.isInteger(n) && n >= least;
        const problem = !item.name ? t('No name', 'নাম নেই')
          : !known.has(plain(category)) ? t(`No such category: ${category || '(empty)'}`, `এই ক্যাটাগরি নেই: ${category || '(খালি)'}`)
          : !whole(item.price, 1) ? t('The selling price is wrong', 'বিক্রির দাম ঠিক নেই')
          : !whole(item.cost, 0) ? t('The buying price is wrong', 'কেনা দাম ঠিক নেই')
          : !item.sizes.length ? t('No sizes', 'সাইজ নেই')
          : item.sizes.some((s) => !whole(s.qty, 0) || s.size.length > 12 || !s.size) ? t('Write sizes like M:5, L:3', 'সাইজ লিখুন এভাবে: M:5, L:3')
          : new Set(item.sizes.map((s) => s.size)).size < item.sizes.length ? t('A size is there twice', 'একটা সাইজ দুবার আছে')
          : item.name.length > 120 || item.bnName.length > 120 ? t('The name is too long', 'নাম বেশি বড়') : undefined;
        return { line, item, problem };
      });
  }, [text, categories, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const wrong = rows.filter((r) => r.problem);
  const pieces = rows.reduce((s, r) => s + r.item.sizes.reduce((n, x) => n + (x.qty || 0), 0), 0);
  const change = (s: string) => { setText(s); setKey(newKey()); };
  const sample = () => {
    const c = categories[0];
    const lines = [heads, ['সাদা শার্ট', 'White Shirt', c?.bn.name ?? '', '1200', '800', 'M:5, L:3, XL:2', 'সুতি', 'Cotton']];
    const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.map((l) => l.map((x) => `"${x}"`).join(',')).join('\r\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'products.csv' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <Dialog title={t('Add many products from Excel', 'Excel থেকে একসঙ্গে অনেক পণ্য')} onClose={onClose} wide>
      <ol className="steps">
        <li>{t('Take the sample file and fill it in with Excel, one product per row.', 'নমুনা ফাইলটা নিয়ে Excel-এ খুলুন, এক সারিতে একটা পণ্য লিখুন।')}</li>
        <li>{t('Select the rows in Excel, copy them, and paste them in the box below. Or save as CSV and choose the file.', 'Excel-এর সারিগুলো কপি করে নিচের ঘরে পেস্ট করুন। অথবা CSV হিসেবে সেভ করে ফাইলটা বেছে নিন।')}</li>
        <li>{t('Write sizes with their stock like M:5, L:3.', 'সাইজ ও স্টক লিখুন এভাবে: M:5, L:3')}</li>
      </ol>
      <p className="muted">{t('New products are sold in the shop at once. They show on the website when you add a photo.', 'নতুন পণ্য সঙ্গে সঙ্গে দোকানে বিক্রি করা যাবে। ছবি দিলে তবেই ওয়েবসাইটে দেখা যাবে।')}</p>
      <div className="row"><Button onClick={sample}>{t('Sample file', 'নমুনা ফাইল')}</Button><label className="btn">{t('Choose a CSV file', 'CSV ফাইল বেছে নিন')}<input className="sr" type="file" accept=".csv,text/csv,text/plain" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) change(await f.text()); }} /></label></div>
      <Field as="textarea" label={t('Paste here', 'এখানে পেস্ট করুন')} value={text} onChange={(e) => change(e.target.value)} />
      {rows.length > 0 && <>
        <p><b>{t(`${rows.length} products, ${pieces} pieces`, `${num(rows.length)}টি পণ্য, ${num(pieces)}টি কাপড়`)}</b>{wrong.length > 0 && <b className="red">. {t(`${wrong.length} rows need correcting`, `${num(wrong.length)}টি সারি ঠিক করতে হবে`)}</b>}</p>
        <Table rows={[...wrong, ...rows.filter((r) => !r.problem)].slice(0, 50)} id={(r) => String(r.line)} empty="" columns={[
          { name: t('Row', 'সারি'), cell: (r) => num(r.line) },
          { name: t('Product', 'পণ্য'), main: true, cell: (r) => <span>{lang === 'bn' ? r.item.bnName : r.item.name}{r.problem ? <small className="red">{r.problem}</small> : <small>{r.item.category}</small>}</span> },
          { name: t('Price', 'দাম'), right: true, cell: (r) => (r.item.price ? cash(r.item.price) : '—') },
          { name: t('Bought for', 'কেনা দাম'), right: true, cell: (r) => (r.item.cost ? cash(r.item.cost) : '—') },
          { name: t('Sizes', 'সাইজ'), cell: (r) => r.item.sizes.map((s) => `${s.size}: ${num(s.qty || 0)}`).join(', ') },
        ]} />
        {rows.length > 50 && <p className="muted">{t('Only the first 50 are shown.', 'প্রথম ৫০টা দেখানো হচ্ছে।')}</p>}
      </>}
      {rows.length > MAX && <p className="error">{t(`At most ${MAX} at a time.`, `একবারে সর্বোচ্চ ${num(MAX)}টি।`)}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <Button kind="main" disabled={busy || !rows.length || wrong.length > 0 || rows.length > MAX} onClick={async () => { if (await run(() => api('POST', '/admin/catalog/products/import', { clientKey: key, items: rows.map((r) => r.item) }), t(`${rows.length} products added`, `${num(rows.length)}টি পণ্য যোগ হয়েছে`))) onDone(); }}>{busy ? t('Saving…', 'সেভ হচ্ছে…') : t('Add them all', 'সবগুলো যোগ করুন')}</Button>
    </Dialog>
  );
}
