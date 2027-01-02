'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { api, newKey, query, useApi, useSlow } from '../api';
import type { Customer, List, Order, Page, PointsNow, PosProduct, Settings, Shift, ShopCategory } from '../types';
import { method, moneyMethods } from '../words';
import { Badge, Button, Dialog, Field, Form, Select, Tabs, Thumb, Total, useAction, useToast, useWords } from '../ui/kit';
import { Receipt } from '../ui/Receipt';
import { type Exchange, ReturnDialog } from '../ui/ReturnDialog';
import { PointsLine, TellPoints } from '../ui/Points';
import { useMe } from '../ui/Shell';

type Line = { product: PosProduct; size: string; qty: number };
type Open = 'pay' | 'held' | 'hold' | 'shift' | 'sales' | null;
const BILL = 'sahvel-pos-bill';

export function Pos() {
  const { t } = useWords();
  const { data, error, reload } = useApi<{ shift: Shift | null }>('/admin/pos/shift');
  if (!data) return <p className="empty-note">{error ? t('The shop server does not answer.', 'দোকানের সার্ভার থেকে উত্তর আসছে না।') : t('Loading…', 'আসছে…')} {error && <Button onClick={reload}>{t('Try again', 'আবার চেষ্টা করুন')}</Button>}</p>;
  return data.shift ? <Till shift={data.shift} onShift={reload} /> : <OpenShift onDone={reload} />;
}

