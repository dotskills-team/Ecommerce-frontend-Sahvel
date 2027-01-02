import { banglaFabrics, banglaTexts } from './bangla';
import { building } from './backend-down';
import { categories, type CategoryId, type ShopCategory } from './categories';
import type { Product, RailPiece } from './types';

/**
 * The only place the storefront reads products from: the backend when API_URL is set (.env.local), else the sample products below.
 * SAMPLE DATA: names, prices, fabrics and photos are placeholders until the shop's own stock is entered in the dashboard.
 *
 * Photos are public/photos/{name}.webp: only the piece, on a transparent background. The first one is the main photo.
 * tint is the colour that fills the tile on hover and the product page.
 */
const shelves: Record<CategoryId, Omit<Product, 'category' | 'bn'>[]> = {
  jackets: [
    { id: 'bomber', name: 'Rust Bomber Jacket', detail: 'Ribbed collar and hem, zip front.', fabric: 'Nylon', price: 3450, sizes: ['M', 'L', 'XL'], photos: ['bomber'], tint: '#f3c9a8' },
    { id: 'denim', name: 'Cord Collar Denim Jacket', detail: 'Raw indigo, corduroy collar.', fabric: 'Cotton denim', price: 3850, sizes: ['M', 'L', 'XL'], photos: ['denim'], tint: '#ecc868' },
    { id: 'wool', name: 'Brown Wool Jacket', detail: 'Shawl collar, contrast lining.', fabric: 'Wool blend', price: 4250, sizes: ['M', 'L', 'XL', 'XXL'], photos: ['wool'], tint: '#a8bddb' },
    { id: 'denim-light', name: 'Light Wash Denim Jacket', detail: 'Trucker cut, washed blue.', fabric: 'Cotton denim', price: 3250, sizes: ['S', 'M', 'L', 'XL'], photos: ['denim-light'], tint: '#e2b7b0' },
  ],
  shirts: [
    { id: 'linen', name: 'Oatmeal Linen Shirt', detail: 'Band collar, half placket.', fabric: 'Linen', price: 1650, sizes: ['S', 'M', 'L', 'XL'], photos: ['linen'], tint: '#b5ddd5' },
    { id: 'hearts', name: 'Printed Chambray Shirt', detail: 'Three-quarter sleeve, small white print.', fabric: 'Cotton chambray', price: 1450, sizes: ['S', 'M', 'L'], photos: ['hearts'], tint: '#ee9f98' },
    { id: 'stripe-linen', name: 'Pale Blue Linen Shirt', detail: 'Band collar, button front.', fabric: 'Linen', price: 1650, sizes: ['S', 'M', 'L', 'XL'], photos: ['stripe-linen'], tint: '#c3ccb4' },
    { id: 'shirtdress', name: 'Striped Shirt Dress', detail: 'Long sleeve, belted waist.', fabric: 'Cotton', price: 2250, sizes: ['S', 'M', 'L'], photos: ['shirtdress'], tint: '#f3c9a8' },
    { id: 'maxi', name: 'Grey Linen Maxi Dress', detail: 'Sleeveless, full length.', fabric: 'Linen blend', price: 2850, sizes: ['S', 'M', 'L'], photos: ['maxi'], tint: '#e2b7b0' },
  ],
  trousers: [
    { id: 'jeans', name: 'Washed Blue Jeans', detail: 'Straight leg, turned hem.', fabric: 'Stretch denim', price: 1950, sizes: ['30', '32', '34', '36'], photos: ['jeans', 'jeans-2'], tint: '#e2b7b0' },
    { id: 'jeans-black', name: 'Black Slim Jeans', detail: 'Slim leg, light distressing.', fabric: 'Stretch denim', price: 2050, sizes: ['30', '32', '34', '36'], photos: ['jeans-black', 'jeans-black-2'], tint: '#ecc868' },
    { id: 'jeans-light', name: 'Light Wash Loose Jeans', detail: 'Loose leg, pale blue.', fabric: 'Cotton denim', price: 2150, sizes: ['28', '30', '32', '34'], photos: ['jeans-light'], tint: '#b5ddd5' },
    { id: 'check-trouser', name: 'Blue Check Trouser', detail: 'Tailored, windowpane check.', fabric: 'Wool blend', price: 2450, sizes: ['30', '32', '34', '36'], photos: ['check-trouser'], tint: '#f3c9a8' },
    { id: 'jeans-dark', name: 'Dark Blue Jeans', detail: 'Straight leg, dark wash.', fabric: 'Stretch denim', price: 1950, sizes: ['30', '32', '34', '36'], photos: ['jeans-dark'], tint: '#a8bddb' },
    { id: 'ink-trouser', name: 'Teal Tailored Trouser', detail: 'Flat front, fine check.', fabric: 'Wool blend', price: 2450, sizes: ['30', '32', '34', '36'], photos: ['ink-trouser'], tint: '#c3ccb4' },
    { id: 'plum-trouser', name: 'Plum Pinstripe Trouser', detail: 'Flat front, fine stripe.', fabric: 'Wool blend', price: 2450, sizes: ['30', '32', '34', '36'], photos: ['plum-trouser'], tint: '#ee9f98' },
    { id: 'shorts', name: 'Ripped Denim Shorts', detail: 'High waist, turned hem.', fabric: 'Cotton denim', price: 1250, sizes: ['28', '30', '32'], photos: ['shorts'], tint: '#ecc868' },
  ],
  knitwear: [
    { id: 'mohair', name: 'Cream Fluffy Knit', detail: 'Cropped, wide sleeves.', fabric: 'Mohair blend', price: 2150, sizes: ['S', 'M', 'L'], photos: ['mohair'], tint: '#ee9f98' },
    { id: 'navy-knit', name: 'Navy Wool Jumper', detail: 'Crew neck, ribbed cuffs.', fabric: 'Wool', price: 2350, sizes: ['M', 'L', 'XL'], photos: ['navy-knit'], tint: '#a8bddb' },
    { id: 'cable', name: 'Green Cable Knit', detail: 'High neck, cable front.', fabric: 'Wool blend', price: 2250, sizes: ['S', 'M', 'L'], photos: ['cable'], tint: '#f3c9a8' },
    { id: 'rust-knit', name: 'Rust Knit Jumper', detail: 'Raglan sleeve, ribbed hem.', fabric: 'Wool blend', price: 1950, sizes: ['S', 'M', 'L'], photos: ['rust-knit'], tint: '#b5ddd5' },
    { id: 'hoodie', name: 'White Hoodie', detail: 'Front pocket, drawcord hood.', fabric: 'Cotton fleece', price: 1750, sizes: ['S', 'M', 'L', 'XL'], photos: ['hoodie'], tint: '#ecc868' },
    { id: 'sweat', name: 'White Sweatshirt', detail: 'Crew neck, soft inside.', fabric: 'Cotton fleece', price: 1450, sizes: ['S', 'M', 'L', 'XL'], photos: ['sweat'], tint: '#e2b7b0' },
    { id: 'poncho', name: 'Cream Fringe Poncho', detail: 'Open knit, fringed edge.', fabric: 'Cotton knit', price: 1850, sizes: ['S', 'M'], photos: ['poncho'], tint: '#a5b99d' },
  ],
  tees: [
    { id: 'polo-coral', name: 'Coral Polo', detail: 'Ribbed collar, hidden buttons.', fabric: 'Cotton piqué', price: 950, sizes: ['S', 'M', 'L', 'XL'], photos: ['polo-coral'], tint: '#b5ddd5' },
    { id: 'tee-black', name: 'Plain Black Tee', detail: 'Crew neck, regular fit.', fabric: 'Combed cotton', price: 550, sizes: ['S', 'M', 'L', 'XL'], photos: ['tee-black'], tint: '#ecc868' },
    { id: 'polo-green', name: 'Green Polo', detail: 'Ribbed collar, three buttons.', fabric: 'Cotton piqué', price: 950, sizes: ['S', 'M', 'L', 'XL'], photos: ['polo-green'], tint: '#f3c9a8' },
    { id: 'tee-white', name: 'Plain White Tee', detail: 'Crew neck, regular fit.', fabric: 'Combed cotton', price: 550, sizes: ['S', 'M', 'L', 'XL'], photos: ['tee-white'], tint: '#a8bddb' },
    { id: 'tee-blue', name: 'Sky Marl Tee', detail: 'Soft marl, turned sleeves.', fabric: 'Cotton blend', price: 650, sizes: ['S', 'M', 'L'], photos: ['tee-blue'], tint: '#e2b7b0' },
    { id: 'polo-white', name: 'White Polo', detail: 'Ribbed collar, regular fit.', fabric: 'Cotton piqué', price: 950, sizes: ['S', 'M', 'L', 'XL'], photos: ['polo-white'], tint: '#ee9f98' },
    { id: 'polo-blue', name: 'Slate Blue Polo', detail: 'Ribbed collar, hidden buttons.', fabric: 'Cotton piqué', price: 950, sizes: ['S', 'M', 'L', 'XL'], photos: ['polo-blue'], tint: '#c3ccb4' },
    { id: 'tee-grey', name: 'Pale Grey Tee', detail: 'Crew neck, regular fit.', fabric: 'Combed cotton', price: 550, sizes: ['S', 'M', 'L', 'XL'], photos: ['tee-grey'], tint: '#f3c9a8' },
  ],
  blazers: [
    { id: 'tux', name: 'Navy Shawl Blazer', detail: 'Satin lapel, one button.', fabric: 'Wool blend', price: 6500, sizes: ['38', '40', '42', '44'], photos: ['tux'], tint: '#a8bddb' },
    { id: 'cream-blazer', name: 'Stone Suit Jacket', detail: 'Two button, notch lapel.', fabric: 'Wool blend', price: 5400, sizes: ['38', '40', '42', '44'], photos: ['cream-blazer'], tint: '#ee9f98' },
    { id: 'blue-blazer', name: 'Bright Blue Check Blazer', detail: 'Two button, printed lining.', fabric: 'Wool blend', price: 5600, sizes: ['38', '40', '42', '44'], photos: ['blue-blazer'], tint: '#ecc868' },
    { id: 'plum-blazer', name: 'Plum Pinstripe Blazer', detail: 'Two button, pale lining.', fabric: 'Wool blend', price: 5600, sizes: ['38', '40', '42', '44'], photos: ['plum-blazer'], tint: '#b5ddd5' },
    { id: 'teal-blazer', name: 'Teal Check Blazer', detail: 'Two button, red lining.', fabric: 'Wool blend', price: 5600, sizes: ['38', '40', '42', '44'], photos: ['teal-blazer'], tint: '#e2b7b0' },
  ],
};

