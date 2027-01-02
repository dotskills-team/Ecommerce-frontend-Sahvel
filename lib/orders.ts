import type { MyPoints } from '@/components/PointsInfo';
import type { Lang } from './types';

export type Quote = { lines: { product: string; size: string; qty: number; unit: number; enough: boolean }[]; subtotal: number; discount: number; deliveryCharge: number | null; total: number };
export type PlacedOrder = {
  no: string; status: string; subtotal: number; discount: number; deliveryCharge: number; total: number;
  /** what the courier collects: less than the total when points were used */
  pay?: number; points?: MyPoints | null;
  lines: { product: string; size: string; qty: number; name: string; nameBn: string; photo: string; unit: number }[];
  courier?: { name?: string; tracking?: string }; history: { at: string; status: string }[];
};
export class OrderError extends Error {
  constructor(readonly code: string, readonly details?: { size?: string; left?: number; productId?: string; minTotal?: number }) { super(code); }
}

export async function sendOrder<T>(step: '' | 'quote' | 'track' | 'review', body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/orders${step && `/${step}`}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new OrderError('OFFLINE');
  }
  const answer = await res.json().catch(() => ({}));
  if (!res.ok) throw new OrderError(answer.error?.code ?? 'INTERNAL', answer.error?.details);
  return answer;
}

const texts: Record<string, Record<Lang, string>> = {
  OFFLINE: { en: 'No connection. Check your internet and try again.', bn: 'সংযোগ নেই। ইন্টারনেট দেখে আবার চেষ্টা করুন।' },
  OUT_OF_STOCK: { en: 'A piece in your bag just sold out. Change your bag and try again.', bn: 'ব্যাগের একটা কাপড় এইমাত্র শেষ হয়ে গেছে। ব্যাগ ঠিক করে আবার চেষ্টা করুন।' },
  NOT_FOR_SALE: { en: 'A piece in your bag is not for sale any more. Please remove it.', bn: 'ব্যাগের একটা কাপড় আর বিক্রি হচ্ছে না। ওটা বাদ দিন।' },
  COUPON: { en: 'This coupon cannot be used.', bn: 'এই কুপন চলবে না।' },
  COUPON_MIN: { en: 'Your order is too small for this coupon.', bn: 'এই কুপনের জন্য আরও কিছু কিনতে হবে।' },
  CALL_SHOP: { en: 'Please call the shop to place this order.', bn: 'এই অর্ডারটা দিতে দোকানে ফোন করুন।' },
  CHECKOUT_CLOSED: { en: 'Online ordering is not open yet.', bn: 'অনলাইন অর্ডার এখনো চালু হয়নি।' },
  NO_AREA: { en: 'Choose your delivery area.', bn: 'ডেলিভারির এলাকা বেছে নিন।' },
  VALIDATION: { en: 'Check your details. The phone number must be 11 digits, an e-mail address must be complete, and at most 10 of one piece can be ordered.', bn: 'তথ্যগুলো আবার দেখুন। ফোন নম্বর ১১ সংখ্যার হবে, ইমেইল দিলে পুরোটা ঠিক হতে হবে, আর এক কাপড় সর্বোচ্চ ১০টি অর্ডার করা যায়।' },
  TOO_MANY: { en: 'Too many tries. Please wait a little.', bn: 'অনেকবার চেষ্টা হয়েছে। একটু পরে আবার করুন।' },
  DUPLICATE: { en: 'You have already reviewed this piece. Thank you!', bn: 'এই কাপড়ের রিভিউ আগেই দিয়েছেন। ধন্যবাদ!' },
  NOT_BOUGHT: { en: 'Only a piece you have received can be reviewed.', bn: 'যে কাপড় হাতে পেয়েছেন শুধু সেটার রিভিউ দেওয়া যায়।' },
  NOT_FOUND: { en: 'No order with this number and phone.', bn: 'এই নম্বর ও ফোনে কোনো অর্ডার পাওয়া যায়নি।' },
};
export const orderError = (e: unknown, lang: Lang) => texts[(e as OrderError).code]?.[lang] ?? (lang === 'bn' ? 'কাজটা হয়নি। আবার চেষ্টা করুন।' : 'That did not work. Please try again.');
