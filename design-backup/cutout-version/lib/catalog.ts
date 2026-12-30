import type { CategoryId } from './categories';
import type { Look, Product } from './types';

/**
 * The only place the storefront reads products from.
 * SAMPLE DATA: names, prices and photos are placeholders until the shop's own
 * stock is entered. Replace the bodies of the exported functions with MySQL
 * queries; no component has to change.
 */
type Piece = Omit<Product, 'category'>;
const base: Piece[] = [
  { id: 'trench', name: 'Double Breasted Trench', detail: 'Mid length, storm flap, belted cuffs.', fabric: 'Cotton twill', price: 4850, sizes: ['M', 'L', 'XL'], image: { width: 291, height: 582, hook: 0.529 }, cm: 122 },
  { id: 'parka', name: 'Field Parka', detail: 'Drawcord waist, four pockets.', fabric: 'Coated nylon', price: 3650, sizes: ['M', 'L', 'XL', 'XXL'], image: { width: 397, height: 471, hook: 0.539 }, cm: 92 },
  { id: 'shirt', name: 'Formal White Shirt', detail: 'Regular fit, chest pocket.', fabric: 'Cotton poplin', price: 1450, sizes: ['S', 'M', 'L', 'XL'], image: { width: 368, height: 590, hook: 0.484 }, cm: 94 },
  { id: 'navy', name: 'Navy Check Blazer', detail: 'Two button, soft shoulder.', fabric: 'Wool blend', price: 5200, sizes: ['38', '40', '42', '44'], image: { width: 381, height: 396, hook: 0.504 }, cm: 84 },
  { id: 'dress', name: 'V-Neck Flare Dress', detail: 'Fitted waist, flared skirt.', fabric: 'Stretch crepe', price: 2650, sizes: ['S', 'M', 'L'], image: { width: 274, height: 642, hook: 0.489 }, cm: 114 },
  { id: 'leather', name: 'Tan Biker Jacket', detail: 'Ribbed hem, zip front.', fabric: 'Faux leather', price: 4200, sizes: ['M', 'L', 'XL'], image: { width: 368, height: 556, hook: 0.5 }, cm: 84 },
  { id: 'beige', name: 'Sand Two Button Blazer', detail: 'Relaxed fit, flap pockets.', fabric: 'Linen blend', price: 3900, sizes: ['S', 'M', 'L'], image: { width: 359, height: 424, hook: 0.46 }, cm: 78 },
  { id: 'grey', name: 'Grey Sharkskin Jacket', detail: 'Notch lapel, single breasted.', fabric: 'Wool blend', price: 5400, sizes: ['38', '40', '42', '44'], image: { width: 348, height: 574, hook: 0.557 }, cm: 98 },
  { id: 'denim', name: 'Raw Denim Jacket', detail: 'Trucker cut, metal buttons.', fabric: 'Cotton denim', price: 2850, sizes: ['M', 'L', 'XL'], image: { width: 349, height: 549, hook: 0.519 }, cm: 84 },
  { id: 'tee', name: 'Plain White Tee', detail: 'Crew neck, regular fit.', fabric: 'Combed cotton', price: 550, sizes: ['S', 'M', 'L', 'XL'], image: { width: 383, height: 546, hook: 0.499 }, cm: 84 },
  { id: 'jeans', name: 'Washed Blue Jeans', detail: 'Straight leg, light wash.', fabric: 'Stretch denim', price: 1950, sizes: ['30', '32', '34', '36'], image: { width: 299, height: 546, hook: 0.485 }, cm: 112 },
  { id: 'brown', name: 'Brown Soft Blazer', detail: 'One button, patch pockets.', fabric: 'Linen blend', price: 3750, sizes: ['S', 'M', 'L'], image: { width: 522, height: 444, hook: 0.5 }, cm: 78 },
  { id: 'white', name: 'Two Pocket Blouse', detail: 'Hidden buttons, easy fit.', fabric: 'Crepe', price: 1350, sizes: ['S', 'M', 'L'], image: { width: 372, height: 532, hook: 0.54 }, cm: 84 },
  { id: 'black', name: 'Black Tailored Trouser', detail: 'Tapered, pressed crease.', fabric: 'Poly viscose', price: 1650, sizes: ['28', '30', '32', '34'], image: { width: 316, height: 573, hook: 0.509 }, cm: 112 },
  { id: 'blue', name: 'Sky Blue Shirt', detail: 'Slim fit, long sleeve.', fabric: 'Cotton stretch', price: 1350, sizes: ['S', 'M', 'L', 'XL'], image: { width: 489, height: 421, hook: 0.442 }, cm: 84 },
  { id: 'ink', name: 'Ink Slim Trouser', detail: 'Slim leg, five pocket.', fabric: 'Cotton stretch', price: 1750, sizes: ['30', '32', '34', '36'], image: { width: 204, height: 511, hook: 0.49 }, cm: 112 },
];

