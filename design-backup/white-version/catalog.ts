import type { Category, Look, Product, Text } from './types';

/**
 * The only place the storefront reads products from.
 * SAMPLE DATA: names, prices and photos are placeholders until the shop's own
 * stock is entered. Replace the bodies of the exported functions with MySQL
 * queries; no component has to change.
 */
const base: Product[] = [
  { id: 'trench', category: 'coats', name: { en: 'Double Breasted Trench', bn: 'ডাবল ব্রেস্টেড ট্রেঞ্চ কোট' }, detail: { en: 'Mid length, storm flap, belted cuffs.', bn: 'মাঝারি লম্বা, স্টর্ম ফ্ল্যাপ, হাতায় বেল্ট।' }, fabric: { en: 'Cotton twill', bn: 'কটন টুইল' }, price: 4850, sizes: ['M', 'L', 'XL'], image: { width: 291, height: 582, hook: 0.529 }, cm: 122 },
  { id: 'parka', category: 'coats', name: { en: 'Field Parka', bn: 'ফিল্ড পার্কা' }, detail: { en: 'Drawcord waist, four pockets.', bn: 'কোমরে ফিতা, চারটি পকেট।' }, fabric: { en: 'Coated nylon', bn: 'কোটেড নাইলন' }, price: 3650, sizes: ['M', 'L', 'XL', 'XXL'], image: { width: 397, height: 471, hook: 0.539 }, cm: 92 },
  { id: 'shirt', category: 'shirts', name: { en: 'Formal White Shirt', bn: 'ফরমাল সাদা শার্ট' }, detail: { en: 'Regular fit, chest pocket.', bn: 'রেগুলার ফিট, বুকে পকেট।' }, fabric: { en: 'Cotton poplin', bn: 'কটন পপলিন' }, price: 1450, sizes: ['S', 'M', 'L', 'XL'], image: { width: 368, height: 590, hook: 0.484 }, cm: 94 },
  { id: 'navy', category: 'blazers', name: { en: 'Navy Check Blazer', bn: 'নেভি চেক ব্লেজার' }, detail: { en: 'Two button, soft shoulder.', bn: 'দুই বোতাম, নরম কাঁধ।' }, fabric: { en: 'Wool blend', bn: 'উল ব্লেন্ড' }, price: 5200, sizes: ['38', '40', '42', '44'], image: { width: 381, height: 396, hook: 0.504 }, cm: 84 },
  { id: 'dress', category: 'dresses', name: { en: 'V-Neck Flare Dress', bn: 'ভি-নেক ফ্লেয়ার ড্রেস' }, detail: { en: 'Fitted waist, flared skirt.', bn: 'কোমরে ফিটিং, নিচে ঘের।' }, fabric: { en: 'Stretch crepe', bn: 'স্ট্রেচ ক্রেপ' }, price: 2650, sizes: ['S', 'M', 'L'], image: { width: 274, height: 642, hook: 0.489 }, cm: 114 },
  { id: 'leather', category: 'jackets', name: { en: 'Tan Biker Jacket', bn: 'ট্যান বাইকার জ্যাকেট' }, detail: { en: 'Ribbed hem, zip front.', bn: 'রিব হেম, সামনে চেইন।' }, fabric: { en: 'Faux leather', bn: 'কৃত্রিম চামড়া' }, price: 4200, sizes: ['M', 'L', 'XL'], image: { width: 368, height: 556, hook: 0.5 }, cm: 84 },
  { id: 'beige', category: 'blazers', name: { en: 'Sand Two Button Blazer', bn: 'স্যান্ড টু বাটন ব্লেজার' }, detail: { en: 'Relaxed fit, flap pockets.', bn: 'রিল্যাক্সড ফিট, ফ্ল্যাপ পকেট।' }, fabric: { en: 'Linen blend', bn: 'লিনেন ব্লেন্ড' }, price: 3900, sizes: ['S', 'M', 'L'], image: { width: 359, height: 424, hook: 0.46 }, cm: 78 },
  { id: 'grey', category: 'blazers', name: { en: 'Grey Sharkskin Jacket', bn: 'গ্রে শার্কস্কিন জ্যাকেট' }, detail: { en: 'Notch lapel, single breasted.', bn: 'নচ ল্যাপেল, সিঙ্গেল ব্রেস্টেড।' }, fabric: { en: 'Wool blend', bn: 'উল ব্লেন্ড' }, price: 5400, sizes: ['38', '40', '42', '44'], image: { width: 348, height: 574, hook: 0.557 }, cm: 98 },
  { id: 'denim', category: 'jackets', name: { en: 'Raw Denim Jacket', bn: 'র ডেনিম জ্যাকেট' }, detail: { en: 'Trucker cut, metal buttons.', bn: 'ট্রাকার কাট, মেটাল বোতাম।' }, fabric: { en: 'Cotton denim', bn: 'কটন ডেনিম' }, price: 2850, sizes: ['M', 'L', 'XL'], image: { width: 349, height: 549, hook: 0.519 }, cm: 84 },
  { id: 'tee', category: 'tees', name: { en: 'Plain White Tee', bn: 'প্লেইন সাদা টি-শার্ট' }, detail: { en: 'Crew neck, regular fit.', bn: 'গোল গলা, রেগুলার ফিট।' }, fabric: { en: 'Combed cotton', bn: 'কোম্বড কটন' }, price: 550, sizes: ['S', 'M', 'L', 'XL'], image: { width: 383, height: 546, hook: 0.499 }, cm: 84 },
  { id: 'jeans', category: 'jeans', name: { en: 'Washed Blue Jeans', bn: 'ওয়াশড ব্লু জিন্স' }, detail: { en: 'Straight leg, light wash.', bn: 'স্ট্রেইট লেগ, হালকা ওয়াশ।' }, fabric: { en: 'Stretch denim', bn: 'স্ট্রেচ ডেনিম' }, price: 1950, sizes: ['30', '32', '34', '36'], image: { width: 299, height: 546, hook: 0.485 }, cm: 112 },
  { id: 'brown', category: 'blazers', name: { en: 'Brown Soft Blazer', bn: 'ব্রাউন সফট ব্লেজার' }, detail: { en: 'One button, patch pockets.', bn: 'এক বোতাম, প্যাচ পকেট।' }, fabric: { en: 'Linen blend', bn: 'লিনেন ব্লেন্ড' }, price: 3750, sizes: ['S', 'M', 'L'], image: { width: 522, height: 444, hook: 0.5 }, cm: 78 },
  { id: 'white', category: 'shirts', name: { en: 'Two Pocket Blouse', bn: 'টু পকেট ব্লাউজ' }, detail: { en: 'Hidden buttons, easy fit.', bn: 'লুকানো বোতাম, ঢিলেঢালা ফিট।' }, fabric: { en: 'Crepe', bn: 'ক্রেপ' }, price: 1350, sizes: ['S', 'M', 'L'], image: { width: 372, height: 532, hook: 0.54 }, cm: 84 },
  { id: 'black', category: 'trousers', name: { en: 'Black Tailored Trouser', bn: 'ব্ল্যাক টেইলার্ড ট্রাউজার' }, detail: { en: 'Tapered, pressed crease.', bn: 'নিচে সরু, ইস্ত্রি করা ভাঁজ।' }, fabric: { en: 'Poly viscose', bn: 'পলি ভিসকোস' }, price: 1650, sizes: ['28', '30', '32', '34'], image: { width: 316, height: 573, hook: 0.509 }, cm: 112 },
  { id: 'blue', category: 'shirts', name: { en: 'Sky Blue Shirt', bn: 'স্কাই ব্লু শার্ট' }, detail: { en: 'Slim fit, long sleeve.', bn: 'স্লিম ফিট, ফুল হাতা।' }, fabric: { en: 'Cotton stretch', bn: 'স্ট্রেচ কটন' }, price: 1350, sizes: ['S', 'M', 'L', 'XL'], image: { width: 489, height: 421, hook: 0.442 }, cm: 84 },
  { id: 'ink', category: 'trousers', name: { en: 'Ink Slim Trouser', bn: 'ইঙ্ক স্লিম ট্রাউজার' }, detail: { en: 'Slim leg, five pocket.', bn: 'স্লিম লেগ, পাঁচ পকেট।' }, fabric: { en: 'Cotton stretch', bn: 'স্ট্রেচ কটন' }, price: 1750, sizes: ['30', '32', '34', '36'], image: { width: 204, height: 511, hook: 0.49 }, cm: 112 },
];

