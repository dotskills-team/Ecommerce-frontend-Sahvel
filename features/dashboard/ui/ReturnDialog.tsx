'use client';

import { useState } from 'react';
import { api, newKey, useApi } from '../api';
import type { Customer, Order, ReturnRecord } from '../types';
import { method, moneyMethods } from '../words';
import { Button, Check, Dialog, Select, Total, useAction, useWords } from './kit';

export type Exchange = { order: string; lines: { productId: string; size: string; qty: number; restock: boolean }[]; credit: number };

/** The same rule as the backend: a line's money is shared evenly over its pieces. */
const refundFor = (l: { net: number; qty: number; returned: number }, qty: number) => {
  const upTo = (n: number) => Math.round((l.net * n) / l.qty);
  return upTo(l.returned + qty) - upTo(l.returned);
};

export function ReturnDialog({ order, onClose, onDone, onExchange }: { order: Order; onClose: () => void; onDone: () => void; onExchange?: (e: Exchange) => void }) {
  const { lang, t, w, cash, num } = useWords();
  const { busy, error, run } = useAction();
  const [qty, setQty] = useState<Record<number, number>>({});
  const [damaged, setDamaged] = useState<Record<number, boolean>>({});
  const [pay, setPay] = useState('cash');
  const [key] = useState(newKey);
  const [done, setDone] = useState<ReturnRecord>();
  const { data: customer } = useApi<Customer>(order.customer ? `/admin/customers/${order.customer}` : null);

  const amount = order.lines.reduce((sum, l, i) => sum + (qty[i] ? refundFor(l, qty[i]) : 0), 0);
  const toDue = Math.min(amount, order.due - order.refunded.due, customer?.due ?? 0);
  const paidByPoints = order.payments.filter((p) => p.method === 'points').reduce((s, p) => s + p.amount, 0);
  const toPoints = Math.min(amount - toDue, paidByPoints - order.refunded.points);
  const rest = amount - toDue - toPoints;
  const lines = order.lines.flatMap((l, i) => (qty[i] ? [{ productId: l.product, size: l.size, qty: qty[i], restock: !damaged[i] }] : []));
  const ready = lines.length > 0 && (!order.customer || customer);

  if (done) {
    return (
      <Dialog title={t('Return saved', 'ফেরত নেওয়া হয়েছে')} onClose={onDone}>
        <p className="big-total">{cash(done.toMoney)}</p>
        <p>{done.toMoney > 0 ? t(`Give this back by ${w(method[done.method])}.`, `${w(method[done.method])} দিয়ে এই টাকা ফেরত দিন।`) : t('No money to give back.', 'কোনো টাকা ফেরত দিতে হবে না।')}</p>
        <Button kind="main" onClick={onDone}>{t('Done', 'ঠিক আছে')}</Button>
      </Dialog>
    );
  }
  return (
    <Dialog title={`${t('Return from', 'ফেরত, রসিদ')} ${order.no}`} onClose={onClose}>
      <p>{t('Choose what came back.', 'কোনটা ফেরত এসেছে বেছে নিন।')}</p>
      <div className="stack">
        {order.lines.map((l, i) => {
          const left = l.qty - l.returned;
          const n = qty[i] ?? 0;
          const name = lang === 'bn' ? l.nameBn : l.name;
          return (
            <div key={l.product + l.size} className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <div><strong>{name}</strong><br /><span className="muted">{t('Size', 'সাইজ')} {l.size}, {t(`${left} can come back`, `${num(left)}টি ফেরত নেওয়া যায়`)}</span></div>
              <div className="row">
                {n > 0 && <Check label={t('Damaged', 'নষ্ট')} checked={!!damaged[i]} onChange={(e) => setDamaged({ ...damaged, [i]: e.target.checked })} />}
                <span className="count-box">
                  <button onClick={() => setQty({ ...qty, [i]: n - 1 })} disabled={n === 0} aria-label={t(`One less ${name}`, `${name} একটি কমান`)}>−</button><span>{num(n)}</span>
                  <button onClick={() => setQty({ ...qty, [i]: n + 1 })} disabled={n >= left} aria-label={t(`One more ${name}`, `${name} একটি বাড়ান`)}>+</button>
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <Total rows={[
        ...(toDue > 0 ? [[t('Taken off the credit', 'বাকি থেকে কাটা যাবে'), cash(toDue)] as [string, string]] : []),
        ...(toPoints > 0 ? [[t('Back to points', 'পয়েন্টে ফেরত'), cash(toPoints)] as [string, string]] : []),
        [t('To give back', 'ফেরত দিতে হবে'), cash(rest), true],
      ]} />
      <Select label={t('Give back by', 'কীভাবে ফেরত দেবেন')} value={pay} onChange={(e) => setPay(e.target.value)}>{moneyMethods.map((m) => <option key={m} value={m}>{w(method[m])}</option>)}</Select>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <Button kind="main" disabled={busy || !ready} onClick={() => run(async () => setDone((await api<{ return: ReturnRecord }>('POST', '/admin/pos/returns', { clientKey: key, order: order.no, lines, method: pay })).return), null)}>{t('Take back', 'ফেরত নিন')}</Button>
        {onExchange && <Button disabled={busy || !ready} onClick={() => onExchange({ order: order.no, lines, credit: rest })}>{t('Exchange for other pieces', 'বদলে অন্য কাপড় দিন')}</Button>}
      </div>
    </Dialog>
  );
}
