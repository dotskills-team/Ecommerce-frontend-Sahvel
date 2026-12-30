import type { Category, Look, Product } from './types';

/**
 * The only place the storefront reads products from.
 * SAMPLE DATA: names, prices and photos are placeholders until the shop's own
 * stock is entered. Replace the bodies of the exported functions with MySQL
 * queries; no component has to change. Photos: public/photos/{id}.webp
 */
const products: Product[] = [
  { id: 'shirt-denim', category: 'shirts', name: { en: 'Light Denim Shirt', bn: 'লাইট ডেনিম শার্ট' }, detail: { en: 'Washed cotton denim, worn open or buttoned.', bn: 'ওয়াশড কটন ডেনিম, খোলা বা বোতাম লাগিয়ে পরা যায়।' }, price: 1650, sizes: ['S', 'M', 'L', 'XL'], focus: '50% 12%' },
  { id: 'shirt-check', category: 'shirts', name: { en: 'Red Check Shirt', bn: 'লাল চেক শার্ট' }, detail: { en: 'Soft cotton check, roll-up sleeves.', bn: 'নরম কটন চেক, হাতা গুটিয়ে পরা যায়।' }, price: 1350, sizes: ['S', 'M', 'L', 'XL'] },
  { id: 'shirt-blue', category: 'shirts', name: { en: 'Blue Casual Shirt', bn: 'নীল ক্যাজুয়াল শার্ট' }, detail: { en: 'Mid-weight cotton, chest pocket.', bn: 'মাঝারি ভারী কটন, বুকে পকেট।' }, price: 1550, sizes: ['S', 'M', 'L', 'XL'], focus: '50% 70%' },
  { id: 'tee-white', category: 'tees', name: { en: 'Long White Tee', bn: 'লম্বা সাদা টি-শার্ট' }, detail: { en: 'Longer cut, crew neck.', bn: 'লম্বা কাট, গোল গলা।' }, price: 650, sizes: ['S', 'M', 'L', 'XL'], focus: '40% 20%' },
  { id: 'tee-red', category: 'tees', name: { en: 'Red Striped Tee', bn: 'লাল স্ট্রাইপ টি-শার্ট' }, detail: { en: 'Fine stripes, contrast collar.', bn: 'চিকন স্ট্রাইপ, ভিন্ন রঙের কলার।' }, price: 750, sizes: ['S', 'M', 'L', 'XL'], focus: '50% 85%' },
  { id: 'tee-stripe', category: 'tees', name: { en: 'Navy Striped Tee', bn: 'নেভি স্ট্রাইপ টি-শার্ট' }, detail: { en: 'Cotton jersey, crew neck.', bn: 'কটন জার্সি, গোল গলা।' }, price: 700, sizes: ['S', 'M', 'L', 'XL'] },
  { id: 'tee-mustard', category: 'tees', name: { en: 'Mustard Tee', bn: 'সরিষা রঙের টি-শার্ট' }, detail: { en: 'Soft cotton, scoop neck.', bn: 'নরম কটন, চওড়া গলা।' }, price: 600, sizes: ['S', 'M', 'L', 'XL'] },
  { id: 'sweatshirt', category: 'tees', name: { en: 'Cream Sweatshirt', bn: 'ক্রিম সোয়েটশার্ট' }, detail: { en: 'Brushed cotton, ribbed cuffs.', bn: 'ভেতরে নরম কটন, হাতায় রিব।' }, price: 1450, sizes: ['S', 'M', 'L', 'XL'] },
  { id: 'top-cream', category: 'tees', name: { en: 'Cream Ruffle Top', bn: 'ক্রিম রাফল টপ' }, detail: { en: 'Easy fit, ruffled sleeves.', bn: 'ঢিলেঢালা ফিট, হাতায় কুঁচি।' }, price: 950, sizes: ['S', 'M', 'L'], focus: '60% 60%' },
  { id: 'biker-brown', category: 'jackets', name: { en: 'Brown Biker Jacket', bn: 'ব্রাউন বাইকার জ্যাকেট' }, detail: { en: 'Faux leather, off-centre zip.', bn: 'কৃত্রিম চামড়া, কোনাকুনি চেইন।' }, price: 4200, sizes: ['S', 'M', 'L', 'XL'], focus: '50% 30%' },
  { id: 'denim-men', category: 'jackets', name: { en: "Men's Denim Jacket", bn: 'ছেলেদের ডেনিম জ্যাকেট' }, detail: { en: 'Trucker cut, metal buttons.', bn: 'ট্রাকার কাট, মেটাল বোতাম।' }, price: 2850, sizes: ['S', 'M', 'L', 'XL'], focus: '50% 60%' },
  { id: 'denim-women', category: 'jackets', name: { en: "Women's Denim Jacket", bn: 'মেয়েদের ডেনিম জ্যাকেট' }, detail: { en: 'Relaxed fit, mid-blue wash.', bn: 'রিল্যাক্সড ফিট, মাঝারি নীল ওয়াশ।' }, price: 2750, sizes: ['S', 'M', 'L'] },
  { id: 'biker-black', category: 'jackets', name: { en: 'Black Biker Jacket', bn: 'ব্ল্যাক বাইকার জ্যাকেট' }, detail: { en: 'Faux leather, snap lapels.', bn: 'কৃত্রিম চামড়া, স্ন্যাপ ল্যাপেল।' }, price: 4200, sizes: ['S', 'M', 'L', 'XL'], focus: '50% 60%' },
  { id: 'dress-belted', category: 'dresses', name: { en: 'Belted Button Dress', bn: 'বেল্টেড বাটন ড্রেস' }, detail: { en: 'Double-breasted, full skirt.', bn: 'ডাবল ব্রেস্টেড, নিচে ঘের।' }, price: 2650, sizes: ['S', 'M', 'L'], focus: '50% 60%' },
  { id: 'dress-white', category: 'dresses', name: { en: 'White Off-Shoulder Dress', bn: 'সাদা অফ-শোল্ডার ড্রেস' }, detail: { en: 'Light cotton, tiered skirt.', bn: 'হালকা কটন, ধাপে ধাপে ঘের।' }, price: 2450, sizes: ['S', 'M', 'L'], focus: '50% 80%' },
  { id: 'dress-blush', category: 'dresses', name: { en: 'Blush Shirt Dress', bn: 'ব্লাশ শার্ট ড্রেস' }, detail: { en: 'Short sleeves, belted waist.', bn: 'হাফ হাতা, কোমরে বেল্ট।' }, price: 2350, sizes: ['S', 'M', 'L'], focus: '50% 75%' },
  { id: 'dress-floral', category: 'dresses', name: { en: 'Floral Summer Dress', bn: 'ফ্লোরাল সামার ড্রেস' }, detail: { en: 'Printed crepe, slim fit.', bn: 'প্রিন্টেড ক্রেপ, স্লিম ফিট।' }, price: 2250, sizes: ['S', 'M', 'L'], focus: '60% 90%' },
  { id: 'suit-check', category: 'suits', name: { en: 'Blue Check Suit Jacket', bn: 'নীল চেক স্যুট জ্যাকেট' }, detail: { en: 'Wool blend, notch lapel.', bn: 'উল ব্লেন্ড, নচ ল্যাপেল।' }, price: 5400, sizes: ['38', '40', '42', '44'], focus: '50% 80%' },
  { id: 'suit-cream', category: 'suits', name: { en: 'Cream Suit', bn: 'ক্রিম স্যুট' }, detail: { en: 'Two pieces, light weight.', bn: 'টু-পিস, হালকা কাপড়।' }, price: 7800, sizes: ['38', '40', '42', '44'], focus: '50% 100%' },
  { id: 'suit-navy', category: 'suits', name: { en: 'Navy Suit', bn: 'নেভি স্যুট' }, detail: { en: 'Two pieces, slim leg.', bn: 'টু-পিস, স্লিম লেগ।' }, price: 8200, sizes: ['38', '40', '42', '44'] },
  { id: 'coat-navy', category: 'coats', name: { en: 'Navy Long Coat', bn: 'নেভি লং কোট' }, detail: { en: 'Knee length, clean front.', bn: 'হাঁটু পর্যন্ত লম্বা, সাদামাটা সামনে।' }, price: 4850, sizes: ['S', 'M', 'L', 'XL'], focus: '50% 40%' },
  { id: 'coat-check', category: 'coats', name: { en: 'Brown Check Coat', bn: 'ব্রাউন চেক কোট' }, detail: { en: 'Wool blend, button front.', bn: 'উল ব্লেন্ড, সামনে বোতাম।' }, price: 5200, sizes: ['S', 'M', 'L', 'XL'], focus: '60% 70%' },
  { id: 'coat-green', category: 'coats', name: { en: 'Green Rain Coat', bn: 'সবুজ রেইন কোট' }, detail: { en: 'Coated cotton, easy fit.', bn: 'কোটেড কটন, ঢিলেঢালা ফিট।' }, price: 3650, sizes: ['S', 'M', 'L'], focus: '50% 40%' },
  { id: 'jeans-light', category: 'bottoms', name: { en: 'Light Blue Jeans', bn: 'হালকা নীল জিন্স' }, detail: { en: 'High waist, slim leg.', bn: 'হাই ওয়েস্ট, স্লিম লেগ।' }, price: 1950, sizes: ['30', '32', '34', '36'] },
  { id: 'jeans-ripped', category: 'bottoms', name: { en: 'Ripped Blue Jeans', bn: 'রিপড নীল জিন্স' }, detail: { en: 'Straight leg, worn-in wash.', bn: 'স্ট্রেইট লেগ, পুরোনো ধাঁচের ওয়াশ।' }, price: 2050, sizes: ['30', '32', '34', '36'], focus: '50% 40%' },
  { id: 'trouser-khaki', category: 'bottoms', name: { en: 'Khaki Joggers', bn: 'খাকি জগার' }, detail: { en: 'Cotton twill, cuffed ankle.', bn: 'কটন টুইল, গোড়ালিতে কাফ।' }, price: 1750, sizes: ['30', '32', '34', '36'], focus: '50% 40%' },
  { id: 'trouser-black', category: 'bottoms', name: { en: 'Black Slim Trouser', bn: 'ব্ল্যাক স্লিম ট্রাউজার' }, detail: { en: 'Cotton stretch, slim leg.', bn: 'স্ট্রেচ কটন, স্লিম লেগ।' }, price: 1650, sizes: ['30', '32', '34', '36'] },
];