/** The same piece in another colour. Images come from scripts/make-colours.mjs. */
const colour = (of: string, id: string, name: Text, detail?: Text): Product => {
  const piece = base.find((p) => p.id === of)!;
  return { ...piece, id, name, detail: detail ?? piece.detail };
};

const products: Product[] = [
  ...base,
  colour('tee', 'tee-red', { en: 'Plain Red Tee', bn: 'প্লেইন লাল টি-শার্ট' }),
  colour('tee', 'tee-blue', { en: 'Plain Blue Tee', bn: 'প্লেইন নীল টি-শার্ট' }),
  colour('tee', 'tee-green', { en: 'Plain Green Tee', bn: 'প্লেইন সবুজ টি-শার্ট' }),
  colour('shirt', 'shirt-mint', { en: 'Formal Mint Shirt', bn: 'ফরমাল মিন্ট শার্ট' }),
  colour('dress', 'dress-plum', { en: 'Plum Flare Dress', bn: 'প্লাম ফ্লেয়ার ড্রেস' }),
  colour('dress', 'dress-blue', { en: 'Blue Flare Dress', bn: 'নীল ফ্লেয়ার ড্রেস' }),
  colour('leather', 'leather-black', { en: 'Black Biker Jacket', bn: 'ব্ল্যাক বাইকার জ্যাকেট' }),
  colour('trench', 'trench-navy', { en: 'Navy Trench', bn: 'নেভি ট্রেঞ্চ কোট' }),
  colour('jeans', 'jeans-indigo', { en: 'Indigo Jeans', bn: 'ইন্ডিগো জিন্স' }, { en: 'Straight leg, dark wash.', bn: 'স্ট্রেইট লেগ, গাঢ় ওয়াশ।' }),
  colour('jeans', 'jeans-grey', { en: 'Grey Jeans', bn: 'গ্রে জিন্স' }, { en: 'Straight leg, stone wash.', bn: 'স্ট্রেইট লেগ, স্টোন ওয়াশ।' }),
];

