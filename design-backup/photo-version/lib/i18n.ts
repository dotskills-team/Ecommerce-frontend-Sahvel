import type { Text } from './types';

export type Lang = keyof Text;

/** Every fixed text on the site. */
export const ui = {
  season: { en: 'Winter Collection', bn: 'শীতের কালেকশন' },
  shopNow: { en: 'Shop now', bn: 'এখনই কিনুন' },
  heroText: { en: 'Jackets, coats and everyday wear, ready in our Feni shop.', bn: 'জ্যাকেট, কোট ও প্রতিদিনের পোশাক, আমাদের ফেনীর দোকানে।' },
  view: { en: 'View', bn: 'দেখুন' },
  looks: { en: 'Shop the look', bn: 'পুরো লুক কিনুন' },
  addLook: { en: 'Add the whole look', bn: 'পুরো লুকটি যোগ করুন' },
  lookAdded: { en: 'Look added to bag', bn: 'লুকটি ব্যাগে যোগ হয়েছে' },
  categories: { en: 'Shop by category', bn: 'ক্যাটাগরি' },
  add: { en: 'Add to bag', bn: 'ব্যাগে যোগ করুন' },
  added: { en: 'Added', bn: 'যোগ হয়েছে' },
  size: { en: 'Size', bn: 'সাইজ' },
  close: { en: 'Close', bn: 'বন্ধ করুন' },
  menu: { en: 'Menu', bn: 'মেনু' },
  search: { en: 'Search', bn: 'খুঁজুন' },
  searchHint: { en: 'Shirt, jeans, coat', bn: 'শার্ট, জিন্স, কোট' },
  noResults: { en: 'No products match. Try a shorter word.', bn: 'কোনো পণ্য মেলেনি। ছোট শব্দ দিয়ে চেষ্টা করুন।' },
  bag: { en: 'Bag', bn: 'ব্যাগ' },
  bagEmpty: { en: 'Your bag is empty.', bn: 'আপনার ব্যাগ খালি।' },
  less: { en: 'One less', bn: 'একটি কমান' },
  more: { en: 'One more', bn: 'একটি বাড়ান' },
  total: { en: 'Total', bn: 'মোট' },
  checkoutSoon: { en: 'Checkout opens soon', bn: 'চেকআউট শিগগিরই চালু হবে' },
  language: { en: 'Language', bn: 'ভাষা' },
  visit: { en: 'Visit the shop', bn: 'দোকানের ঠিকানা' },
  shop: { en: 'Shop', bn: 'কেনাকাটা' },
  sampleNote: { en: 'Photos, product names and prices are samples until our own stock goes online.', bn: 'আমাদের নিজস্ব পণ্য অনলাইনে আসা পর্যন্ত ছবি, নাম ও দাম নমুনা হিসেবে দেওয়া।' },
} satisfies Record<string, Text>;
