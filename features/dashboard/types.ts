export type Page<T> = { items: T[]; page: number; total: number; pages: number };
export type List<T> = { items: T[] };
export type Texts = { name: string; detail: string; fabric: string; colour?: string };
export type Variant = { size: string; barcode: string; stock: number; low: number };
export type Category = { _id: string; name: string; short: string; bn: { name: string; short: string }; order: number };
export type StockProduct = Texts & {
  _id: string; category: string; bn: Texts; price: number; cost: number; photos: string[]; tint: string; variants: Variant[]; active: boolean; rail?: object;
};
export type PosProduct = Pick<StockProduct, '_id' | 'name' | 'price' | 'photos' | 'tint' | 'category' | 'variants'> & { bn: { name: string }; salePrice: number };
export type OrderStatus = 'new' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'refused' | 'completed';
export type OrderLine = { product: string; size: string; qty: number; name: string; nameBn: string; photo: string; price: number; unit: number; net: number; returned: number };
export type Order = {
  _id: string; no: string; channel: 'web' | 'pos'; status: OrderStatus; lines: OrderLine[]; subtotal: number; discount: number; coupon?: string; couponDiscount: number;
  deliveryCharge: number; total: number; customer?: string; contact?: { name?: string; phone?: string; address?: string; areaName?: string }; note?: string;
  payments: { method: string; amount: number; txn?: string }[]; due: number; tendered: number; change: number; refunded: { amount: number; due: number; points: number };
  courier?: { name?: string; tracking?: string; service?: string; consignment?: string; fee?: number; unclear?: boolean; parcel?: string; parcelAt?: string }; settled?: { at?: string; received: number; fee: number }; staffName?: string; createdAt: string; soldAt?: string;
  history: { at: string; status: OrderStatus; staffName?: string; note?: string }[];
};
export type ReturnRecord = {
  _id: string; no: string; at: string; order: string; channel: string; amount: number; toDue: number; toPoints: number; toExchange: number; toMoney: number; method: string; newOrder?: string; staffName?: string;
  lines: { product: string; size: string; qty: number; name: string; nameBn: string; amount: number; restock: boolean }[];
};
export type Customer = { _id: string; phone: string; name: string; address: string; note: string; blocked: boolean; due: number; points: number; orders: number; spent: number };
export type Payment = { _id: string; at: string; kind: string; method: string; amount: number; txn?: string; ref?: string; note?: string };
export type Shift = { _id: string; staffName: string; open: boolean; openedAt: string; openingCash: number; closedAt?: string; expectedCash?: number; countedCash?: number; difference?: number; note?: string };
export type Words = { en: string; bn: string };
export type Settings = {
  contact: { phone: string; whatsapp: string; facebook: string; address: Words; hours: Words };
  delivery: { areas: { id: string; name: Words; charge: number }[]; freeOver: number };
  policies: { delivery: Words; payment: Words; returns: Words };
  home: { heroIds: string[]; newIds: string[]; banners: unknown[] };
  chat: { words: string[]; answer: Words }[];
  pos: { cashierDiscount: number; receiptNote: Words };
  points: { earnPer: number; value: number };
};
type ChannelSum = { orders: number; sold: number; returned: number; net: number; discount: number; delivery: number };
export type SalesReport = { total: { web: ChannelSum; pos: ChannelSum; net: number; orders: number }; moneyIn: Record<string, number>; days: { day: string; web: ChannelSum; pos: ChannelSum }[] };
