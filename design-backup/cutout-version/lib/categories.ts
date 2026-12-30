/** The shop's categories, in menu order. `id` is the address (/shop/jackets), `cover` a product id. */
export const categories = [
  { id: 'jackets', name: 'Jackets & Coats', short: 'Jackets', cover: 'trench' },
  { id: 'shirts', name: 'Shirts & Dresses', short: 'Shirts', cover: 'dress' },
  { id: 'trousers', name: 'Trousers', short: 'Trousers', cover: 'jeans' },
  { id: 'tees', name: 'Tees', short: 'Tees', cover: 'tee-red' },
  { id: 'blazers', name: 'Blazers', short: 'Blazers', cover: 'beige' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];
