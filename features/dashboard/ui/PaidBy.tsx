import type { Order } from '../types';
import { method } from '../words';
import { useWords } from './kit';

/** How an order was paid: written down by the staff, not checked with bKash, Nagad or the bank. */
export function PaidBy({ order: o }: { order: Order }) {
  const { t, w, cash } = useWords();
  const waiting = o.channel === 'web' && !o.settled?.at && !['cancelled', 'refused'].includes(o.status);
  if (!o.payments.length && !o.due && !waiting) return <>—</>;
  return (
    <span>
      {o.payments.map((p, i) => <small key={i} style={{ display: 'block' }}><b>{w(method[p.method])}</b> {cash(p.amount)}{p.txn && `, ${p.txn}`}</small>)}
      {o.due > 0 && <small className="red" style={{ display: 'block' }}>{t('On credit', 'বাকি')} {cash(o.due)}</small>}
      {waiting && <small style={{ display: 'block' }}>{t('Not paid yet', 'টাকা আসেনি')}</small>}
    </span>
  );
}