function OpenShift({ onDone }: { onDone: () => void }) {
  const { t } = useWords();
  const { busy, error, run } = useAction();
  return (
    <div style={{ padding: '1.5rem' }}>
      <div className="panel-card" style={{ maxWidth: '28rem', margin: '0 auto' }}>
        <h2>{t('Start the day', 'বিক্রি শুরু করুন')}</h2>
        <Form save={t('Open the till', 'ক্যাশ খুলুন')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/admin/pos/shift/open', { openingCash: v.num('cash') }), null)) onDone(); }}>
          <Field label={t('Cash in the drawer now (taka)', 'ড্রয়ারে এখন কত টাকা আছে')} name="cash" type="number" min={0} required autoFocus hint={t('Count it. At the end of the day the system checks the cash against this.', 'গুনে লিখুন। দিন শেষে এর সঙ্গে ক্যাশ মেলানো হবে।')} />
        </Form>
      </div>
    </div>
  );
}

function Till({ shift, onShift }: { shift: Shift; onShift: () => void }) {
  const { lang, t, cash, num } = useWords();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const categories = useApi<{ items: ShopCategory[] }>('/admin/pos/categories').data?.items ?? [];
  const [lines, setLines] = useState<Line[]>([]);
  const [asking, setAsking] = useState<PosProduct>();
  const [open, setOpen] = useState<Open>(null);
  const [billOpen, setBillOpen] = useState(false);
  const [sold, setSold] = useState<Order>();
  const [exchange, setExchange] = useState<Exchange>();
  const { data: settings } = useApi<Settings>('/admin/settings');
  const search = useRef<HTMLInputElement>(null);
  const slow = useSlow(q);
  const { data, error, reload } = useApi<{ items: PosProduct[] }>(`/admin/pos/products${query({ q: slow, category, limit: 100 })}`);
  const nameOf = useCallback((p: PosProduct) => (lang === 'bn' ? p.bn.name : p.name), [lang]);

  // the bill survives a refresh or a closed browser
  useEffect(() => { try { setLines(JSON.parse(localStorage.getItem(BILL) ?? '[]')); } catch { /* a broken bill is dropped */ } }, []);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } localStorage.setItem(BILL, JSON.stringify(lines)); }, [lines]);

  const add = useCallback((product: PosProduct, size: string) => {
    const left = product.variants.find((v) => v.size === size)?.stock ?? 0;
    setLines((all) => {
      const i = all.findIndex((l) => l.product._id === product._id && l.size === size);
      if ((i < 0 ? 0 : all[i].qty) >= left) { setTimeout(() => toast(t(`Only ${left} left`, `মাত্র ${num(left)}টি আছে`), true)); return all; }
      return i < 0 ? [...all, { product, size, qty: 1 }] : all.map((l, k) => (k === i ? { ...l, product, qty: l.qty + 1 } : l));
    });
    setAsking(undefined);
  }, [toast, t, num]);
  const setQty = (i: number, qty: number) => setLines((all) => (qty < 1 ? all.filter((_, k) => k !== i) : all.map((l, k) => (k === i ? { ...l, qty } : l))));

  /** A scanner types the code and presses Enter. */
  const scan = async () => {
    const code = q.trim();
    if (!code) return;
    try {
      const found = await api<{ scanned: string | null; items: PosProduct[] }>('GET', `/admin/pos/products${query({ q: code })}`);
      if (found.scanned) { add(found.items[0], found.scanned); setQ(''); } else if (found.items.length === 1) setAsking(found.items[0]);
      else if (!found.items.length) toast(t('No piece with this code or name', 'এই কোড বা নামে কিছু নেই'), true);
    } catch { toast(t('Search did not work', 'খোঁজা যায়নি'), true); }
    search.current?.focus();
  };
  // a scan works even when the search box is not selected
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.target as Element).closest('input, textarea, select, dialog')) search.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const total = lines.reduce((s, l) => s + l.product.salePrice * l.qty, 0);
  const pieces = lines.reduce((s, l) => s + l.qty, 0);
  const finish = (order: Order) => { setLines([]); setExchange(undefined); setOpen(null); setBillOpen(false); setSold(order); void reload(); };

  return (
    <div className="pos">
      <section className="pos-left">
        <form className="pos-search" onSubmit={(e) => { e.preventDefault(); void scan(); }}>
          <input ref={search} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Scan a barcode or type a name', 'বারকোড স্ক্যান করুন বা নাম লিখুন')} aria-label={t('Search', 'খুঁজুন')} autoFocus />
          <Button onClick={() => setOpen('sales')}>{t('Receipts', 'রসিদ')}<span>{t('and returns', 'ও ফেরত')}</span></Button>
          <Button onClick={() => setOpen('shift')}>{t('Till', 'ক্যাশ')}</Button>
        </form>
        <Tabs value={category} onChange={setCategory} items={[['', t('All', 'সব')], ...categories.map((c) => [c.id, t(c.short, c.bn.short)] as [string, string])]} />
        <div className="pos-grid">
          {data?.items.map((p) => {
            const left = p.variants.reduce((s, v) => s + v.stock, 0);
            return (
              <button key={p._id} className="pos-item" disabled={!left} onClick={() => setAsking(p)}>
                <Thumb src={p.photos[0]} tint={p.tint} />
                <span><span>{nameOf(p)}</span><b>{cash(p.salePrice)} {p.salePrice < p.price && <s>{cash(p.price)}</s>}</b><small className={left < 4 ? 'red' : 'muted'}>{left ? t(`${left} left`, `${num(left)}টি আছে`) : t('Sold out', 'শেষ')}</small></span>
              </button>
            );
          })}
          {data && !data.items.length && <p className="empty-note">{t('Nothing found.', 'কিছু পাওয়া যায়নি।')}</p>}
          {!data && error && <p className="empty-note">{t('Could not load the clothes.', 'কাপড় দেখানো যায়নি।')} <Button onClick={reload}>{t('Try again', 'আবার')}</Button></p>}
        </div>
      </section>

      <section className={`bill${billOpen ? ' open' : ''}`} aria-label={t('Bill', 'বিল')}>
        <div className="bill-head">
          <h2>{t('Bill', 'বিল')} {pieces > 0 && <Badge>{num(pieces)}</Badge>}</h2>
          <div className="row">
            <Button kind="quiet" onClick={() => setOpen('held')}>{t('Held', 'রাখা বিল')}</Button>
            {lines.length > 0 && !exchange && <Button kind="quiet" onClick={() => setOpen('hold')}>{t('Hold', 'বিল রাখুন')}</Button>}
            {billOpen && <Button onClick={() => setBillOpen(false)} aria-label={t('Close', 'বন্ধ করুন')}>✕</Button>}
          </div>
        </div>
        {exchange && <div className="bill-head"><span>{t('Exchange, receipt', 'বদল, রসিদ')} {exchange.order}<br /><b>{t('Value of the old pieces', 'পুরনো কাপড়ের দাম')}: {cash(exchange.credit)}</b></span><Button onClick={() => setExchange(undefined)}>{t('Cancel', 'বাদ')}</Button></div>}
        <div className="bill-lines">
          {lines.map((l, i) => (
            <div className="bill-line" key={l.product._id + l.size}>
              <span>{nameOf(l.product)}<small>{t('Size', 'সাইজ')} {l.size}, {cash(l.product.salePrice)}</small></span>
              <span className="count-box">
                <button onClick={() => setQty(i, l.qty - 1)} aria-label={t(`One less ${l.product.name}`, `${l.product.bn.name} একটি কমান`)}>−</button><span>{num(l.qty)}</span>
                <button onClick={() => add(l.product, l.size)} aria-label={t(`One more ${l.product.name}`, `${l.product.bn.name} একটি বাড়ান`)}>+</button>
              </span>
              <b>{cash(l.product.salePrice * l.qty)}</b>
            </div>
          ))}
          {!lines.length && <p className="empty-note">{t('Tap a piece or scan it to start.', 'কাপড়ে চাপ দিন বা স্ক্যান করুন।')}</p>}
        </div>
        <div className="bill-foot">
          <Total rows={[[t('Total', 'মোট'), cash(total), true]]} />
          <Button kind="main" className="pay" disabled={!lines.length} onClick={() => setOpen('pay')}>{t('Take payment', 'টাকা নিন')}</Button>
        </div>
      </section>
      {!billOpen && <Button kind="main" className="pay bill-bar" onClick={() => setBillOpen(true)}>{t('Bill', 'বিল')} ({num(pieces)}), {cash(total)}</Button>}

      {asking && (
        <Dialog title={nameOf(asking)} onClose={() => setAsking(undefined)}>
          <p className="price">{cash(asking.salePrice)}</p>
          <div className="chips">{asking.variants.map((v) => <button key={v.size} className="chip" style={{ minHeight: '3.5rem', minWidth: '4.5rem' }} disabled={!v.stock} onClick={() => add(asking, v.size)}>{v.size}<br /><small className="muted">{t(`${v.stock} left`, `${num(v.stock)}টি`)}</small></button>)}</div>
        </Dialog>
      )}
      {open === 'pay' && <Pay lines={lines} subtotal={total} exchange={exchange} onClose={() => setOpen(null)} onDone={finish} />}
      {open === 'hold' && <Hold lines={lines} onClose={() => setOpen(null)} onDone={() => { setLines([]); setOpen(null); }} />}
      {open === 'held' && <Held hasBill={lines.length > 0} onClose={() => setOpen(null)} onTake={(l) => { setLines(l); setOpen(null); }} />}
      {open === 'shift' && <ShiftDialog shift={shift} hasBill={lines.length > 0} onClose={() => setOpen(null)} onClosed={onShift} />}
      {open === 'sales' && <Sales onClose={() => { setOpen(null); void reload(); }} onExchange={(e) => { setExchange(e); setOpen(null); }} />}
      {sold && (
        <Dialog title={t('Sold', 'বিক্রি হয়েছে')} onClose={() => setSold(undefined)}>
          {sold.change > 0 && <p>{t('Give change', 'ফেরত দিন')}<br /><span className="big-total red">{cash(sold.change)}</span></p>}
          <Receipt order={sold} />
          {sold.pointsNote && sold.contact?.phone && settings && <TellPoints phone={sold.contact.phone} name={sold.contact.name} value={settings.points.value} {...sold.pointsNote} />}
          <Button onClick={() => setSold(undefined)}>{t('Next customer', 'পরের কাস্টমার')}</Button>
        </Dialog>
      )}
    </div>
  );
}

