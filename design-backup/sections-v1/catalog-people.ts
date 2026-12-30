import type { Look, Product } from './types';

/**
 * The only place the storefront reads products from.
 * SAMPLE DATA: names, prices and photos are placeholders until the shop's own
 * stock is entered. Replace the bodies of the exported functions with MySQL
 * queries; no component has to change.
 */
const base: Product[] = [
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

/** Pieces photographed on people: public/photos/{id}.webp, front only. */
const worn: Product[] = [
  { id: 'biker-brown', name: 'Brown Biker Jacket', detail: 'Off-centre zip, wide lapels.', fabric: 'Faux leather', price: 4200, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1127, hook: 0.5 }, cm: 100, photo: '50% 30%' },
  { id: 'biker-black', name: 'Black Biker Jacket', detail: 'Snap lapels, zip front.', fabric: 'Faux leather', price: 4200, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '50% 60%' },
  { id: 'denim-men', name: "Men's Denim Jacket", detail: 'Trucker cut, metal buttons.', fabric: 'Cotton denim', price: 2850, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '50% 60%' },
  { id: 'denim-women', name: "Women's Denim Jacket", detail: 'Relaxed fit, mid-blue wash.', fabric: 'Cotton denim', price: 2750, sizes: ['S', 'M', 'L'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '50% 50%' },
  { id: 'coat-check', name: 'Brown Check Coat', detail: 'Button front, side pockets.', fabric: 'Wool blend', price: 5200, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '60% 70%' },
  { id: 'coat-navy', name: 'Navy Long Coat', detail: 'Knee length, clean front.', fabric: 'Wool blend', price: 4850, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1160, hook: 0.5 }, cm: 100, photo: '50% 40%' },
  { id: 'coat-green', name: 'Green Rain Coat', detail: 'Easy fit, turned collar.', fabric: 'Coated cotton', price: 3650, sizes: ['S', 'M', 'L'], image: { width: 960, height: 1280, hook: 0.5 }, cm: 100, photo: '50% 40%' },
  { id: 'shirt-denim', name: 'Light Denim Shirt', detail: 'Regular fit, chest pocket.', fabric: 'Washed denim', price: 1650, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '50% 12%' },
  { id: 'shirt-check', name: 'Red Check Shirt', detail: 'Roll-up sleeves, button front.', fabric: 'Cotton', price: 1350, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '50% 50%' },
  { id: 'shirt-blue', name: 'Blue Casual Shirt', detail: 'Mid weight, chest pocket.', fabric: 'Cotton', price: 1550, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1242, hook: 0.5 }, cm: 100, photo: '50% 70%' },
  { id: 'dress-belted', name: 'Belted Button Dress', detail: 'Double breasted, full skirt.', fabric: 'Cotton twill', price: 2650, sizes: ['S', 'M', 'L'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '50% 60%' },
  { id: 'dress-white', name: 'White Off-Shoulder Dress', detail: 'Off the shoulder, tiered skirt.', fabric: 'Light cotton', price: 2450, sizes: ['S', 'M', 'L'], image: { width: 960, height: 1439, hook: 0.5 }, cm: 100, photo: '50% 80%' },
  { id: 'dress-blush', name: 'Blush Shirt Dress', detail: 'Short sleeves, belted waist.', fabric: 'Cotton', price: 2350, sizes: ['S', 'M', 'L'], image: { width: 960, height: 1443, hook: 0.5 }, cm: 100, photo: '50% 75%' },
  { id: 'dress-floral', name: 'Floral Summer Dress', detail: 'Printed, slim fit.', fabric: 'Crepe', price: 2250, sizes: ['S', 'M', 'L'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '60% 90%' },
  { id: 'tee-white', name: 'Long White Tee', detail: 'Longer cut, crew neck.', fabric: 'Cotton', price: 650, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '40% 20%' },
  { id: 'tee-red', name: 'Red Striped Tee', detail: 'Fine stripes, contrast collar.', fabric: 'Cotton', price: 750, sizes: ['S', 'M', 'L', 'XL'], image: { width: 960, height: 1242, hook: 0.5 }, cm: 100, photo: '50% 85%' },
  { id: 'tee-stripe', name: 'Navy Striped Tee', detail: 'Crew neck, regular fit.', fabric: 'Cotton jersey', price: 700, sizes: ['S', 'M', 'L', 'XL'], image: { width: 730, height: 720, hook: 0.5 }, cm: 100, photo: '50% 50%' },
  { id: 'tee-mustard', name: 'Mustard Tee', detail: 'Soft, scoop neck.', fabric: 'Cotton', price: 600, sizes: ['S', 'M', 'L', 'XL'], image: { width: 672, height: 893, hook: 0.5 }, cm: 100, photo: '50% 50%' },
  { id: 'jeans-light', name: 'Light Blue Jeans', detail: 'High waist, slim leg.', fabric: 'Stretch denim', price: 1950, sizes: ['28', '30', '32', '34'], image: { width: 960, height: 1444, hook: 0.5 }, cm: 100, photo: '50% 50%' },
  { id: 'jeans-ripped', name: 'Ripped Blue Jeans', detail: 'Straight leg, worn-in wash.', fabric: 'Cotton denim', price: 2050, sizes: ['30', '32', '34', '36'], image: { width: 960, height: 1413, hook: 0.5 }, cm: 100, photo: '50% 40%' },
  { id: 'trouser-khaki', name: 'Khaki Joggers', detail: 'Cuffed ankle, slim fit.', fabric: 'Cotton twill', price: 1750, sizes: ['30', '32', '34'], image: { width: 960, height: 1440, hook: 0.5 }, cm: 100, photo: '50% 40%' },
  { id: 'trouser-black', name: 'Black Slim Trouser', detail: 'Slim leg, five pocket.', fabric: 'Cotton stretch', price: 1650, sizes: ['28', '30', '32', '34', '36'], image: { width: 576, height: 806, hook: 0.5 }, cm: 100, photo: '50% 50%' },
];

const products: Product[] = [...base, ...worn];

/** Which pieces each category section shows, in order. */
const sections = {
  jackets: ['biker-brown', 'coat-check', 'denim-women', 'biker-black'],
  shirts: ['shirt-denim', 'dress-white', 'shirt-check', 'dress-belted', 'shirt-blue', 'dress-floral'],
  trousers: ['jeans-light', 'trouser-khaki', 'jeans-ripped', 'trouser-black'],
  tees: ['tee-red', 'tee-white', 'tee-stripe', 'tee-mustard'],
  blazers: ['navy', 'beige', 'grey', 'brown'],
  suitTrousers: ['ink', 'black', 'jeans'],
};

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

export async function getSection(name: keyof typeof sections): Promise<Product[]> {
  return sections[name].map((id) => products.find((p) => p.id === id)!);
}
