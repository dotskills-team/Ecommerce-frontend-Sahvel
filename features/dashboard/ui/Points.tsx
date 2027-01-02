'use client';

import { site } from '@/lib/site';
import { count, money } from '@/lib/money';
import { whatsappLink } from '@/lib/whatsapp';
import { useApi } from '../api';
import type { PointsNow } from '../types';
import { useWords } from './kit';

/** What somebody has, and how far this month's bonus is. */
export function PointsLine({ points: p }: { points: PointsNow }) {
  const { t, cash, num } = useWords();
  if (!p.on) return null;
  return (
    <p className="muted">
      <b>{t(`${p.balance} points`, `${num(p.balance)} পয়েন্ট`)}</b>{p.balance > 0 && ` (${cash(p.balance * p.value)})`}
      {p.left > 0 && `, ${t(`${cash(p.left)} more this month gives ${p.bonus} bonus points`, `এই মাসে আরও ${cash(p.left)} কিনলে ${num(p.bonus)} পয়েন্ট বোনাস`)}`}
      {p.got > 0 && `, ${t("this month's bonus is given", 'এই মাসের বোনাস পেয়ে গেছে')}`}
    </p>
  );
}

/** In an order that is delivered: what the customer has now, and the message for them. */
export function CustomerPoints({ id, phone, name }: { id: string; phone: string; name?: string }) {
  const { data } = useApi<{ loyalty: PointsNow }>(`/admin/customers/${id}`);
  const p = data?.loyalty;
  return p?.on ? <><PointsLine points={p} />{p.tell && <div><TellPoints phone={phone} name={name} {...p} /></div>}</> : null;
}

/** Opens WhatsApp with the message written. It is always Bangla: it is for the customer, not for the person at the screen. */
export function TellPoints({ phone, name, balance, value, left, bonus }: { phone: string; name?: string; balance: number; value: number; left: number; bonus: number }) {
  const { t } = useWords();
  const n = (x: number) => count(x, 'bn'), tk = (x: number) => money(x, 'bn'), have = Math.max(0, balance);
  const text = [
    `${name ? `${name}, ` : ''}${site.name} থেকে কেনার জন্য ধন্যবাদ।`,
    `আপনার এখন ${n(have)} পয়েন্ট আছে, দাম ${tk(have * value)}। পরের কেনাকাটায় এই পয়েন্ট দিয়ে দাম দিতে পারবেন।`,
    ...(left > 0 ? [`এই মাসে আরও ${tk(left)} কিনলে ${n(bonus)} পয়েন্ট বোনাস পাবেন।`] : []),
  ].join('\n');
  return <a className="btn" href={whatsappLink(phone, text)} target="_blank" rel="noopener noreferrer">{t('Tell the points on WhatsApp', 'WhatsApp-এ পয়েন্ট জানান')}</a>;
}
