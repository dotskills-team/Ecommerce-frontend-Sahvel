import type { CategoryId } from './categories';
import type { Product, RailPiece } from './types';

/**
 * The only place the storefront reads products from.
 * SAMPLE DATA: names, prices, fabrics and photos are placeholders until the shop's own
 * stock is entered. Replace the bodies of the exported functions with MySQL
 * queries; no component has to change.
 *
 * Photos are public/photos/{name}.webp, 960 x 1200. The first one is the main photo.
 */
const shelves: Record<CategoryId, Omit<Product, 'category'>[]> = {
  jackets: [
    { id: 'bomber', name: 'Rust Bomber Jacket', detail: 'Ribbed collar and hem, zip front.', fabric: 'Nylon', price: 3450, sizes: ['M', 'L', 'XL'], photos: ['bomber'] },
    { id: 'denim', name: 'Cord Collar Denim Jacket', detail: 'Raw indigo, corduroy collar.', fabric: 'Cotton denim', price: 3850, sizes: ['M', 'L', 'XL'], photos: ['denim'] },
    { id: 'biker', name: 'Black Biker Jacket', detail: 'Wide lapels, zip pockets.', fabric: 'Faux leather', price: 4650, sizes: ['M', 'L', 'XL'], photos: ['biker'] },
    { id: 'wool', name: 'Brown Wool Jacket', detail: 'Shawl collar, contrast lining.', fabric: 'Wool blend', price: 4250, sizes: ['M', 'L', 'XL', 'XXL'], photos: ['wool'] },
  ],
  shirts: [
    { id: 'linen', name: 'Oatmeal Linen Shirt', detail: 'Band collar, half placket.', fabric: 'Linen', price: 1650, sizes: ['S', 'M', 'L', 'XL'], photos: ['linen'] },
    { id: 'stripe-linen', name: 'Pale Blue Linen Shirt', detail: 'Band collar, button front.', fabric: 'Linen', price: 1650, sizes: ['S', 'M', 'L', 'XL'], photos: ['stripe-linen'] },
    { id: 'check', name: 'Grey Check Flannel Shirt', detail: 'Two flap pockets, heavy cotton.', fabric: 'Brushed cotton', price: 1850, sizes: ['M', 'L', 'XL', 'XXL'], photos: ['check'] },
    { id: 'shirtdress', name: 'Striped Shirt Dress', detail: 'Long sleeve, belted waist.', fabric: 'Cotton', price: 2250, sizes: ['S', 'M', 'L'], photos: ['shirtdress'] },
    { id: 'hearts', name: 'Printed Chambray Shirt', detail: 'Three-quarter sleeve, small white print.', fabric: 'Cotton chambray', price: 1450, sizes: ['S', 'M', 'L'], photos: ['hearts'] },
    { id: 'oxford', name: 'Blue Oxford Shirt', detail: 'Button-down collar, chest pocket.', fabric: 'Oxford cotton', price: 1550, sizes: ['S', 'M', 'L', 'XL'], photos: ['oxford'] },
    { id: 'rose', name: 'Pink Oxford Shirt', detail: 'Button-down collar, chest pocket.', fabric: 'Oxford cotton', price: 1550, sizes: ['S', 'M', 'L', 'XL'], photos: ['rose'] },
    { id: 'maxi', name: 'Grey Linen Maxi Dress', detail: 'Sleeveless, full length.', fabric: 'Linen blend', price: 2850, sizes: ['S', 'M', 'L'], photos: ['maxi'] },
  ],
  trousers: [
    { id: 'jeans', name: 'Washed Blue Jeans', detail: 'Straight leg, turned hem.', fabric: 'Stretch denim', price: 1950, sizes: ['30', '32', '34', '36'], photos: ['jeans', 'jeans-2', 'jeans-3'] },
    { id: 'jeans-black', name: 'Black Slim Jeans', detail: 'Slim leg, light distressing.', fabric: 'Stretch denim', price: 2050, sizes: ['30', '32', '34', '36'], photos: ['jeans-black', 'jeans-black-2'] },
    { id: 'jeans-dark', name: 'Dark Blue Jeans', detail: 'Straight leg, dark wash.', fabric: 'Stretch denim', price: 1950, sizes: ['30', '32', '34', '36'], photos: ['jeans-dark'] },
    { id: 'check-trouser', name: 'Blue Check Trouser', detail: 'Tailored, windowpane check.', fabric: 'Wool blend', price: 2450, sizes: ['30', '32', '34', '36'], photos: ['check-trouser'] },
  ],
  knitwear: [
    { id: 'navy-knit', name: 'Navy Wool Jumper', detail: 'Crew neck, ribbed cuffs.', fabric: 'Wool', price: 2350, sizes: ['M', 'L', 'XL'], photos: ['navy-knit', 'navy-knit-2'] },
    { id: 'mohair', name: 'Cream Fluffy Knit', detail: 'Cropped, wide sleeves.', fabric: 'Mohair blend', price: 2150, sizes: ['S', 'M', 'L'], photos: ['mohair'] },
    { id: 'hoodie', name: 'White Hoodie', detail: 'Front pocket, drawcord hood.', fabric: 'Cotton fleece', price: 1750, sizes: ['S', 'M', 'L', 'XL'], photos: ['hoodie'] },
    { id: 'rust-knit', name: 'Rust Knit Jumper', detail: 'Raglan sleeve, ribbed hem.', fabric: 'Wool blend', price: 1950, sizes: ['S', 'M', 'L'], photos: ['rust-knit'] },
    { id: 'cable', name: 'Green Cable Knit', detail: 'High neck, cable front.', fabric: 'Wool blend', price: 2250, sizes: ['S', 'M', 'L'], photos: ['cable'] },
    { id: 'sweat', name: 'White Sweatshirt', detail: 'Crew neck, soft inside.', fabric: 'Cotton fleece', price: 1450, sizes: ['S', 'M', 'L', 'XL'], photos: ['sweat'] },
    { id: 'poncho', name: 'Cream Fringe Poncho', detail: 'Open knit, fringed edge.', fabric: 'Cotton knit', price: 1850, sizes: ['S', 'M'], photos: ['poncho'] },
  ],
  tees: [
    { id: 'tee-white', name: 'Plain White Tee', detail: 'Crew neck, regular fit.', fabric: 'Combed cotton', price: 550, sizes: ['S', 'M', 'L', 'XL'], photos: ['tee-white'] },
    { id: 'tee-black', name: 'Plain Black Tee', detail: 'Crew neck, regular fit.', fabric: 'Combed cotton', price: 550, sizes: ['S', 'M', 'L', 'XL'], photos: ['tee-black'] },
    { id: 'tee-green', name: 'Sage Green Tee', detail: 'Crew neck, heavy cotton.', fabric: 'Combed cotton', price: 650, sizes: ['S', 'M', 'L', 'XL'], photos: ['tee-green'] },
    { id: 'tee-blue', name: 'Sky Marl Tee', detail: 'Soft marl, turned sleeves.', fabric: 'Cotton blend', price: 650, sizes: ['S', 'M', 'L'], photos: ['tee-blue'] },
    { id: 'tee-mint', name: 'Mint Tee', detail: 'Crew neck, regular fit.', fabric: 'Combed cotton', price: 550, sizes: ['S', 'M', 'L', 'XL'], photos: ['tee-mint'] },
  ],
  blazers: [
    { id: 'tux', name: 'Navy Shawl Blazer', detail: 'Satin lapel, one button.', fabric: 'Wool blend', price: 6500, sizes: ['38', '40', '42', '44'], photos: ['tux'] },
    { id: 'cream-blazer', name: 'Cream Suit Jacket', detail: 'Two button, notch lapel.', fabric: 'Wool blend', price: 5400, sizes: ['38', '40', '42', '44'], photos: ['cream-blazer'] },
    { id: 'window-blazer', name: 'Brown Check Blazer', detail: 'Peak lapel, windowpane check.', fabric: 'Wool blend', price: 5800, sizes: ['38', '40', '42', '44'], photos: ['window-blazer'] },
    { id: 'blue-blazer', name: 'Bright Blue Check Blazer', detail: 'Two button, printed lining.', fabric: 'Wool blend', price: 5600, sizes: ['38', '40', '42', '44'], photos: ['blue-blazer'] },
  ],
};