function Pay({ lines, subtotal, exchange, onClose, onDone }: { lines: Line[]; subtotal: number; exchange?: Exchange; onClose: () => void; onDone: (o: Order) => void }) {
  const { t, w, cash, num } = useWords();
  const { can } = useMe();
  const { busy, error, run } = useAction();
  const { data: settings } = useApi<Settings>('/admin/settings');
  const [key] = useState(newKey);
  const [discount, setDiscount] = useState('');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [pays, setPays] = useState<{ method: string; amount: string; txn: string }[]>([{ method: 'cash', amount: '', txn: '' }]);
  const slowPhone = useSlow(phone);
  const { data: found } = useApi<Page<Customer>>(slowPhone.length >= 11 ? `/admin/customers${query({ q: slowPhone, limit: 1 })}` : null);
  const customer = slowPhone === phone ? found?.items[0] : undefined;
  const { data: points } = useApi<PointsNow>(customer && settings?.points.on ? `/admin/pos/points${query({ phone: customer.phone })}` : null);

  const off = Math.min(Number(discount) || 0, subtotal);
  const total = subtotal - off;
  const credit = Math.min(exchange?.credit ?? 0, total);
  const back = (exchange?.credit ?? 0) - credit;
  const need = total - credit;
  // one empty amount means "all of it"
  const amounts = pays.map((p) => (p.amount === '' && pays.length === 1 ? need : Number(p.amount) || 0));
  const given = amounts.reduce((a, b) => a + b, 0);
  const left = need - given;
  const limit = can('pos.discount.unlimited') ? subtotal : Math.floor((subtotal * (settings?.pos.cashierDiscount ?? 0)) / 100);
  const methods = [...moneyMethods, ...(settings?.points.on && (customer?.points ?? 0) > 0 ? ['points'] : [])];
  const willEarn = settings?.points.on && settings.points.earnPer > 0 ? Math.floor((total - pays.reduce((s, p, i) => s + (p.method === 'points' ? amounts[i] : 0), 0)) / settings.points.earnPer) : 0;
  const change = (i: number, part: Partial<(typeof pays)[number]>) => setPays(pays.map((p, k) => (k === i ? { ...p, ...part } : p)));
  const notes = useMemo(() => [...new Set([need, Math.ceil(need / 100) * 100, Math.ceil(need / 500) * 500, Math.ceil(need / 1000) * 1000])].filter((n) => n > 0), [need]);

  const send = (due: number) => run(async () => {
    const sale = {
      lines: lines.map((l) => ({ productId: l.product._id, size: l.size, qty: l.qty })),
      discount: off, due,
      payments: pays.flatMap((p, i) => (amounts[i] > 0 ? [{ method: p.method, amount: amounts[i], ...(p.txn && { txn: p.txn }) }] : [])),
      ...(phone && { customer: { phone, ...(name && { name }) } }),
    };
    if (exchange) {
      const res = await api<{ newOrder: Order }>('POST', '/admin/pos/returns', { clientKey: key, order: exchange.order, lines: exchange.lines, exchange: sale });
      onDone({ ...res.newOrder, change: res.newOrder.change + back });
    } else onDone(await api<Order>('POST', '/admin/pos/sales', { clientKey: key, ...sale }));
  }, null);

  return (
    <Dialog title={t('Payment', 'টাকা নেওয়া')} onClose={onClose}>
      <div><span className="muted">{t('To pay', 'দিতে হবে')}</span><p className="big-total">{cash(need)}</p>
        {credit > 0 && <span className="muted">{t(`${cash(total)} minus old pieces ${cash(credit)}`, `${cash(total)} থেকে পুরনো কাপড়ের ${cash(credit)} বাদ`)}</span>}
        {back > 0 && <p className="red"><b>{t(`Give back ${cash(back)}`, `ফেরত দিতে হবে ${cash(back)}`)}</b></p>}
      </div>
      {limit > 0 && <Field label={t('Discount (taka)', 'ছাড় (টাকা)')} type="number" min={0} max={limit} value={discount} onChange={(e) => setDiscount(e.target.value)} hint={t(`At most ${cash(limit)}`, `সর্বোচ্চ ${cash(limit)}`)} />}
      {need > 0 && pays.map((p, i) => (
        <div className="stack" key={i}>
          <div className="pay-row">
            <Select label={t('Paid by', 'কীভাবে দিচ্ছে')} value={p.method} onChange={(e) => change(i, { method: e.target.value })}>{methods.map((m) => <option key={m} value={m}>{w(method[m])}</option>)}</Select>
            <Field label={t('Amount', 'টাকা')} type="number" min={0} value={p.amount} placeholder={pays.length === 1 ? String(need) : '0'} onChange={(e) => change(i, { amount: e.target.value })} autoFocus={i === 0} />
            {pays.length > 1 && <Button onClick={() => setPays(pays.filter((_, k) => k !== i))} aria-label={t('Remove', 'বাদ দিন')}>✕</Button>}
          </div>
          {p.method === 'cash' && pays.length === 1 && <div className="chips">{notes.map((n) => <button key={n} type="button" className="chip" onClick={() => change(i, { amount: String(n) })}>{cash(n)}</button>)}</div>}
          {['bkash', 'nagad', 'card', 'bank'].includes(p.method) && <Field label={t('Transaction number (optional)', 'ট্রানজেকশন নম্বর (না দিলেও চলবে)')} value={p.txn} onChange={(e) => change(i, { txn: e.target.value })} />}
        </div>
      ))}
      {need > 0 && pays.length < 4 && <Button onClick={() => setPays([...pays.map((p, i) => ({ ...p, amount: p.amount || String(amounts[i] === need ? '' : amounts[i]) })), { method: 'bkash', amount: '', txn: '' }])}>{t('Split the payment', 'দুইভাবে টাকা নিন')}</Button>}
      <div className="pair">
        <Field label={t('Customer phone (optional)', 'কাস্টমারের ফোন (না দিলেও চলবে)')} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" />
        {phone.length >= 11 && !customer && <Field label={t('Name', 'নাম')} value={name} onChange={(e) => setName(e.target.value)} />}
      </div>
      {customer && <p><strong>{customer.name || customer.phone}</strong> {customer.due > 0 && <span className="red">{t(`owes ${cash(customer.due)}`, `আগের বাকি ${cash(customer.due)}`)}</span>}</p>}
      {customer && points && <PointsLine points={points} />}
      {willEarn > 0 && <p className="muted">{phone ? t(`This bill gives ${willEarn} points.`, `এই বিলে ${num(willEarn)} পয়েন্ট পাবে।`) : t(`Ask for the phone number: this bill gives ${willEarn} points.`, `ফোন নম্বর চেয়ে নিন, এই বিলে ${num(willEarn)} পয়েন্ট পাবে।`)}</p>}
      <Total rows={left > 0 ? [[t('Still missing', 'আরও লাগবে'), <span className="red" key="l">{cash(left)}</span>, true]] : [[t('Change to give', 'ফেরত দিতে হবে'), cash(Math.max(0, -left)), true]]} />
      {error && <p className="error" role="alert">{error}</p>}
      <Button kind="main" className="pay" disabled={busy || left > 0} onClick={() => send(0)}>{busy ? t('Saving…', 'সেভ হচ্ছে…') : t('Finish the sale', 'বিক্রি শেষ করুন')}</Button>
      {left > 0 && can('due.give') && <Button disabled={busy || !phone} onClick={() => send(left)}>{phone ? t(`Sell with ${cash(left)} on credit`, `${cash(left)} বাকি রেখে বিক্রি করুন`) : t('For credit, add the phone number', 'বাকি দিতে ফোন নম্বর লিখুন')}</Button>}
    </Dialog>
  );
}