const samples: Product[] = (Object.keys(shelves) as CategoryId[]).flatMap((category) => shelves[category].map((p) => {
  // a product without a Bangla text yet shows its English one
  const [name, detail] = banglaTexts[p.id] ?? [p.name, p.detail];
  return { ...p, category, bn: { name, detail, fabric: banglaFabrics[p.fabric] ?? p.fabric } };
}));

/** "New in" on the homepage, in order. */
const newIds = ['mohair', 'denim-light', 'polo-green', 'shirtdress', 'cream-blazer'];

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

const API_URL = process.env.PREVIEW === '1' ? undefined : process.env.API_URL?.replace(/\/$/, '');
/** The samples are for developing and the preview only. The real site never shows them: without an answer it is built with empty lists. */
const useSamples = !API_URL || process.env.NODE_ENV !== 'production';
type ApiProduct = Product & { salePrice?: number; rail?: Pick<RailPiece, 'image' | 'cm'> };

/** Reads the backend; the answer is kept for 30 seconds. While developing without the backend the samples are used instead. */
async function read<T>(path: string): Promise<T | undefined> {
  if (!API_URL) return undefined;
  try {
    const res = await fetch(API_URL + path, { next: { revalidate: 30 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    return await res.json();
  } catch (error) {
    // on the live site an error keeps the last good page; showing sample prices to customers would be worse
    if (process.env.NODE_ENV === 'production' && !building()) throw error;
    console.warn(building() ? `The backend does not answer at ${API_URL}. ${path} stays empty until it does.` : 'The backend does not answer, showing the sample products.', String(error));
    return undefined;
  }
}

const shape = ({ salePrice, ...p }: ApiProduct): ApiProduct => (salePrice === undefined ? p : { ...p, price: salePrice, was: p.price });
const sampleRail = () => Object.entries(rail).map(([id, piece]) => ({ ...samples.find((p) => p.id === id)!, ...piece }));

let kept: { at: number; list: Promise<Product[]> } | undefined;

/** One list for all pages that are built in the same 10 seconds: in a rush every visitor would otherwise make the server read it again. */
export function getProducts(): Promise<Product[]> {
  if (kept && Date.now() - kept.at < 10_000) return kept.list;
  const mine = { at: Date.now(), list: readProducts() };
  mine.list.catch(() => { if (kept === mine) kept = undefined; });
  return (kept = mine).list;
}

async function readProducts(): Promise<Product[]> {
  type Answer = { items: ApiProduct[]; pages: number };
  const first = await read<Answer>('/products?limit=100');
  if (!first) return useSamples ? samples : [];
  const rest = await Promise.all(Array.from({ length: first.pages - 1 }, (_, i) => read<Answer>(`/products?limit=100&page=${i + 2}`)));
  return onShow([first, ...rest].flatMap((page) => page?.items ?? [])).then((list) => list.map(shape));
}

/** The categories in the order of the dashboard. */
export async function getCategories(): Promise<ShopCategory[]> {
  return (await read<{ items: ShopCategory[] }>('/categories'))?.items ?? [...categories];
}
/** A hidden category hides its products too. */
async function onShow<P extends Product>(list: P[]): Promise<P[]> {
  const shown = new Set((await getCategories()).map((c) => c.id));
  return list.filter((p) => shown.has(p.category));
}

export type Review = { _id: string; name: string; rating: number; text?: string; createdAt: string };
/** The newest reviews that the shop has approved. */
export async function getReviews(id: string): Promise<Review[]> {
  return (await read<{ items: Review[] }>(`/reviews/${encodeURIComponent(id)}?limit=20`))?.items ?? [];
}

/** The pieces hanging in the hero and "New in" are chosen in the dashboard, under Settings. */
const getHome = () => read<{ hero: ApiProduct[]; newIn: ApiProduct[] }>('/home');

export async function getRail(): Promise<RailPiece[]> {
  const home = await getHome();
  const hero = await onShow(home?.hero ?? []);
  if (!home?.hero.length) return sampleRail();
  return hero.map(({ rail: hanging, ...p }) => ({ ...shape(p), ...hanging! }));
}

export async function getNew(): Promise<Product[]> {
  const home = await getHome();
  const fresh = await onShow(home?.newIn ?? []);
  if (fresh.length) return fresh.map(shape);
  return home || !useSamples ? (await getProducts()).slice(0, 5) : newIds.map((id) => samples.find((p) => p.id === id)!);
}

export async function getCategory(category: string): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.category === category);
}

export async function getProduct(id: string): Promise<Product | undefined> {
  return (await getProducts()).find((p) => p.id === id);
}
