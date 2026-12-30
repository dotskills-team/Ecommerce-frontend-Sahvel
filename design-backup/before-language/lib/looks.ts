import type { Look, LookPiece } from './types';

/**
 * The 3D looks section, switched off for now (see app/page.tsx). Its pieces are not in the shop.
 * To bring it back, also give `getLookPieces()` to CartProvider in app/layout.tsx so they can go in the bag.
 */
const pieces: LookPiece[] = [
  { id: 'denim', name: 'Raw Denim Jacket', detail: 'Trucker cut, metal buttons.', fabric: 'Cotton denim', price: 2850, sizes: ['M', 'L', 'XL'], image: { width: 349, height: 549, hook: 0.519 }, cm: 84 },
  { id: 'tee', name: 'Plain White Tee', detail: 'Crew neck, regular fit.', fabric: 'Combed cotton', price: 550, sizes: ['S', 'M', 'L', 'XL'], image: { width: 383, height: 546, hook: 0.499 }, cm: 84 },
  { id: 'jeans', name: 'Washed Blue Jeans', detail: 'Straight leg, light wash.', fabric: 'Stretch denim', price: 1950, sizes: ['30', '32', '34', '36'], image: { width: 299, height: 546, hook: 0.485 }, cm: 112 },
  { id: 'brown', name: 'Brown Soft Blazer', detail: 'One button, patch pockets.', fabric: 'Linen blend', price: 3750, sizes: ['S', 'M', 'L'], image: { width: 522, height: 444, hook: 0.5 }, cm: 78 },
  { id: 'white', name: 'Two Pocket Blouse', detail: 'Hidden buttons, easy fit.', fabric: 'Crepe', price: 1350, sizes: ['S', 'M', 'L'], image: { width: 372, height: 532, hook: 0.54 }, cm: 84 },
  { id: 'black', name: 'Black Tailored Trouser', detail: 'Tapered, pressed crease.', fabric: 'Poly viscose', price: 1650, sizes: ['28', '30', '32', '34'], image: { width: 316, height: 573, hook: 0.509 }, cm: 112 },
  { id: 'blue', name: 'Sky Blue Shirt', detail: 'Slim fit, long sleeve.', fabric: 'Cotton stretch', price: 1350, sizes: ['S', 'M', 'L', 'XL'], image: { width: 489, height: 421, hook: 0.442 }, cm: 84 },
  { id: 'ink', name: 'Ink Slim Trouser', detail: 'Slim leg, five pocket.', fabric: 'Cotton stretch', price: 1750, sizes: ['30', '32', '34', '36'], image: { width: 204, height: 511, hook: 0.49 }, cm: 112 },
];

const looks: Look[] = [
  { id: 'denim', title: 'Three pieces', wornBy: 'Worn by him', alt: 'Man walking in a denim jacket, white tee and washed jeans', productIds: ['denim', 'tee', 'jeans'] },
  { id: 'soft', title: 'Three pieces', wornBy: 'Worn by her', alt: 'Woman walking in a long brown layer, white blouse and black trousers', productIds: ['brown', 'white', 'black'] },
  { id: 'sky', title: 'Two pieces', wornBy: 'Worn by him', alt: 'Man walking in a sky blue shirt and ink trousers', productIds: ['blue', 'ink'] },
];

export async function getLooks(): Promise<Look[]> {
  return looks;
}

export async function getLookPieces(): Promise<LookPiece[]> {
  return pieces;
}
