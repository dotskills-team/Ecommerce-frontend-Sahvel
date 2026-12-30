/** The shop's categories, in menu order. `id` is the address (/shop/jackets), `cover` a product id. */
export const categories = [
  { id: 'jackets', name: 'Jackets & Coats', short: 'Jackets', cover: 'denim' },
  { id: 'shirts', name: 'Shirts & Dresses', short: 'Shirts', cover: 'linen' },
  { id: 'trousers', name: 'Trousers', short: 'Trousers', cover: 'jeans' },
  { id: 'knitwear', name: 'Knitwear', short: 'Knitwear', cover: 'navy-knit' },
  { id: 'tees', name: 'Tees', short: 'Tees', cover: 'tee-black' },
  { id: 'blazers', name: 'Blazers', short: 'Blazers', cover: 'tux' },
] as const;

export type CategoryId = (typeof categories)[number]['id'];