/** Shown on the homepage in this order. `cover` is the piece on the category tile. */
const categories: Category[] = [
  { id: 'tees', name: { en: 'Tees', bn: 'টি-শার্ট' }, cover: 'tee-red' },
  { id: 'shirts', name: { en: 'Shirts', bn: 'শার্ট' }, cover: 'blue' },
  { id: 'jackets', name: { en: 'Jackets', bn: 'জ্যাকেট' }, cover: 'leather' },
  { id: 'dresses', name: { en: 'Dresses', bn: 'ড্রেস' }, cover: 'dress' },
  { id: 'blazers', name: { en: 'Blazers', bn: 'ব্লেজার' }, cover: 'navy' },
  { id: 'coats', name: { en: 'Coats', bn: 'কোট' }, cover: 'trench' },
  { id: 'jeans', name: { en: 'Jeans', bn: 'জিন্স' }, cover: 'jeans' },
  { id: 'trousers', name: { en: 'Trousers', bn: 'প্যান্ট' }, cover: 'black' },
];

const looks: Look[] = [
  { id: 'denim', title: { en: 'Denim on denim', bn: 'ডেনিমের সাথে ডেনিম' }, alt: { en: 'Man walking in a denim jacket, white tee and washed jeans', bn: 'ডেনিম জ্যাকেট, সাদা টি-শার্ট ও জিন্স পরা পুরুষ মডেল' }, productIds: ['denim', 'tee', 'jeans'] },
  { id: 'soft', title: { en: 'Soft tailoring', bn: 'সফট টেইলারিং' }, alt: { en: 'Woman walking in a long brown layer, white blouse and black trousers', bn: 'লম্বা ব্রাউন লেয়ার, সাদা ব্লাউজ ও কালো ট্রাউজার পরা নারী মডেল' }, productIds: ['brown', 'white', 'black'] },
  { id: 'sky', title: { en: 'Office blue', bn: 'অফিস ব্লু' }, alt: { en: 'Man walking in a sky blue shirt and ink trousers', bn: 'স্কাই ব্লু শার্ট ও ইঙ্ক ট্রাউজার পরা পুরুষ মডেল' }, productIds: ['blue', 'ink'] },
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

export async function getCategories(): Promise<Category[]> {
  return categories;
}
