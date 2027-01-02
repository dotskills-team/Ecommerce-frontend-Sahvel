/** The categories the shop began with, used only when there is no backend; the real list is kept in the dashboard (Categories).
 * `id` is the address (/shop/jackets), `cover` a photo in public/photos. */
export const categories = [
  { id: 'jackets', name: 'Jackets & Coats', short: 'Jackets', bn: { name: 'জ্যাকেট ও কোট', short: 'জ্যাকেট' }, cover: 'wool', tint: '#ecc868' },
  { id: 'shirts', name: 'Shirts & Dresses', short: 'Shirts', bn: { name: 'শার্ট ও ড্রেস', short: 'শার্ট' }, cover: 'hearts', tint: '#ee9f98' },
  { id: 'trousers', name: 'Trousers', short: 'Trousers', bn: { name: 'প্যান্ট', short: 'প্যান্ট' }, cover: 'jeans-light', tint: '#b5ddd5' },
  { id: 'knitwear', name: 'Knitwear', short: 'Knitwear', bn: { name: 'সোয়েটার', short: 'সোয়েটার' }, cover: 'mohair', tint: '#a5b99d' },
  { id: 'tees', name: 'Tees & Polos', short: 'Tees', bn: { name: 'টি-শার্ট ও পোলো', short: 'টি-শার্ট' }, cover: 'polo-white', tint: '#a8bddb' },
  { id: 'blazers', name: 'Blazers', short: 'Blazers', bn: { name: 'ব্লেজার', short: 'ব্লেজার' }, cover: 'tux', tint: '#f3c9a8' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];
export type ShopCategory = { id: string; name: string; short: string; bn: { name: string; short: string }; cover: string; tint: string };
