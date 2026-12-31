import type { Lang } from './types';

type Words = Record<Lang, string>;
/** What the owner filled in under Settings in the dashboard. Empty = not decided, and then the website says nothing about it. */
export type ShopInfo = {
  contact: { phone: string; whatsapp: string; facebook: string; address: Words; hours: Words };
  delivery: { areas: { id: string; name: Words; charge: number }[]; freeOver: number };
  policies: { delivery: Words; payment: Words; returns: Words };
  chat: { words: string[]; answer: Words }[];
};
const none = { en: '', bn: '' };
const empty: ShopInfo = { contact: { phone: '', whatsapp: '', facebook: '', address: none, hours: none }, delivery: { areas: [], freeOver: 0 }, policies: { delivery: none, payment: none, returns: none }, chat: [] };

export async function getShop(): Promise<ShopInfo> {
  const { API_URL, PREVIEW, NODE_ENV } = process.env;
  if (!API_URL || PREVIEW === '1') return empty;
  try {
    const res = await fetch(`${API_URL.replace(/\/$/, '')}/settings`, { next: { revalidate: 30 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`settings: ${res.status}`);
    return await res.json();
  } catch (error) {
    if (NODE_ENV === 'production') throw error;
    return empty;
  }
}