/** Shown on the homepage in this order. */
const categories: Category[] = [
  { id: 'jackets', name: { en: 'Jackets', bn: 'জ্যাকেট' }, cover: 'biker-brown' },
  { id: 'shirts', name: { en: 'Shirts', bn: 'শার্ট' }, cover: 'shirt-denim' },
  { id: 'dresses', name: { en: 'Dresses', bn: 'ড্রেস' }, cover: 'dress-belted' },
  { id: 'coats', name: { en: 'Coats', bn: 'কোট' }, cover: 'coat-green' },
  { id: 'tees', name: { en: 'Tees & Tops', bn: 'টি-শার্ট ও টপ' }, cover: 'tee-red' },
  { id: 'suits', name: { en: 'Suits', bn: 'স্যুট' }, cover: 'suit-check' },
  { id: 'bottoms', name: { en: 'Jeans & Trousers', bn: 'জিন্স ও প্যান্ট' }, cover: 'jeans-light' },
];

const looks: Look[] = [
  { id: 'city', name: { en: 'City denim', bn: 'সিটি ডেনিম' }, photo: 'shirt-denim', productIds: ['shirt-denim', 'trouser-black'] },
  { id: 'rooftop', name: { en: 'Rooftop blue', bn: 'রুফটপ ব্লু' }, photo: 'shirt-blue', productIds: ['shirt-blue', 'tee-stripe'] },
  { id: 'weekend', name: { en: 'Weekend', bn: 'ছুটির দিন' }, photo: 'denim-men', productIds: ['denim-men', 'tee-mustard'] },
];

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getLooks(): Promise<Look[]> {
  return looks;
}
