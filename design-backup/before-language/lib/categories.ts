/** The shop's categories, in menu order. `id` is the address (/shop/jackets), `cover` a photo in public/photos. */
export const categories = [
  { id: 'jackets', name: 'Jackets & Coats', short: 'Jackets', cover: 'wool', tint: '#ecc868' },
  { id: 'shirts', name: 'Shirts & Dresses', short: 'Shirts', cover: 'hearts', tint: '#ee9f98' },
  { id: 'trousers', name: 'Trousers', short: 'Trousers', cover: 'jeans-light', tint: '#b5ddd5' },
  { id: 'knitwear', name: 'Knitwear', short: 'Knitwear', cover: 'mohair', tint: '#a5b99d' },
  { id: 'tees', name: 'Tees & Polos', short: 'Tees', cover: 'polo-white', tint: '#a8bddb' },
  { id: 'blazers', name: 'Blazers', short: 'Blazers', cover: 'tux', tint: '#f3c9a8' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];