function Hold({ lines, onClose, onDone }: { lines: Line[]; onClose: () => void; onDone: () => void }) {
  const { t } = useWords();
  const { busy, error, run } = useAction();
  return (
    <Dialog title={t('Hold this bill', 'বিলটা রেখে দিন')} onClose={onClose}>
      <Form save={t('Hold', 'রাখুন')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/admin/pos/held', { label: v.text('label'), lines: lines.map((l) => ({ productId: l.product._id, size: l.size, qty: l.qty })) }), t('Bill held', 'বিল রাখা হয়েছে'))) onDone(); }}>
        <Field label={t('How will you know it again?', 'কী নামে রাখবেন')} name="label" required autoFocus placeholder={t('e.g. man in blue shirt', 'যেমন: নীল শার্ট পরা ভাই')} />
      </Form>
    </Dialog>
  );
}

type HeldBill = { _id: string; label: string; at: string; staffName: string; lines: { productId: string; size: string; qty: number }[] };
function Held({ hasBill, onClose, onTake }: { hasBill: boolean; onClose: () => void; onTake: (l: Line[]) => void }) {
  const { t, time, num } = useWords();
  const { data } = useApi<List<HeldBill>>('/admin/pos/held');
  const { busy, error, run } = useAction();
  const take = (bill: HeldBill) => run(async () => {
    // prices and stock may have changed since: read the pieces again before the held bill is removed
    const products = await Promise.all(bill.lines.map(async (l) => (await api<{ items: PosProduct[] }>('GET', `/admin/pos/products${query({ q: l.productId, limit: 100 })}`)).items.find((p) => p._id === l.productId)));
    await api('POST', `/admin/pos/held/${bill._id}/resume`);
    onTake(bill.lines.flatMap((l, i) => (products[i] ? [{ product: products[i], size: l.size, qty: l.qty }] : [])));
  }, null);
  return (
    <Dialog title={t('Held bills', 'রাখা বিল')} onClose={onClose}>
      {hasBill && <p className="error">{t('Finish or hold the open bill first.', 'আগে এখনকার বিলটা শেষ করুন বা রেখে দিন।')}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {data?.items.map((b) => <div key={b._id} className="row" style={{ justifyContent: 'space-between' }}><div><strong>{b.label}</strong><br /><span className="muted">{time(b.at)}, {t(`${b.lines.length} pieces`, `${num(b.lines.length)} রকম কাপড়`)}, {b.staffName}</span></div><Button disabled={busy || hasBill} onClick={() => take(b)}>{t('Continue', 'আবার ধরুন')}</Button></div>)}
      {data && !data.items.length && <p className="muted">{t('No bills are held.', 'কোনো বিল রাখা নেই।')}</p>}
    </Dialog>
  );
}

function ShiftDialog({ shift, hasBill, onClose, onClosed }: { shift: Shift; hasBill: boolean; onClose: () => void; onClosed: () => void }) {
  const { t, cash, time } = useWords();
  const { busy, error, run } = useAction();
  const [key] = useState(newKey);
  const [tab, setTab] = useState<'close' | 'drawer'>('drawer');
  const [result, setResult] = useState<Shift>();
  if (result) {
    const d = result.difference ?? 0;
    return (
      <Dialog title={t('Till closed', 'ক্যাশ বন্ধ হয়েছে')} onClose={onClosed}>
        <Total rows={[[t('Should be', 'থাকার কথা'), cash(result.expectedCash ?? 0)], [t('Counted', 'গুনে পাওয়া'), cash(result.countedCash ?? 0)], [d === 0 ? t('Matches', 'মিলে গেছে') : d < 0 ? t('Missing', 'কম আছে') : t('Extra', 'বেশি আছে'), <span key="d" className={d ? 'red' : ''}>{cash(Math.abs(d))}</span>, true]]} />
        <Button kind="main" onClick={onClosed}>{t('Done', 'ঠিক আছে')}</Button>
      </Dialog>
    );
  }
  return (
    <Dialog title={t('Till', 'ক্যাশ')} onClose={onClose}>
      <p className="muted">{t('Open since', 'খোলা হয়েছে')} {time(shift.openedAt)}, {cash(shift.openingCash)}</p>
      <Tabs value={tab} onChange={setTab} items={[['drawer', t('Cash in or out', 'টাকা ঢোকানো বা তোলা')], ['close', t('End the day', 'দিন শেষ করুন')]]} />
      {tab === 'drawer' ? (
        <Form key="d" save={t('Save', 'সেভ')} busy={busy} error={error} onSave={async (v) => { if (await run(() => api('POST', '/admin/pos/shift/drawer', { clientKey: key, direction: v.text('direction'), amount: v.num('amount'), note: v.text('note') }))) onClose(); }}>
          <Select label={t('What', 'কী করছেন')} name="direction"><option value="out">{t('Taking cash out', 'টাকা তুলছি')}</option><option value="in">{t('Putting cash in', 'টাকা ঢোকাচ্ছি')}</option></Select>
          <Field label={t('Amount', 'টাকা')} name="amount" type="number" min={1} required />
          <Field label={t('Why', 'কেন')} name="note" required />
        </Form>
      ) : hasBill ? <p className="error">{t('Finish or hold the open bill first.', 'আগে এখনকার বিলটা শেষ করুন বা রেখে দিন।')}</p> : (
        <Form key="c" save={t('Close the till', 'ক্যাশ বন্ধ করুন')} busy={busy} error={error} onSave={(v) => run(async () => setResult(await api<Shift>('POST', '/admin/pos/shift/close', { countedCash: v.num('counted'), note: v.text('note') })), null)}>
          <Field label={t('Count the cash in the drawer', 'ড্রয়ারের টাকা গুনে লিখুন')} name="counted" type="number" min={0} required />
          <Field label={t('Note (optional)', 'নোট (না দিলেও চলবে)')} name="note" />
        </Form>
      )}
    </Dialog>
  );
}

type SaleRow = { _id: string; no: string; total: number; createdAt: string; staffName: string; contact?: { name?: string; phone?: string } };
function Sales({ onClose, onExchange }: { onClose: () => void; onExchange: (e: Exchange) => void }) {
  const { t, cash, time } = useWords();
  const { data, reload } = useApi<List<SaleRow>>('/admin/pos/sales');
  const { busy, error, run } = useAction();
  const [order, setOrder] = useState<Order>();
  const [returning, setReturning] = useState(false);
  const find = (no: string) => run(async () => setOrder(await api<Order>('GET', `/admin/pos/sales/${encodeURIComponent(no)}`)), null);
  if (order && returning) return <ReturnDialog order={order} onClose={() => setReturning(false)} onExchange={onExchange} onDone={() => { setReturning(false); setOrder(undefined); void reload(); }} />;
  if (order) return <Dialog title={order.no} onClose={() => setOrder(undefined)}>{order.soldAt && order.lines.some((l) => l.returned < l.qty) && <Button onClick={() => setReturning(true)}>{t('Return or exchange', 'ফেরত বা বদল')}</Button>}<Receipt order={order} /></Dialog>;
  return (
    <Dialog title={t('Receipts and returns', 'রসিদ ও ফেরত')} onClose={onClose}>
      <form className="pay-row" style={{ gridTemplateColumns: '1fr auto' }} onSubmit={(e) => { e.preventDefault(); void find(String(new FormData(e.currentTarget).get('no')).trim()); }}>
        <Field label={t('Receipt number', 'রসিদ নম্বর')} name="no" placeholder="P-1001" required /><Button kind="main" type="submit" disabled={busy}>{t('Find', 'খুঁজুন')}</Button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="stack" style={{ gap: '.25rem' }}>
        {data?.items.map((s) => <button key={s._id} className="btn" style={{ justifyContent: 'space-between' }} onClick={() => find(s.no)}><span>{s.no} <span className="muted">{time(s.createdAt)}</span></span><span>{cash(s.total)}</span></button>)}
      </div>
    </Dialog>
  );
}
