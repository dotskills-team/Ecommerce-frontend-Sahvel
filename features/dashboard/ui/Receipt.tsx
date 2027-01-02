'use client';

import { site } from '@/lib/site';
import { useApi } from '../api';
import type { Order, Settings } from '../types';
import { method } from '../words';
import { useState } from 'react';
import { Tabs, useWords } from './kit';
import { Printable } from './Print';

type Paper = '80' | '58' | 'a4';
const KEY = 'sahvel-paper';

/** The receipt of a shop sale or the invoice of a website order. The paper size is remembered on this computer. */
export function Receipt({ order, auto }: { order: Order; auto?: boolean }) {
  const { lang, t, w, cash, num, time } = useWords();
  const { data: settings } = useApi<Settings>('/admin/settings');
  const [paper, setPaper] = useState<Paper>(() => (localStorage.getItem(KEY) as Paper) || (order.channel === 'web' ? 'a4' : '80'));
  const address = settings && w(settings.contact.address);
  const byPoints = order.payments.filter((p) => p.method === 'points').reduce((s, p) => s + p.amount, 0), note = order.pointsNote;
  const discount = order.discount + order.couponDiscount;
  const line = (name: string, value: string, strong?: boolean) => <tr key={name}><td colSpan={2}>{strong ? <b>{name}</b> : name}</td><td className="right">{strong ? <b>{value}</b> : value}</td></tr>;
  if (!settings) return <p className="empty-note">{t('Loading…', 'আসছে…')}</p>;
  return (
    <>
      <Tabs<Paper> value={paper} onChange={(p) => { setPaper(p); localStorage.setItem(KEY, p); }} items={[['80', t('80 mm', '৮০ মিমি')], ['58', t('58 mm', '৫৮ মিমি')], ['a4', 'A4']]} />
      <Printable auto={auto}>
        <div className={`receipt${paper === '58' ? ' narrow' : ''}${paper === 'a4' ? ' a4' : ''}`}>
          <h2>{site.name}</h2>
          <p className="center">{address || [site.address[lang].shop, ...site.address[lang].lines].join(', ')}{settings.contact.phone && <><br />{settings.contact.phone}</>}</p>
          <hr />
          <p>{t('No.', 'নং')} <b>{order.no}</b><br />{time(order.createdAt)}{order.staffName && <><br />{t('Sold by', 'বিক্রেতা')}: {order.staffName}</>}
            {order.contact?.phone && <><br />{order.contact.name} {order.contact.phone}</>}{order.contact?.address && <><br />{order.contact.address}, {order.contact.areaName}</>}</p>
          <hr />
          <table><tbody>
            {order.lines.map((l) => <tr key={l.product + l.size}><td>{lang === 'bn' ? l.nameBn : l.name}<br />{l.size} × {num(l.qty)}</td><td className="right">{cash(l.unit)}</td><td className="right">{cash(l.unit * l.qty)}</td></tr>)}
          </tbody></table>
          <hr />
          <table><tbody>
            {discount > 0 && line(t('Discount', 'ছাড়'), `−${cash(discount)}`)}
            {order.deliveryCharge > 0 && line(t('Delivery', 'ডেলিভারি'), cash(order.deliveryCharge))}
            {line(t('Total', 'মোট'), cash(order.total), true)}
            {order.payments.map((p) => line(`${w(method[p.method])}${p.txn ? `, ${p.txn}` : ''}`, cash(p.method === 'cash' && order.tendered ? order.tendered : p.amount)))}
            {order.change > 0 && line(t('Change', 'ফেরত টাকা'), cash(order.change))}
            {order.due > 0 && line(t('On credit', 'বাকি'), cash(order.due))}
            {order.channel === 'web' && !order.settled?.at && line(t('Pay on delivery', 'ডেলিভারির সময় দিতে হবে'), cash(order.total - byPoints), true)}
          </tbody></table>
          {note && settings.points.tell && <><hr />
            <table><tbody>
              {(order.pointsEarned ?? 0) > 0 && line(t('Points from this bill', 'এই বিলে পয়েন্ট'), num(order.pointsEarned ?? 0))}
              {note.got > 0 && line(t('Monthly bonus', 'মাসের বোনাস'), num(note.got))}
              {line(t('Your points', 'মোট পয়েন্ট'), `${num(Math.max(0, note.balance))} (${cash(Math.max(0, note.balance) * settings.points.value)})`, true)}
            </tbody></table>
            {note.left > 0 && <p>{t(`Buy for ${cash(note.left)} more this month and get ${note.bonus} bonus points.`, `এই মাসে আরও ${cash(note.left)} কিনলে ${num(note.bonus)} পয়েন্ট বোনাস।`)}</p>}</>}
          <hr />
          <p className="center">{w(settings.pos.receiptNote) || t('Thank you', 'ধন্যবাদ')}</p>
        </div>
      </Printable>
    </>
  );
}
