/** The category sections of the homepage, in page order. `id` is the section's anchor, `cover` a product id. */
export const categories = [
  { id: 'jackets', name: 'Jackets & Coats', short: 'Jackets', cover: 'leather' },
  { id: 'shirts', name: 'Shirts & Dresses', short: 'Shirts', cover: 'dress' },
  { id: 'trousers', name: 'Trousers', short: 'Trousers', cover: 'jeans' },
  { id: 'tees', name: 'Tees', short: 'Tees', cover: 'tee' },
  { id: 'blazers', name: 'Blazers', short: 'Blazers', cover: 'navy' },
] as const;