const products: Product[] = (Object.keys(shelves) as CategoryId[]).flatMap((category) => shelves[category].map((p) => ({ ...p, category })));

/** "New in" on the homepage, in order. */
const newIds = ['mohair', 'denim', 'stripe-linen', 'jeans-black', 'tux', 'tee-green', 'cable', 'shirtdress'];

/**
 * The pieces hanging in the hero: cut-out photos in public/hero/{id}.webp.
 * hook: where the hanger's hook is, 0 to 1 across. cm: real height with the hanger, so pieces keep their proportions.
 */
const rail: Record<string, Pick<RailPiece, 'image' | 'cm'>> = {
  bomber: { image: { width: 811, height: 1100, hook: 0.495 }, cm: 81 },
  linen: { image: { width: 808, height: 1100, hook: 0.496 }, cm: 85 },
  denim: { image: { width: 903, height: 1100, hook: 0.541 }, cm: 79 },
  'tee-blue': { image: { width: 584, height: 813, hook: 0.473 }, cm: 75 },
  tux: { image: { width: 786, height: 1100, hook: 0.416 }, cm: 88 },
  poncho: { image: { width: 678, height: 1100, hook: 0.5 }, cm: 85 },
  hearts: { image: { width: 1286, height: 1100, hook: 0.485 }, cm: 77 },
  'stripe-linen': { image: { width: 821, height: 1100, hook: 0.485 }, cm: 86 },
};

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getRail(): Promise<RailPiece[]> {
  return Object.entries(rail).map(([id, piece]) => ({ ...products.find((p) => p.id === id)!, ...piece }));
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
