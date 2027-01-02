'use client';

import { count, money } from '@/lib/money';
import { site } from '@/lib/site';
import { whatsappLink } from '@/lib/whatsapp';
import type { Order } from '../types';
import { useWords } from './kit';

/** Opens WhatsApp with the news about this order written in Bangla. For customers who gave no e-mail address, which is most of them. */
export function TellOrder({ order: o }: { order: Order }) {
  const { t } = useWords();
  const pay = money(o.total - o.payments.filter((p) => p.method === 'points').reduce((s, p) => s + p.amount, 0), 'bn');
  const sent = [o.courier?.name && `কুরিয়ার: ${o.courier.name}`, o.courier?.tracking && `ট্র্যাকিং নম্বর: ${o.courier.tracking}`].filter(Boolean);
  const body: Partial<Record<Order['status'], string[]>> = {
    new: [`আপনার অর্ডার ${o.no} পেয়েছি।`, ...o.lines.map((l) => `- ${l.nameBn || l.name}, সাইজ ${l.size} × ${count(l.qty, 'bn')}`), `কাপড় পেয়ে দেবেন ${pay}।`],
    shipped: [`আপনার অর্ডার ${o.no} পাঠানো হয়েছে।`, ...(sent as string[]), `কাপড় পেয়ে দেবেন ${pay}।`],
    delivered: [`আপনার অর্ডার ${o.no} পৌঁছে গেছে। ${site.name} থেকে কেনার জন্য ধন্যবাদ।`],
    cancelled: [`আপনার অর্ডার ${o.no} বাতিল হয়েছে। আপনাকে কোনো টাকা দিতে হবে না।`],
  };
  const lines = body[o.status === 'confirmed' || o.status === 'packed' ? 'new' : o.status];
  if (o.channel !== 'web' || !o.contact?.phone || !lines) return null;
  const text = [...(o.contact.name ? [`${o.contact.name},`] : []), ...lines].join('\n');
  return <div><a className="btn" href={whatsappLink(o.contact.phone, text)} target="_blank" rel="noopener noreferrer">{t('Tell the customer on WhatsApp', 'WhatsApp-এ অর্ডারের খবর দিন')}</a></div>;
}