/** A sample piece in another colour (recoloured from the same photo). */
const recolour = (from: string, id: string, name: string, detail?: string): Piece => {
  const p = base.find((x) => x.id === from)!;
  return { ...p, id, name, detail: detail ?? p.detail };
};

const pieces: Piece[] = [
  ...base,
  recolour('tee', 'tee-red', 'Plain Red Tee'),
  recolour('tee', 'tee-blue', 'Plain Blue Tee'),
  recolour('tee', 'tee-green', 'Plain Green Tee'),
  recolour('jeans', 'jeans-black', 'Washed Black Jeans', 'Straight leg, faded black.'),
  recolour('blue', 'shirt-pink', 'Rose Pink Shirt'),
  recolour('dress', 'dress-wine', 'Wine Flare Dress'),
];

/** Every category's pieces, in the order the shop shows them. A piece belongs to one category. */
const shelves: Record<CategoryId, string[]> = {
  jackets: ['leather', 'parka', 'denim', 'trench'],
  shirts: ['shirt', 'dress', 'blue', 'white', 'dress-wine', 'shirt-pink'],
  trousers: ['jeans', 'black', 'ink', 'jeans-black'],
  tees: ['tee', 'tee-red', 'tee-blue', 'tee-green'],
  blazers: ['navy', 'beige', 'grey', 'brown'],
};

const products: Product[] = (Object.keys(shelves) as CategoryId[]).flatMap((category) =>
  shelves[category].map((id) => ({ ...pieces.find((p) => p.id === id)!, category })),
);

/** "New in" on the homepage, in order. */
const newIds = ['dress-wine', 'leather', 'shirt-pink', 'jeans-black', 'navy', 'tee-green', 'denim', 'white'];

const looks: Look[] = [
  { id: 'denim', title: 'Three pieces', wornBy: 'Worn by him', alt: 'Man walking in a denim jacket, white tee and washed jeans', productIds: ['denim', 'tee', 'jeans'] },
  { id: 'soft', title: 'Three pieces', wornBy: 'Worn by her', alt: 'Woman walking in a long brown layer, white blouse and black trousers', productIds: ['brown', 'white', 'black'] },
  { id: 'sky', title: 'Two pieces', wornBy: 'Worn by him', alt: 'Man walking in a sky blue shirt and ink trousers', productIds: ['blue', 'ink'] },
];

const railIds = ['trench', 'parka', 'shirt', 'navy', 'dress', 'leather', 'beige', 'grey'];

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getRail(): Promise<Product[]> {
  return railIds.map((id) => products.find((p) => p.id === id)!);
}

export async function getLooks(): Promise<Look[]> {
  return looks;
}

export async function getNew(): Promise<Product[]> {
  return newIds.map((id) => products.find((p) => p.id === id)!);
}

export async function getCategory(category: CategoryId): Promise<Product[]> {
  return products.filter((p) => p.category === category);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return products.find((p) => p.id === id);
}
